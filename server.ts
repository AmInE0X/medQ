import 'dotenv/config';
import express from 'express';
import path from 'path';
import { z } from 'zod';
import {
  requireAdmin,
  requireAuth,
  requireVerifiedDoctor,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  AppError,
  adminUpdateRole,
  adminVerifyDoctor,
  clearDemoRecords,
  createContribution,
  getAdminAuditLogs,
  getApprovedResearchRecords,
  getDashboardSummary,
  getMyContributions,
  getPendingReviewQueue,
  getPublicCorpusOverview,
  getWilayaSummary,
  listUsersForAdmin,
  recordExportAudit,
  requestDoctorVerification,
  seedDemoRecords,
  submitDoctorReview,
  updateContributionByOwner,
} from './src/db/queries.ts';
import { ALGERIA_WILAYAS } from './src/shared/algeria-data.ts';

const app = express();
app.use(express.json({ limit: '1mb' }));

const wilayaMap = new Map(ALGERIA_WILAYAS.map((w) => [w.code, w.name]));

const contributionSchema = z.object({
  medicalDomain: z.string().trim().min(2).max(120),
  standardSymptom: z.string().trim().min(2).max(200),
  darijaExpression: z.string().trim().min(2).max(300),
  transliteration: z.string().trim().max(300).optional().default(''),
  exampleSentence: z.string().trim().min(4).max(600),
  wilayaCode: z
    .string()
    .trim()
    .refine((code) => wilayaMap.has(code), 'Invalid Algerian Wilaya code.'),
  commune: z.string().trim().max(120).optional().default(''),
  languageVariety: z.string().trim().min(2).max(40),
  usageContext: z.string().trim().min(5).max(800),
  informationSource: z.enum([
    'professional_experience',
    'student_observation',
    'consented_interview',
    'research_literature',
    'other',
  ]),
  consentBasis: z.string().trim().min(5).max(300),
  noPiiConfirmed: z
    .boolean()
    .refine((v) => v === true, 'You must confirm zero patient PII is included.'),
  submitImmediately: z.boolean().optional().default(true),
});

const doctorVerificationRequestSchema = z.object({
  medicalSpecialty: z.string().trim().min(2).max(120),
  institution: z.string().trim().min(2).max(160),
  licenseReference: z.string().trim().min(3).max(120),
});

const reviewDecisionSchema = z.object({
  decision: z.enum(['approved', 'rejected', 'needs_revision']),
  standardizedMapping: z.string().trim().max(200).optional().default(''),
  clinicalNotes: z
    .string()
    .trim()
    .min(4, 'Clinical review rationale is required for audit traceability.')
    .max(1000),
});

const adminVerifySchema = z.object({
  decision: z.enum(['verified', 'rejected']),
  notes: z.string().trim().max(500).optional().default(''),
});

const adminRoleSchema = z.object({
  role: z.enum(['student', 'doctor', 'admin']),
});

function sanitizeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safePrefix = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = safePrefix.replace(/"/g, '""');
  return `"${escaped}"`;
}

function handleRouteError(res: express.Response, error: unknown, fallbackMessage: string) {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ error: error.message });
    return;
  }
  if (error instanceof z.ZodError) {
    res.status(400).json({
      error: error.issues[0]?.message || 'Invalid request payload.',
    });
    return;
  }
  console.error(fallbackMessage, error);
  res.status(500).json({ error: fallbackMessage });
}

// Public health & anonymized corpus overview for Landing Page
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/public/overview', async (_req, res) => {
  try {
    const overview = await getPublicCorpusOverview();
    res.json(overview);
  } catch (error) {
    handleRouteError(res, error, 'Unable to load corpus overview.');
  }
});

// Authenticated user profile & workspace summary
app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.dbUser!;
    const summary = await getDashboardSummary(user);
    res.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        photoUrl: user.photoUrl,
        role: user.role,
        doctorVerified: user.doctorVerified,
        verificationStatus: user.verificationStatus,
        medicalSpecialty: user.medicalSpecialty,
        institution: user.institution,
        verificationNotes: user.verificationNotes,
        createdAt: user.createdAt,
      },
      summary,
    });
  } catch (error) {
    handleRouteError(res, error, 'Failed to load profile.');
  }
});

app.post('/api/profile/doctor-verification', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = doctorVerificationRequestSchema.parse(req.body);
    const updated = await requestDoctorVerification(req.dbUser!.id, parsed);
    res.json({
      user: {
        id: updated.id,
        email: updated.email,
        displayName: updated.displayName,
        photoUrl: updated.photoUrl,
        role: updated.role,
        doctorVerified: updated.doctorVerified,
        verificationStatus: updated.verificationStatus,
        medicalSpecialty: updated.medicalSpecialty,
        institution: updated.institution,
        verificationNotes: updated.verificationNotes,
      },
    });
  } catch (error) {
    handleRouteError(res, error, 'Failed to submit verification credentials.');
  }
});

// Student / Contributor routes
app.get('/api/contributions/mine', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await getMyContributions(req.dbUser!.id);
    res.json({ contributions: items });
  } catch (error) {
    handleRouteError(res, error, 'Failed to load contributions.');
  }
});

app.post('/api/contributions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = contributionSchema.parse(req.body);
    const wilayaName = wilayaMap.get(parsed.wilayaCode) || 'Unknown';
    const created = await createContribution(req.dbUser!, {
      ...parsed,
      wilayaName,
    });
    res.status(201).json({ contribution: created });
  } catch (error) {
    handleRouteError(res, error, 'Failed to create contribution.');
  }
});

app.put('/api/contributions/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid contribution ID.' });
      return;
    }
    const body = z
      .object({
        submitForReview: z.boolean().optional().default(true),
      })
      .merge(contributionSchema.omit({ submitImmediately: true }))
      .parse(req.body);

    const wilayaName = wilayaMap.get(body.wilayaCode) || 'Unknown';
    const updated = await updateContributionByOwner(req.dbUser!, id, {
      ...body,
      wilayaName,
    });
    res.json({ contribution: updated });
  } catch (error) {
    handleRouteError(res, error, 'Failed to update contribution.');
  }
});

// Verified Doctor Review routes
app.get(
  '/api/reviews/queue',
  requireAuth,
  requireVerifiedDoctor,
  async (req: AuthRequest, res) => {
    try {
      const queue = await getPendingReviewQueue(req.dbUser!.id);
      res.json({ queue });
    } catch (error) {
      handleRouteError(res, error, 'Failed to load review queue.');
    }
  },
);

app.post(
  '/api/reviews/:id/decision',
  requireAuth,
  requireVerifiedDoctor,
  async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid contribution ID.' });
        return;
      }
      const parsed = reviewDecisionSchema.parse(req.body);
      const result = await submitDoctorReview(req.dbUser!, id, parsed);
      res.json(result);
    } catch (error) {
      handleRouteError(res, error, 'Failed to record review decision.');
    }
  },
);

// Privacy-Safe Research Explorer (Approved records only)
app.get('/api/research', requireAuth, async (req: AuthRequest, res) => {
  try {
    const q = typeof req.query['q'] === 'string' ? req.query['q'] : undefined;
    const wilayaCode =
      typeof req.query['wilayaCode'] === 'string' ? req.query['wilayaCode'] : undefined;
    const medicalDomain =
      typeof req.query['medicalDomain'] === 'string'
        ? req.query['medicalDomain']
        : undefined;
    const languageVariety =
      typeof req.query['languageVariety'] === 'string'
        ? req.query['languageVariety']
        : undefined;
    const includeDemo = req.query['includeDemo'] !== 'false';

    const [records, wilayaSummary] = await Promise.all([
      getApprovedResearchRecords({
        q,
        wilayaCode,
        medicalDomain,
        languageVariety,
        includeDemo,
      }),
      getWilayaSummary(),
    ]);

    res.json({ records, wilayaSummary });
  } catch (error) {
    handleRouteError(res, error, 'Failed to query research corpus.');
  }
});

app.get('/api/research/export', requireAuth, async (req: AuthRequest, res) => {
  try {
    const format = req.query['format'] === 'json' ? 'json' : 'csv';
    const q = typeof req.query['q'] === 'string' ? req.query['q'] : undefined;
    const wilayaCode =
      typeof req.query['wilayaCode'] === 'string' ? req.query['wilayaCode'] : undefined;
    const medicalDomain =
      typeof req.query['medicalDomain'] === 'string'
        ? req.query['medicalDomain']
        : undefined;
    const languageVariety =
      typeof req.query['languageVariety'] === 'string'
        ? req.query['languageVariety']
        : undefined;
    const includeDemo = req.query['includeDemo'] !== 'false';

    const records = await getApprovedResearchRecords({
      q,
      wilayaCode,
      medicalDomain,
      languageVariety,
      includeDemo,
    });

    await recordExportAudit(req.dbUser!, format, records.length);

    if (format === 'json') {
      const payload = {
        dataset: 'MedQuest Algerian Darija Medical Expressions (Approved Corpus)',
        disclaimer:
          'Research dataset only. Not a diagnostic instrument. Contains no patient or contributor PII.',
        exportedAt: new Date().toISOString(),
        recordCount: records.length,
        records,
      };
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="medquest-approved-corpus.json"',
      );
      res.send(JSON.stringify(payload, null, 2));
      return;
    }

    const headers = [
      'id',
      'medical_domain',
      'standard_symptom',
      'darija_expression',
      'transliteration',
      'example_sentence',
      'wilaya_code',
      'wilaya_name',
      'commune',
      'language_variety',
      'usage_context',
      'information_source',
      'is_demo',
      'reviewed_at',
      'created_at',
    ];

    const lines = [
      headers.join(','),
      ...records.map((r) =>
        [
          sanitizeCsvCell(r.id),
          sanitizeCsvCell(r.medicalDomain),
          sanitizeCsvCell(r.standardSymptom),
          sanitizeCsvCell(r.darijaExpression),
          sanitizeCsvCell(r.transliteration),
          sanitizeCsvCell(r.exampleSentence),
          sanitizeCsvCell(r.wilayaCode),
          sanitizeCsvCell(r.wilayaName),
          sanitizeCsvCell(r.commune),
          sanitizeCsvCell(r.languageVariety),
          sanitizeCsvCell(r.usageContext),
          sanitizeCsvCell(r.informationSource),
          sanitizeCsvCell(r.isDemo),
          sanitizeCsvCell(r.reviewedAt ? r.reviewedAt.toISOString() : ''),
          sanitizeCsvCell(r.createdAt.toISOString()),
        ].join(','),
      ),
    ];

    // UTF-8 BOM ensures Excel/LibreOffice opens Arabic Darija script cleanly
    const csvContent = '\uFEFF' + lines.join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="medquest-approved-corpus.csv"',
    );
    res.send(csvContent);
  } catch (error) {
    handleRouteError(res, error, 'Failed to export research dataset.');
  }
});

// Admin Portal routes
app.get('/api/admin/users', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const users = await listUsersForAdmin();
    res.json({ users });
  } catch (error) {
    handleRouteError(res, error, 'Failed to load user directory.');
  }
});

app.post(
  '/api/admin/users/:id/verify',
  requireAuth,
  requireAdmin,
  async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid user ID.' });
        return;
      }
      const parsed = adminVerifySchema.parse(req.body);
      const updated = await adminVerifyDoctor(
        req.dbUser!,
        id,
        parsed.decision,
        parsed.notes,
      );
      res.json({ user: updated });
    } catch (error) {
      handleRouteError(res, error, 'Failed to verify physician.');
    }
  },
);

app.patch(
  '/api/admin/users/:id/role',
  requireAuth,
  requireAdmin,
  async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid user ID.' });
        return;
      }
      const parsed = adminRoleSchema.parse(req.body);
      const updated = await adminUpdateRole(req.dbUser!, id, parsed.role);
      res.json({ user: updated });
    } catch (error) {
      handleRouteError(res, error, 'Failed to update user role.');
    }
  },
);

app.get('/api/admin/audit-logs', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const logs = await getAdminAuditLogs();
    res.json({ logs });
  } catch (error) {
    handleRouteError(res, error, 'Failed to load audit logs.');
  }
});

app.post('/api/admin/demo/seed', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const result = await seedDemoRecords(req.dbUser!);
    res.json(result);
  } catch (error) {
    handleRouteError(res, error, 'Failed to seed demonstration records.');
  }
});

app.delete('/api/admin/demo', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const result = await clearDemoRecords(req.dbUser!);
    res.json(result);
  } catch (error) {
    handleRouteError(res, error, 'Failed to clear demonstration records.');
  }
});

async function startServer() {
  const PORT = 3000;

  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MedQuest server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
