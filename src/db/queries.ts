import { and, desc, eq, ilike, ne, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  auditLogs,
  contributions,
  doctorReviews,
  users,
} from './schema.ts';

export type DbUser = typeof users.$inferSelect;
export type DbContribution = typeof contributions.$inferSelect;

const DEFAULT_ADMIN_EMAIL = (
  process.env['ADMIN_EMAIL'] || 'yaserberkani@gmail.com'
).toLowerCase();

export class AppError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function getOrCreateUser(params: {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string;
}): Promise<DbUser> {
  try {
    const normalizedEmail = params.email.trim().toLowerCase();
    const isInitialAdmin =
      normalizedEmail.length > 0 && normalizedEmail === DEFAULT_ADMIN_EMAIL;

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, params.uid))
      .limit(1);

    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({
          email: params.email,
          displayName: params.displayName || existing[0].displayName,
          photoUrl: params.photoUrl || existing[0].photoUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, params.uid))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(users)
      .values({
        uid: params.uid,
        email: params.email,
        displayName: params.displayName,
        photoUrl: params.photoUrl,
        role: isInitialAdmin ? 'admin' : 'student',
        doctorVerified: false,
        verificationStatus: 'none',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: params.email,
          displayName: params.displayName,
          photoUrl: params.photoUrl,
          updatedAt: new Date(),
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to synchronize user profile.', { cause: error });
  }
}

export async function requestDoctorVerification(
  userId: number,
  payload: {
    medicalSpecialty: string;
    institution: string;
    licenseReference: string;
  },
): Promise<DbUser> {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (existing.length === 0) {
        throw new AppError(404, 'User profile not found.');
      }

      const updated = await tx
        .update(users)
        .set({
          medicalSpecialty: payload.medicalSpecialty,
          institution: payload.institution,
          licenseReference: payload.licenseReference,
          verificationStatus: existing[0].doctorVerified ? 'verified' : 'pending',
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: userId,
        actorRole: existing[0].role,
        action: 'DOCTOR_VERIFICATION_REQUESTED',
        targetType: 'user',
        targetId: userId,
        metadataJson: JSON.stringify({
          medicalSpecialty: payload.medicalSpecialty,
          institution: payload.institution,
        }),
      });

      return updated[0];
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Doctor verification request failed:', error);
    throw new Error('Failed to submit doctor verification request.', {
      cause: error,
    });
  }
}

export async function listUsersForAdmin() {
  try {
    return await db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        doctorVerified: users.doctorVerified,
        verificationStatus: users.verificationStatus,
        medicalSpecialty: users.medicalSpecialty,
        institution: users.institution,
        licenseReference: users.licenseReference,
        verificationNotes: users.verificationNotes,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(ne(users.uid, 'system-demo-contributor'))
      .orderBy(desc(users.createdAt));
  } catch (error) {
    console.error('Admin user list failed:', error);
    throw new Error('Failed to load user directory.', { cause: error });
  }
}

export async function adminVerifyDoctor(
  adminUser: DbUser,
  targetUserId: number,
  decision: 'verified' | 'rejected',
  notes: string,
) {
  try {
    return await db.transaction(async (tx) => {
      const targetRows = await tx
        .select()
        .from(users)
        .where(eq(users.id, targetUserId))
        .limit(1);

      if (targetRows.length === 0) {
        throw new AppError(404, 'Target user not found.');
      }

      const target = targetRows[0];
      const nextRole =
        decision === 'verified'
          ? target.role === 'admin'
            ? 'admin'
            : 'doctor'
          : target.role === 'admin'
            ? 'admin'
            : 'student';

      const updated = await tx
        .update(users)
        .set({
          doctorVerified: decision === 'verified',
          verificationStatus: decision,
          role: nextRole,
          verificationNotes: notes,
          updatedAt: new Date(),
        })
        .where(eq(users.id, targetUserId))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: adminUser.id,
        actorRole: adminUser.role,
        action: decision === 'verified' ? 'DOCTOR_VERIFIED' : 'DOCTOR_REJECTED',
        targetType: 'user',
        targetId: targetUserId,
        metadataJson: JSON.stringify({
          targetEmail: target.email,
          newRole: nextRole,
        }),
      });

      return updated[0];
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Admin doctor verification failed:', error);
    throw new Error('Failed to update physician verification status.', {
      cause: error,
    });
  }
}

export async function adminUpdateRole(
  adminUser: DbUser,
  targetUserId: number,
  newRole: 'student' | 'doctor' | 'admin',
) {
  try {
    return await db.transaction(async (tx) => {
      const targetRows = await tx
        .select()
        .from(users)
        .where(eq(users.id, targetUserId))
        .limit(1);

      if (targetRows.length === 0) {
        throw new AppError(404, 'Target user not found.');
      }

      if (targetUserId === adminUser.id && newRole !== 'admin') {
        throw new AppError(
          400,
          'You cannot revoke your own administrator role.',
        );
      }

      const updated = await tx
        .update(users)
        .set({
          role: newRole,
          doctorVerified:
            newRole === 'student' ? false : targetRows[0].doctorVerified,
          updatedAt: new Date(),
        })
        .where(eq(users.id, targetUserId))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: adminUser.id,
        actorRole: adminUser.role,
        action: 'ROLE_UPDATED',
        targetType: 'user',
        targetId: targetUserId,
        metadataJson: JSON.stringify({
          previousRole: targetRows[0].role,
          newRole,
        }),
      });

      return updated[0];
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Admin role update failed:', error);
    throw new Error('Failed to update user role.', { cause: error });
  }
}

export async function createContribution(
  actor: DbUser,
  payload: {
    medicalDomain: string;
    standardSymptom: string;
    darijaExpression: string;
    transliteration: string;
    exampleSentence: string;
    wilayaCode: string;
    wilayaName: string;
    commune: string;
    languageVariety: string;
    usageContext: string;
    informationSource: string;
    consentBasis: string;
    noPiiConfirmed: boolean;
    submitImmediately: boolean;
  },
) {
  try {
    return await db.transaction(async (tx) => {
      const status = payload.submitImmediately ? 'pending_review' : 'draft';
      const inserted = await tx
        .insert(contributions)
        .values({
          contributorId: actor.id,
          medicalDomain: payload.medicalDomain,
          standardSymptom: payload.standardSymptom,
          darijaExpression: payload.darijaExpression,
          transliteration: payload.transliteration,
          exampleSentence: payload.exampleSentence,
          wilayaCode: payload.wilayaCode,
          wilayaName: payload.wilayaName,
          commune: payload.commune,
          languageVariety: payload.languageVariety,
          usageContext: payload.usageContext,
          informationSource: payload.informationSource,
          consentBasis: payload.consentBasis,
          noPiiConfirmed: payload.noPiiConfirmed,
          status,
          isDemo: false,
        })
        .returning();

      await tx.insert(auditLogs).values({
        actorId: actor.id,
        actorRole: actor.role,
        action:
          status === 'pending_review'
            ? 'CONTRIBUTION_SUBMITTED'
            : 'CONTRIBUTION_DRAFT_SAVED',
        targetType: 'contribution',
        targetId: inserted[0].id,
        metadataJson: JSON.stringify({
          wilayaCode: payload.wilayaCode,
          medicalDomain: payload.medicalDomain,
          languageVariety: payload.languageVariety,
        }),
      });

      return inserted[0];
    });
  } catch (error) {
    console.error('Create contribution failed:', error);
    throw new Error('Failed to save contribution.', { cause: error });
  }
}

export async function updateContributionByOwner(
  actor: DbUser,
  contributionId: number,
  payload: {
    medicalDomain: string;
    standardSymptom: string;
    darijaExpression: string;
    transliteration: string;
    exampleSentence: string;
    wilayaCode: string;
    wilayaName: string;
    commune: string;
    languageVariety: string;
    usageContext: string;
    informationSource: string;
    consentBasis: string;
    noPiiConfirmed: boolean;
    submitForReview: boolean;
  },
) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(contributions)
        .where(eq(contributions.id, contributionId))
        .limit(1);

      if (rows.length === 0) {
        throw new AppError(404, 'Contribution not found.');
      }

      const existing = rows[0];
      if (existing.contributorId !== actor.id) {
        throw new AppError(
          403,
          'You may only modify your own contributions.',
        );
      }

      if (
        existing.status !== 'draft' &&
        existing.status !== 'needs_revision'
      ) {
        throw new AppError(
          409,
          'Only draft or revision-requested records can be edited.',
        );
      }

      const nextStatus = payload.submitForReview ? 'pending_review' : 'draft';
      const updated = await tx
        .update(contributions)
        .set({
          medicalDomain: payload.medicalDomain,
          standardSymptom: payload.standardSymptom,
          darijaExpression: payload.darijaExpression,
          transliteration: payload.transliteration,
          exampleSentence: payload.exampleSentence,
          wilayaCode: payload.wilayaCode,
          wilayaName: payload.wilayaName,
          commune: payload.commune,
          languageVariety: payload.languageVariety,
          usageContext: payload.usageContext,
          informationSource: payload.informationSource,
          consentBasis: payload.consentBasis,
          noPiiConfirmed: payload.noPiiConfirmed,
          status: nextStatus,
          updatedAt: new Date(),
        })
        .where(eq(contributions.id, contributionId))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: actor.id,
        actorRole: actor.role,
        action:
          nextStatus === 'pending_review'
            ? 'CONTRIBUTION_RESUBMITTED'
            : 'CONTRIBUTION_REVISED',
        targetType: 'contribution',
        targetId: contributionId,
        metadataJson: JSON.stringify({
          previousStatus: existing.status,
          nextStatus,
        }),
      });

      return updated[0];
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Update contribution failed:', error);
    throw new Error('Failed to update contribution.', { cause: error });
  }
}

export async function getMyContributions(userId: number) {
  try {
    return await db
      .select()
      .from(contributions)
      .where(eq(contributions.contributorId, userId))
      .orderBy(desc(contributions.updatedAt));
  } catch (error) {
    console.error('Get my contributions failed:', error);
    throw new Error('Failed to load your contributions.', { cause: error });
  }
}

export async function getPendingReviewQueue(reviewerId: number) {
  try {
    const rows = await db
      .select({
        id: contributions.id,
        contributorId: contributions.contributorId,
        medicalDomain: contributions.medicalDomain,
        standardSymptom: contributions.standardSymptom,
        darijaExpression: contributions.darijaExpression,
        transliteration: contributions.transliteration,
        exampleSentence: contributions.exampleSentence,
        wilayaCode: contributions.wilayaCode,
        wilayaName: contributions.wilayaName,
        commune: contributions.commune,
        languageVariety: contributions.languageVariety,
        usageContext: contributions.usageContext,
        informationSource: contributions.informationSource,
        consentBasis: contributions.consentBasis,
        status: contributions.status,
        isDemo: contributions.isDemo,
        createdAt: contributions.createdAt,
        updatedAt: contributions.updatedAt,
      })
      .from(contributions)
      .where(eq(contributions.status, 'pending_review'))
      .orderBy(desc(contributions.createdAt));

    return rows.map(({ contributorId, ...rest }) => ({
      ...rest,
      isOwnContribution: contributorId === reviewerId,
    }));
  } catch (error) {
    console.error('Get review queue failed:', error);
    throw new Error('Failed to load review queue.', { cause: error });
  }
}

export async function submitDoctorReview(
  reviewer: DbUser,
  contributionId: number,
  payload: {
    decision: 'approved' | 'rejected' | 'needs_revision';
    standardizedMapping: string;
    clinicalNotes: string;
  },
) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(contributions)
        .where(eq(contributions.id, contributionId))
        .limit(1);

      if (rows.length === 0) {
        throw new AppError(404, 'Contribution record not found.');
      }

      const target = rows[0];

      // Critical security rule: a doctor cannot review their own contribution
      if (target.contributorId === reviewer.id) {
        throw new AppError(
          403,
          'Self-review is prohibited. Another verified physician must review your submission.',
        );
      }

      if (target.status !== 'pending_review') {
        throw new AppError(
          409,
          'This submission is no longer awaiting review.',
        );
      }

      const nextStandardSymptom =
        payload.standardizedMapping.trim().length > 0
          ? payload.standardizedMapping.trim()
          : target.standardSymptom;

      const updated = await tx
        .update(contributions)
        .set({
          status: payload.decision,
          standardSymptom: nextStandardSymptom,
          lastReviewerComment: payload.clinicalNotes,
          reviewedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(contributions.id, contributionId))
        .returning();

      const reviewRecord = await tx
        .insert(doctorReviews)
        .values({
          contributionId,
          reviewerId: reviewer.id,
          decision: payload.decision,
          standardizedMapping: nextStandardSymptom,
          clinicalNotes: payload.clinicalNotes,
        })
        .returning();

      const actionMap: Record<string, string> = {
        approved: 'REVIEW_APPROVED',
        rejected: 'REVIEW_REJECTED',
        needs_revision: 'REVIEW_NEEDS_REVISION',
      };

      await tx.insert(auditLogs).values({
        actorId: reviewer.id,
        actorRole: reviewer.role,
        action: actionMap[payload.decision],
        targetType: 'contribution',
        targetId: contributionId,
        metadataJson: JSON.stringify({
          decision: payload.decision,
          wilayaCode: target.wilayaCode,
          isDemo: target.isDemo,
        }),
      });

      return {
        contribution: updated[0],
        review: reviewRecord[0],
      };
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Doctor review submission failed:', error);
    throw new Error('Failed to submit clinical review decision.', {
      cause: error,
    });
  }
}

export async function getApprovedResearchRecords(filters: {
  q?: string;
  wilayaCode?: string;
  medicalDomain?: string;
  languageVariety?: string;
  includeDemo?: boolean;
}) {
  try {
    const conditions = [eq(contributions.status, 'approved')];

    if (filters.includeDemo === false) {
      conditions.push(eq(contributions.isDemo, false));
    }
    if (filters.wilayaCode && filters.wilayaCode !== 'all') {
      conditions.push(eq(contributions.wilayaCode, filters.wilayaCode));
    }
    if (filters.medicalDomain && filters.medicalDomain !== 'all') {
      conditions.push(eq(contributions.medicalDomain, filters.medicalDomain));
    }
    if (filters.languageVariety && filters.languageVariety !== 'all') {
      conditions.push(
        eq(contributions.languageVariety, filters.languageVariety),
      );
    }
    if (filters.q && filters.q.trim().length > 0) {
      const term = `%${filters.q.trim()}%`;
      const searchExpr = or(
        ilike(contributions.darijaExpression, term),
        ilike(contributions.standardSymptom, term),
        ilike(contributions.exampleSentence, term),
        ilike(contributions.transliteration, term),
        ilike(contributions.usageContext, term),
      );
      if (searchExpr) {
        conditions.push(searchExpr);
      }
    }

    // Privacy-safe projection: strictly omits contributorId, reviewer notes, and any internal metadata
    return await db
      .select({
        id: contributions.id,
        medicalDomain: contributions.medicalDomain,
        standardSymptom: contributions.standardSymptom,
        darijaExpression: contributions.darijaExpression,
        transliteration: contributions.transliteration,
        exampleSentence: contributions.exampleSentence,
        wilayaCode: contributions.wilayaCode,
        wilayaName: contributions.wilayaName,
        commune: contributions.commune,
        languageVariety: contributions.languageVariety,
        usageContext: contributions.usageContext,
        informationSource: contributions.informationSource,
        isDemo: contributions.isDemo,
        reviewedAt: contributions.reviewedAt,
        createdAt: contributions.createdAt,
      })
      .from(contributions)
      .where(and(...conditions))
      .orderBy(desc(contributions.reviewedAt), desc(contributions.id));
  } catch (error) {
    console.error('Research explorer query failed:', error);
    throw new Error('Failed to load approved research dataset.', {
      cause: error,
    });
  }
}

export async function getWilayaSummary() {
  try {
    return await db
      .select({
        wilayaCode: contributions.wilayaCode,
        wilayaName: contributions.wilayaName,
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'approved'))
      .groupBy(contributions.wilayaCode, contributions.wilayaName)
      .orderBy(desc(sql`count(*)`));
  } catch (error) {
    console.error('Wilaya summary query failed:', error);
    throw new Error('Failed to load geographic distribution.', {
      cause: error,
    });
  }
}

export async function getDashboardSummary(user: DbUser) {
  try {
    const myStatusCounts = await db
      .select({
        status: contributions.status,
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.contributorId, user.id))
      .groupBy(contributions.status);

    const approvedCountResult = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'approved'));

    const pendingCountResult = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(
        and(
          eq(contributions.status, 'pending_review'),
          ne(contributions.contributorId, user.id),
        ),
      );

    const wilayaCountResult = await db
      .select({
        count: sql<number>`cast(count(distinct ${contributions.wilayaCode}) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'approved'));

    return {
      myCounts: myStatusCounts.reduce<Record<string, number>>((acc, row) => {
        acc[row.status] = row.count;
        return acc;
      }, {}),
      approvedCorpusTotal: approvedCountResult[0]?.count ?? 0,
      reviewQueueAvailable: user.doctorVerified
        ? pendingCountResult[0]?.count ?? 0
        : 0,
      coveredWilayasCount: wilayaCountResult[0]?.count ?? 0,
    };
  } catch (error) {
    console.error('Dashboard summary query failed:', error);
    throw new Error('Failed to load workspace summary.', { cause: error });
  }
}

export async function getPublicCorpusOverview() {
  try {
    const approvedCountResult = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'approved'));

    const wilayaCountResult = await db
      .select({
        count: sql<number>`cast(count(distinct ${contributions.wilayaCode}) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'approved'));

    const verifiedDoctorsResult = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(users)
      .where(eq(users.doctorVerified, true));

    return {
      approvedExpressions: approvedCountResult[0]?.count ?? 0,
      coveredWilayas: wilayaCountResult[0]?.count ?? 0,
      verifiedPhysicians: verifiedDoctorsResult[0]?.count ?? 0,
    };
  } catch (error) {
    console.error('Public overview query failed:', error);
    return {
      approvedExpressions: 0,
      coveredWilayas: 0,
      verifiedPhysicians: 0,
    };
  }
}

export async function getAdminAuditLogs() {
  try {
    return await db
      .select({
        id: auditLogs.id,
        actorId: auditLogs.actorId,
        actorName: users.displayName,
        actorEmail: users.email,
        actorRole: auditLogs.actorRole,
        action: auditLogs.action,
        targetType: auditLogs.targetType,
        targetId: auditLogs.targetId,
        metadataJson: auditLogs.metadataJson,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .innerJoin(users, eq(auditLogs.actorId, users.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(100);
  } catch (error) {
    console.error('Admin audit logs query failed:', error);
    throw new Error('Failed to load audit log records.', { cause: error });
  }
}

export async function recordExportAudit(
  actor: DbUser,
  format: 'csv' | 'json',
  recordCount: number,
) {
  try {
    await db.insert(auditLogs).values({
      actorId: actor.id,
      actorRole: actor.role,
      action: format === 'csv' ? 'EXPORT_CSV' : 'EXPORT_JSON',
      targetType: 'dataset',
      targetId: null,
      metadataJson: JSON.stringify({ recordCount }),
    });
  } catch (error) {
    console.error('Export audit logging failed:', error);
  }
}

export async function seedDemoRecords(adminUser: DbUser) {
  try {
    return await db.transaction(async (tx) => {
      const existingDemo = await tx
        .select({ id: contributions.id })
        .from(contributions)
        .where(eq(contributions.isDemo, true))
        .limit(1);

      if (existingDemo.length > 0) {
        return { seededCount: 0, alreadyPresent: true };
      }

      const demoUserRows = await tx
        .insert(users)
        .values({
          uid: 'system-demo-contributor',
          email: 'demo-corpus@medquest.local',
          displayName: 'Demo Corpus Contributor',
          photoUrl: '',
          role: 'student',
          doctorVerified: false,
          verificationStatus: 'none',
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: { updatedAt: new Date() },
        })
        .returning();

      const demoContributorId = demoUserRows[0].id;
      const now = new Date();

      const demoEntries = [
        {
          contributorId: demoContributorId,
          medicalDomain: 'Neurology & Headache',
          standardSymptom: 'Vertigo / Dizziness (Lightheadedness)',
          darijaExpression: 'راسي راه يدور بيّا',
          transliteration: 'Rasi rah ydor biya',
          exampleSentence: 'كي نوقف في الصباح راسي راه يدور بيّا ونحس روحي راح نطيح.',
          wilayaCode: '16',
          wilayaName: 'Algiers',
          commune: 'Bab El Oued',
          languageVariety: 'ar-DZ-alg',
          usageContext: 'Patient describing postural dizziness or spinning sensation upon standing.',
          informationSource: 'research_literature',
          consentBasis: 'Published academic corpus or reference lexicon',
          noPiiConfirmed: true,
          status: 'approved',
          isDemo: true,
          reviewedAt: now,
        },
        {
          contributorId: demoContributorId,
          medicalDomain: 'Gastroenterology & Hepatology',
          standardSymptom: 'Pyrosis / Epigastric Heartburn',
          darijaExpression: 'الجاير راه يحرق في صدري',
          transliteration: 'El-jayer rah yahreq fi sedri',
          exampleSentence: 'بعد الماكلة في الليل، الجاير راه يحرق في صدري وما يخلينيش نرقد.',
          wilayaCode: '25',
          wilayaName: 'Constantine',
          commune: 'El Khroub',
          languageVariety: 'ar-DZ-con',
          usageContext: 'Commonly used in Eastern Algeria to describe retrosternal burning / acid reflux.',
          informationSource: 'professional_experience',
          consentBasis: 'Anonymized linguistic observation (no patient identifiers recorded)',
          noPiiConfirmed: true,
          status: 'approved',
          isDemo: true,
          reviewedAt: now,
        },
        {
          contributorId: demoContributorId,
          medicalDomain: 'Respiratory & Pulmonology',
          standardSymptom: 'Dyspnea / Shortness of Breath',
          darijaExpression: 'النفس راه مقطوع عليّا',
          transliteration: 'En-nafas rah maqtou3 aliya',
          exampleSentence: 'كي نطلع الدروج النفس راه مقطوع عليّا ونولي ننهج.',
          wilayaCode: '31',
          wilayaName: 'Oran',
          commune: 'Es Sénia',
          languageVariety: 'ar-DZ-ora',
          usageContext: 'Reported during exertional dyspnea or acute asthma exacerbation interviews.',
          informationSource: 'student_observation',
          consentBasis: 'Anonymized linguistic observation (no patient identifiers recorded)',
          noPiiConfirmed: true,
          status: 'approved',
          isDemo: true,
          reviewedAt: now,
        },
        {
          contributorId: demoContributorId,
          medicalDomain: 'Musculoskeletal & Rheumatology',
          standardSymptom: 'Myalgia / Generalized Body Aches',
          darijaExpression: 'لحمي كامل راه مسكّر ومكسر',
          transliteration: 'Lahmi kamel rah mseker w mkasser',
          exampleSentence: 'من البارح بالحمى لحمي كامل راه مسكّر وما قدرتش نتحرك.',
          wilayaCode: '19',
          wilayaName: 'Sétif',
          commune: 'El Eulma',
          languageVariety: 'ar-DZ',
          usageContext: 'Used to describe widespread myalgia accompanying viral or febrile illness.',
          informationSource: 'consented_interview',
          consentBasis: 'Verbal participant consent obtained for dialect documentation',
          noPiiConfirmed: true,
          status: 'approved',
          isDemo: true,
          reviewedAt: now,
        },
        {
          contributorId: demoContributorId,
          medicalDomain: 'Cardiology & Vascular',
          standardSymptom: 'Palpitations / Rapid Heartbeat',
          darijaExpression: 'قلبي راه يزرب ويخبط',
          transliteration: 'Qalbi rah yezreb w yakhbet',
          exampleSentence: 'بلا سبة قلبي راه يزرب ويخبط بقوة في الليل.',
          wilayaCode: '09',
          wilayaName: 'Blida',
          commune: 'Boufarik',
          languageVariety: 'ar-DZ-alg',
          usageContext: 'Colloquial phrasing for paroxysmal palpitations or tachycardia episodes.',
          informationSource: 'student_observation',
          consentBasis: 'Anonymized linguistic observation (no patient identifiers recorded)',
          noPiiConfirmed: true,
          status: 'pending_review',
          isDemo: true,
          reviewedAt: null,
        },
        {
          contributorId: demoContributorId,
          medicalDomain: 'Neurology & Headache',
          standardSymptom: 'Paresthesia / Limb Numbness & Tingling',
          darijaExpression: 'يدي راهي منمّلة ومخدرة',
          transliteration: 'Yeddi rahi mnemmla w mkhadra',
          exampleSentence: 'كي نرقد على يدي نحسها راهي منمّلة وما نحسش بها.',
          wilayaCode: '15',
          wilayaName: 'Tizi Ouzou',
          commune: 'Azazga',
          languageVariety: 'ar-DZ',
          usageContext: 'Describes pins-and-needles tingling or transient sensory numbness.',
          informationSource: 'consented_interview',
          consentBasis: 'Verbal participant consent obtained for dialect documentation',
          noPiiConfirmed: true,
          status: 'pending_review',
          isDemo: true,
          reviewedAt: null,
        },
      ];

      await tx.insert(contributions).values(demoEntries);

      await tx.insert(auditLogs).values({
        actorId: adminUser.id,
        actorRole: adminUser.role,
        action: 'DEMO_DATA_SEEDED',
        targetType: 'dataset',
        targetId: null,
        metadataJson: JSON.stringify({ seededCount: demoEntries.length }),
      });

      return { seededCount: demoEntries.length, alreadyPresent: false };
    });
  } catch (error) {
    console.error('Demo seed failed:', error);
    throw new Error('Failed to load sample demonstration corpus.', {
      cause: error,
    });
  }
}

export async function clearDemoRecords(adminUser: DbUser) {
  try {
    return await db.transaction(async (tx) => {
      const demoIds = await tx
        .select({ id: contributions.id })
        .from(contributions)
        .where(eq(contributions.isDemo, true));

      if (demoIds.length === 0) {
        return { deletedCount: 0 };
      }

      for (const row of demoIds) {
        await tx
          .delete(doctorReviews)
          .where(eq(doctorReviews.contributionId, row.id));
      }

      const deleted = await tx
        .delete(contributions)
        .where(eq(contributions.isDemo, true))
        .returning({ id: contributions.id });

      await tx.insert(auditLogs).values({
        actorId: adminUser.id,
        actorRole: adminUser.role,
        action: 'DEMO_DATA_CLEARED',
        targetType: 'dataset',
        targetId: null,
        metadataJson: JSON.stringify({ deletedCount: deleted.length }),
      });

      return { deletedCount: deleted.length };
    });
  } catch (error) {
    console.error('Demo clear failed:', error);
    throw new Error('Failed to remove demonstration records.', {
      cause: error,
    });
  }
}
