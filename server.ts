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
  acceptUserConsent,
  adminUpdateRole,
  adminVerifyDoctor,
  clearDemoRecords,
  createContribution,
  deleteContributionByOwner,
  endorseExpression,
  findDuplicateExpressions,
  getAdminAuditLogs,
  getDashboardSummary,
  getMyContributions,
  getPublicCorpusOverview,
  getReviewQueue,
  getSymptomsWithCounts,
  getVerifiedResearchRecords,
  getWilayaCoverageProgress,
  getWilayaSummary,
  listUsersForAdmin,
  recordExportAudit,
  requestDoctorVerification,
  seedDemoRecords,
  submitDoctorReview,
  updateContributionByOwner,
} from './src/db/queries.ts';
import {
  ALGERIA_WILAYAS,
  containsArabicScript,
  normalizeDarijaText,
} from './src/shared/algeria-data.ts';

const app = express();
app.use(express.json({ limit: '4mb' }));

const wilayaMap = new Map(ALGERIA_WILAYAS.map((w) => [w.code, w]));

const audioDataUrlSchema = z
  .string()
  .max(3_000_000, 'Audio recording exceeds size limit.')
  .refine(
    (val) =>
      val === '' ||
      /^data:audio\/(webm|ogg|mp4|mpeg|wav|aac|x-m4a)(;codecs=[\w.-]+)?;base64,[A-Za-z0-9+/=]+$/i.test(
        val,
      ),
    'Invalid audio recording format.',
  );

const contributionSchema = z.object({
  symptomId: z.number().int().positive().nullable().optional(),
  medicalDomain: z.string().trim().min(2).max(120).optional().default('General & Constitutional'),
  standardSymptom: z.string().trim().min(2, 'Medical term is required.').max(200),
  msa: z.string().trim().min(2, 'Modern Standard Arabic equivalent is required.').max(250),
  darijaExpression: z
    .string()
    .trim()
    .min(2, 'Darija expression must be at least 2 characters.')
    .max(300)
    .refine(
      (val) => containsArabicScript(val),
      'darija_raw must contain Arabic script.',
    ),
  darijaNormalized: z.string().trim().max(300).optional().default(''),
  transliteration: z.string().trim().max(300).optional().default(''),
  exampleSentence: z
    .string()
    .trim()
    .min(6, 'Example sentence must be at least 6 characters.')
    .max(600),
  bodyPart: z.string().trim().min(2).max(80).optional().default('systemic_general'),
  severity: z.enum(['mild', 'moderate', 'severe']).optional().default('moderate'),
  duration: z.string().trim().min(2).max(80).optional().default('unspecified'),
  usageType: z.enum(['self', 'heard']).optional().default('self'),
  wilayaCode: z
    .string()
    .trim()
    .refine((code) => wilayaMap.has(code), 'Invalid official Algerian Wilaya code.'),
  commune: z.string().trim().max(120).optional().default(''),
  region: z.enum(['West', 'East', 'Center', 'South', 'Highlands']).optional(),
  speakerAgeRange: z.string().trim().max(40).optional().default('unspecified'),
  speakerGender: z.string().trim().max(40).optional().default('unspecified'),
  audioDataUrl: audioDataUrlSchema.optional().default(''),
  languageVariety: z.string().trim().min(2).max(40).optional().default('ar-DZ'),
  usageContext: z.string().trim().max(800).optional().default(''),
  informationSource: z
    .enum([
      'professional_experience',
      'student_observation',
      'consented_interview',
      'research_literature',
      'other',
    ])
    .optional()
    .default('student_observation'),
  consentBasis: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default('Anonymized linguistic observation (no patient identifiers recorded)'),
  noPiiConfirmed: z
    .boolean()
    .refine((v) => v === true, 'You must confirm zero personal data or patient cases are included.'),
  submitImmediately: z.boolean().optional().default(true),
});

const endorseSchema = z.object({
  wilayaCode: z
    .string()
    .trim()
    .refine((code) => wilayaMap.has(code), 'Invalid official Algerian Wilaya code.'),
  commune: z.string().trim().max(120).optional().default(''),
  region: z.enum(['West', 'East', 'Center', 'South', 'Highlands']).optional(),
  usageType: z.enum(['self', 'heard']).optional().default('self'),
});

const doctorVerificationRequestSchema = z.object({
  medicalSpecialty: z.string().trim().min(2).max(120),
  institution: z.string().trim().min(2).max(160),
  licenseReference: z.string().trim().min(3).max(120),
});

const reviewDecisionSchema = z.object({
  decision: z.enum(['verified', 'rejected', 'needs_edit']),
  standardCode: z.string().trim().max(100).optional().default(''),
  correctedMsa: z.string().trim().max(250).optional().default(''),
  standardizedMapping: z.string().trim().max(200).optional().default(''),
  clinicalNotes: z
    .string()
    .trim()
    .min(4, 'Clinical review notes are required for audit traceability.')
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

// Deterministic default 20% wilaya holdout set for train/test split when custom testWilayas are not provided
const DEFAULT_TEST_WILAYAS = new Set([
  '01', '05', '08', '13', '19', '23', '27', '31', '36', '42', '47', '55', '61', '68',
]);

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
        consentAcceptedAt: user.consentAcceptedAt,
        createdAt: user.createdAt,
      },
      summary,
    });
  } catch (error) {
    handleRouteError(res, error, 'Failed to load profile.');
  }
});

app.post('/api/profile/consent', requireAuth, async (req: AuthRequest, res) => {
  try {
    const updated = await acceptUserConsent(req.dbUser!.id);
    res.json({ consentAcceptedAt: updated.consentAcceptedAt });
  } catch (error) {
    handleRouteError(res, error, 'Failed to save consent.');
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
        consentAcceptedAt: updated.consentAcceptedAt,
      },
    });
  } catch (error) {
    handleRouteError(res, error, 'Failed to submit verification credentials.');
  }
});

// Symptoms catalog & Wilaya coverage progress
app.get('/api/symptoms', requireAuth, async (_req, res) => {
  try {
    const catalog = await getSymptomsWithCounts();
    res.json({ symptoms: catalog });
  } catch (error) {
    handleRouteError(res, error, 'Failed to load symptom prompts.');
  }
});

app.get('/api/wilayas/progress', requireAuth, async (_req, res) => {
  try {
    const progress = await getWilayaCoverageProgress();
    res.json(progress);
  } catch (error) {
    handleRouteError(res, error, 'Failed to load wilaya progress.');
  }
});

// Duplicate detection & "I also say this" endorsement
app.get('/api/contributions/check-duplicate', requireAuth, async (req, res) => {
  try {
    const q = typeof req.query['q'] === 'string' ? req.query['q'] : '';
    const matches = await findDuplicateExpressions(q);
    res.json({ matches });
  } catch (error) {
    handleRouteError(res, error, 'Failed to check duplicate expressions.');
  }
});

app.post('/api/contributions/:id/endorse', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid contribution ID.' });
      return;
    }
    const parsed = endorseSchema.parse(req.body);
    const wilaya = wilayaMap.get(parsed.wilayaCode)!;
    const sighting = await endorseExpression(req.dbUser!, id, {
      wilayaCode: wilaya.code,
      wilayaName: wilaya.name,
      region: parsed.region ?? wilaya.region,
      commune: parsed.commune,
      usageType: parsed.usageType,
    });
    res.status(201).json({ sighting });
  } catch (error) {
    handleRouteError(res, error, 'Failed to record expression usage.');
  }
});

// Contributor CRUD (own pending / draft / needs_edit entries)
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
    const wilaya = wilayaMap.get(parsed.wilayaCode)!;
    const created = await createContribution(req.dbUser!, {
      ...parsed,
      darijaNormalized:
        parsed.darijaNormalized || normalizeDarijaText(parsed.darijaExpression),
      wilayaName: wilaya.name,
      region: parsed.region ?? wilaya.region,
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

    const wilaya = wilayaMap.get(body.wilayaCode)!;
    const updated = await updateContributionByOwner(req.dbUser!, id, {
      ...body,
      darijaNormalized:
        body.darijaNormalized || normalizeDarijaText(body.darijaExpression),
      wilayaName: wilaya.name,
      region: body.region ?? wilaya.region,
    });
    res.json({ contribution: updated });
  } catch (error) {
    handleRouteError(res, error, 'Failed to update contribution.');
  }
});

app.delete('/api/contributions/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params['id']);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid contribution ID.' });
      return;
    }
    const result = await deleteContributionByOwner(req.dbUser!, id);
    res.json(result);
  } catch (error) {
    handleRouteError(res, error, 'Failed to delete contribution.');
  }
});

// Verified Physician Review Dashboard (2 independent reviewers + standard coding)
app.get(
  '/api/reviews/queue',
  requireAuth,
  requireVerifiedDoctor,
  async (req: AuthRequest, res) => {
    try {
      const status =
        typeof req.query['status'] === 'string' ? req.query['status'] : 'pending';
      const wilayaCode =
        typeof req.query['wilayaCode'] === 'string'
          ? req.query['wilayaCode']
          : 'all';
      const symptom =
        typeof req.query['symptom'] === 'string' ? req.query['symptom'] : '';
      const queue = await getReviewQueue(req.dbUser!.id, {
        status,
        wilayaCode,
        symptom,
      });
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

// Privacy-Safe Research Explorer (Verified records only)
app.get('/api/research', requireAuth, async (req: AuthRequest, res) => {
  try {
    const q = typeof req.query['q'] === 'string' ? req.query['q'] : undefined;
    const wilayaCode =
      typeof req.query['wilayaCode'] === 'string'
        ? req.query['wilayaCode']
        : undefined;
    const region =
      typeof req.query['region'] === 'string' ? req.query['region'] : undefined;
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
      getVerifiedResearchRecords({
        q,
        wilayaCode,
        region,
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

// Research Explorer CSV / JSON export (available to authenticated researchers)
app.get('/api/research/export', requireAuth, async (req: AuthRequest, res) => {
  try {
    const format = req.query['format'] === 'json' ? 'json' : 'csv';
    const q = typeof req.query['q'] === 'string' ? req.query['q'] : undefined;
    const wilayaCode =
      typeof req.query['wilayaCode'] === 'string'
        ? req.query['wilayaCode']
        : undefined;
    const region =
      typeof req.query['region'] === 'string' ? req.query['region'] : undefined;
    const medicalDomain =
      typeof req.query['medicalDomain'] === 'string'
        ? req.query['medicalDomain']
        : undefined;
    const languageVariety =
      typeof req.query['languageVariety'] === 'string'
        ? req.query['languageVariety']
        : undefined;
    const includeDemo = req.query['includeDemo'] !== 'false';

    const records = await getVerifiedResearchRecords({
      q,
      wilayaCode,
      region,
      medicalDomain,
      languageVariety,
      includeDemo,
    });

    await recordExportAudit(req.dbUser!, format, records.length);

    if (format === 'json') {
      const sanitized = records.map(({ audioDataUrl: _audio, ...rest }) => rest);
      const payload = {
        dataset: 'MedQuest Algerian Darija Medical Expressions (Verified Corpus)',
        disclaimer:
          'Research & LLM fine-tuning dataset only. Not a diagnostic instrument. Contains no patient or contributor PII.',
        exportedAt: new Date().toISOString(),
        recordCount: sanitized.length,
        records: sanitized,
      };
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="medquest-verified-corpus.json"',
      );
      res.send(JSON.stringify(payload, null, 2));
      return;
    }

    const csvContent = buildCsvString(records);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="medquest-verified-corpus.csv"',
    );
    res.send(csvContent);
  } catch (error) {
    handleRouteError(res, error, 'Failed to export research dataset.');
  }
});

// Admin LLM Fine-Tuning Export (JSONL chat format + CSV + Train/Test split by Wilaya)
app.get(
  '/api/admin/export',
  requireAuth,
  requireAdmin,
  async (req: AuthRequest, res) => {
    try {
      const format = req.query['format'] === 'csv' ? 'csv' : 'jsonl';
      const split =
        req.query['split'] === 'train' || req.query['split'] === 'test'
          ? req.query['split']
          : 'all';
      const includeDemo = req.query['includeDemo'] !== 'false';
      const testWilayasParam =
        typeof req.query['testWilayas'] === 'string'
          ? req.query['testWilayas']
          : '';

      const testSet =
        testWilayasParam.trim().length > 0
          ? new Set(
              testWilayasParam
                .split(',')
                .map((s) => s.trim())
                .filter((code) => wilayaMap.has(code)),
            )
          : DEFAULT_TEST_WILAYAS;

      const allVerified = await getVerifiedResearchRecords({ includeDemo });

      const splitRecords = allVerified.filter((rec) => {
        if (split === 'all') return true;
        const isTestWilaya = testSet.has(rec.wilayaCode);
        return split === 'test' ? isTestWilaya : !isTestWilaya;
      });

      await recordExportAudit(req.dbUser!, format, splitRecords.length, {
        split,
        testWilayas: Array.from(testSet),
      });

      if (format === 'csv') {
        const csvContent = buildCsvString(splitRecords);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="medquest-verified-${split}.csv"`,
        );
        res.send(csvContent);
        return;
      }

      const jsonlLines = splitRecords.map((rec) =>
        JSON.stringify({
          messages: [
            { role: 'user', content: rec.exampleSentence },
            {
              role: 'assistant',
              content: `Symptom: ${rec.standardSymptom}. MSA: ${rec.msa}.`,
            },
          ],
          meta: {
            wilaya: `${rec.wilayaCode} - ${rec.wilayaName}`,
            region: rec.region,
            code: rec.standardCode || '',
          },
        }),
      );

      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="medquest-finetune-${split}.jsonl"`,
      );
      res.send(jsonlLines.join('\n'));
    } catch (error) {
      handleRouteError(res, error, 'Failed to export fine-tuning dataset.');
    }
  },
);

function buildCsvString(
  records: Awaited<ReturnType<typeof getVerifiedResearchRecords>>,
): string {
  const headers = [
    'id',
    'darija_raw',
    'darija_normalized',
    'latin_variant',
    'msa',
    'medical_term',
    'standard_code',
    'body_part',
    'severity',
    'duration',
    'example_sentence',
    'wilaya_code',
    'wilaya_name',
    'commune',
    'region',
    'language_variety',
    'wilayas_using',
    'is_demo',
    'reviewed_at',
    'created_at',
  ];

  const lines = [
    headers.join(','),
    ...records.map((r) =>
      [
        sanitizeCsvCell(r.id),
        sanitizeCsvCell(r.darijaExpression),
        sanitizeCsvCell(r.darijaNormalized),
        sanitizeCsvCell(r.transliteration),
        sanitizeCsvCell(r.msa),
        sanitizeCsvCell(r.standardSymptom),
        sanitizeCsvCell(r.standardCode),
        sanitizeCsvCell(r.bodyPart),
        sanitizeCsvCell(r.severity),
        sanitizeCsvCell(r.duration),
        sanitizeCsvCell(r.exampleSentence),
        sanitizeCsvCell(r.wilayaCode),
        sanitizeCsvCell(r.wilayaName),
        sanitizeCsvCell(r.commune),
        sanitizeCsvCell(r.region),
        sanitizeCsvCell(r.languageVariety),
        sanitizeCsvCell(
          r.wilayasUsing.map((w) => `${w.wilayaCode}:${w.count}`).join(';'),
        ),
        sanitizeCsvCell(r.isDemo),
        sanitizeCsvCell(r.reviewedAt ? r.reviewedAt.toISOString() : ''),
        sanitizeCsvCell(r.createdAt.toISOString()),
      ].join(','),
    ),
  ];

  return '\uFEFF' + lines.join('\n');
}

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
