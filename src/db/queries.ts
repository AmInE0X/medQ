import { and, desc, eq, ilike, ne, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  auditLogs,
  contributions,
  doctorReviews,
  expressionSightings,
  symptoms,
  users,
} from './schema.ts';
import {
  ALGERIA_REGIONS,
  ALGERIA_WILAYAS,
  COMMON_SYMPTOM_PROMPTS,
  computeArabicSimilarity,
  evaluateEntryQuality,
  normalizeDarijaText,
} from '../shared/algeria-data.ts';
import type {
  AgreementStatus,
  WilayaUsageEntry,
} from '../types/medquest.ts';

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

function slugifySymptom(term: string): string {
  const cleaned = term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `symptom-${Date.now()}`;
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

export async function acceptUserConsent(userId: number): Promise<DbUser> {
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
      const now = new Date();
      const updated = await tx
        .update(users)
        .set({
          consentAcceptedAt: existing[0].consentAcceptedAt ?? now,
          updatedAt: now,
        })
        .where(eq(users.id, userId))
        .returning();

      if (!existing[0].consentAcceptedAt) {
        await tx.insert(auditLogs).values({
          actorId: userId,
          actorRole: existing[0].role,
          action: 'PRIVACY_CONSENT_ACCEPTED',
          targetType: 'user',
          targetId: userId,
          metadataJson: JSON.stringify({ acceptedAt: now.toISOString() }),
        });
      }
      return updated[0];
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Accept consent failed:', error);
    throw new Error('Failed to record privacy consent.', { cause: error });
  }
}

export async function ensurePromptSymptomsSeeded() {
  try {
    for (const p of COMMON_SYMPTOM_PROMPTS) {
      await db
        .insert(symptoms)
        .values({
          slug: p.slug,
          medicalTerm: p.medicalTerm,
          msa: p.msa,
          bodyPart: p.bodyPart,
          medicalDomain: p.medicalDomain,
          standardCode: p.defaultCode,
          isPrompt: true,
        })
        .onConflictDoNothing({ target: symptoms.slug });
    }
  } catch (error) {
    console.error('Prompt symptom seed failed:', error);
  }
}

export async function getSymptomsWithCounts() {
  try {
    await ensurePromptSymptomsSeeded();
    const rows = await db
      .select({
        id: symptoms.id,
        slug: symptoms.slug,
        medicalTerm: symptoms.medicalTerm,
        msa: symptoms.msa,
        bodyPart: symptoms.bodyPart,
        medicalDomain: symptoms.medicalDomain,
        standardCode: symptoms.standardCode,
        isPrompt: symptoms.isPrompt,
        expressionCount: sql<number>`cast(count(${contributions.id}) as integer)`,
      })
      .from(symptoms)
      .leftJoin(contributions, eq(contributions.symptomId, symptoms.id))
      .groupBy(symptoms.id)
      .orderBy(desc(symptoms.isPrompt), desc(sql`count(${contributions.id})`), symptoms.id);

    return rows;
  } catch (error) {
    console.error('Get symptoms catalog failed:', error);
    throw new Error('Failed to load symptom catalog.', { cause: error });
  }
}

async function resolveOrCreateSymptomId(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  params: {
    symptomId?: number | null;
    medicalTerm: string;
    msa: string;
    bodyPart: string;
    medicalDomain: string;
  },
): Promise<number> {
  if (params.symptomId) {
    const found = await tx
      .select({ id: symptoms.id })
      .from(symptoms)
      .where(eq(symptoms.id, params.symptomId))
      .limit(1);
    if (found.length > 0) return found[0].id;
  }

  const slug = slugifySymptom(params.medicalTerm);
  const existing = await tx
    .select({ id: symptoms.id })
    .from(symptoms)
    .where(eq(symptoms.slug, slug))
    .limit(1);
  if (existing.length > 0) return existing[0].id;

  const inserted = await tx
    .insert(symptoms)
    .values({
      slug,
      medicalTerm: params.medicalTerm.trim(),
      msa: params.msa.trim(),
      bodyPart: params.bodyPart,
      medicalDomain: params.medicalDomain,
      standardCode: '',
      isPrompt: false,
    })
    .onConflictDoUpdate({
      target: symptoms.slug,
      set: { msa: params.msa.trim() },
    })
    .returning({ id: symptoms.id });

  return inserted[0].id;
}

async function buildWilayasUsingMap(contributionIds: number[]) {
  const map = new Map<number, WilayaUsageEntry[]>();
  if (contributionIds.length === 0) return map;

  const sightingRows = await db
    .select({
      contributionId: expressionSightings.contributionId,
      wilayaCode: expressionSightings.wilayaCode,
      wilayaName: expressionSightings.wilayaName,
      region: expressionSightings.region,
      count: sql<number>`cast(count(*) as integer)`,
    })
    .from(expressionSightings)
    .groupBy(
      expressionSightings.contributionId,
      expressionSightings.wilayaCode,
      expressionSightings.wilayaName,
      expressionSightings.region,
    );

  for (const row of sightingRows) {
    if (!contributionIds.includes(row.contributionId)) continue;
    const list = map.get(row.contributionId) ?? [];
    list.push({
      wilayaCode: row.wilayaCode,
      wilayaName: row.wilayaName,
      region: row.region,
      count: row.count,
    });
    map.set(row.contributionId, list);
  }
  return map;
}

function mergePrimaryWilaya(
  primary: { wilayaCode: string; wilayaName: string; region: string },
  sightings: WilayaUsageEntry[],
): WilayaUsageEntry[] {
  const combined = new Map<string, WilayaUsageEntry>();
  combined.set(primary.wilayaCode, {
    wilayaCode: primary.wilayaCode,
    wilayaName: primary.wilayaName,
    region: primary.region,
    count: 1,
  });
  for (const s of sightings) {
    const existing = combined.get(s.wilayaCode);
    if (existing) {
      existing.count += s.count;
    } else {
      combined.set(s.wilayaCode, { ...s });
    }
  }
  return Array.from(combined.values()).sort((a, b) => b.count - a.count);
}

export async function findDuplicateExpressions(queryText: string) {
  try {
    const normalized = normalizeDarijaText(queryText);
    if (normalized.length < 2) return [];

    const candidates = await db
      .select({
        id: contributions.id,
        darijaExpression: contributions.darijaExpression,
        darijaNormalized: contributions.darijaNormalized,
        msa: contributions.msa,
        standardSymptom: contributions.standardSymptom,
        wilayaCode: contributions.wilayaCode,
        wilayaName: contributions.wilayaName,
        region: contributions.region,
        status: contributions.status,
      })
      .from(contributions)
      .where(ne(contributions.status, 'rejected'))
      .orderBy(desc(contributions.createdAt))
      .limit(200);

    const scored = candidates
      .map((c) => ({
        ...c,
        similarity: computeArabicSimilarity(
          normalized,
          c.darijaNormalized || c.darijaExpression,
        ),
      }))
      .filter((c) => c.similarity >= 0.55)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    const sightingMap = await buildWilayasUsingMap(scored.map((s) => s.id));

    return scored.map((item) => ({
      id: item.id,
      darijaExpression: item.darijaExpression,
      darijaNormalized: item.darijaNormalized,
      msa: item.msa,
      standardSymptom: item.standardSymptom,
      wilayaCode: item.wilayaCode,
      wilayaName: item.wilayaName,
      region: item.region,
      similarity: Math.round(item.similarity * 100),
      wilayasUsing: mergePrimaryWilaya(
        {
          wilayaCode: item.wilayaCode,
          wilayaName: item.wilayaName,
          region: item.region,
        },
        sightingMap.get(item.id) ?? [],
      ),
    }));
  } catch (error) {
    console.error('Duplicate expression search failed:', error);
    return [];
  }
}

export async function endorseExpression(
  actor: DbUser,
  contributionId: number,
  payload: {
    wilayaCode: string;
    wilayaName: string;
    region: string;
    commune: string;
    usageType: string;
  },
) {
  try {
    return await db.transaction(async (tx) => {
      const target = await tx
        .select()
        .from(contributions)
        .where(eq(contributions.id, contributionId))
        .limit(1);

      if (target.length === 0) {
        throw new AppError(404, 'Expression entry not found.');
      }

      const existing = await tx
        .select({ id: expressionSightings.id })
        .from(expressionSightings)
        .where(
          and(
            eq(expressionSightings.contributionId, contributionId),
            eq(expressionSightings.userId, actor.id),
            eq(expressionSightings.wilayaCode, payload.wilayaCode),
          ),
        )
        .limit(1);

      if (existing.length > 0) {
        throw new AppError(
          409,
          'You have already confirmed this expression for this wilaya.',
        );
      }

      const inserted = await tx
        .insert(expressionSightings)
        .values({
          contributionId,
          userId: actor.id,
          wilayaCode: payload.wilayaCode,
          wilayaName: payload.wilayaName,
          region: payload.region,
          commune: payload.commune,
          usageType: payload.usageType,
        })
        .returning();

      await tx.insert(auditLogs).values({
        actorId: actor.id,
        actorRole: actor.role,
        action: 'EXPRESSION_ENDORSED',
        targetType: 'contribution',
        targetId: contributionId,
        metadataJson: JSON.stringify({
          wilayaCode: payload.wilayaCode,
          region: payload.region,
        }),
      });

      return inserted[0];
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Endorse expression failed:', error);
    throw new Error('Failed to confirm expression usage in your wilaya.', {
      cause: error,
    });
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

export interface ContributionInputPayload {
  symptomId?: number | null;
  medicalDomain: string;
  standardSymptom: string;
  msa: string;
  darijaExpression: string;
  darijaNormalized: string;
  transliteration: string;
  exampleSentence: string;
  bodyPart: string;
  severity: 'mild' | 'moderate' | 'severe';
  duration: string;
  usageType: 'self' | 'heard';
  wilayaCode: string;
  wilayaName: string;
  commune: string;
  region: string;
  speakerAgeRange: string;
  speakerGender: string;
  audioDataUrl: string;
  languageVariety: string;
  usageContext: string;
  informationSource: string;
  consentBasis: string;
  noPiiConfirmed: boolean;
}

export async function createContribution(
  actor: DbUser,
  payload: ContributionInputPayload & { submitImmediately: boolean },
) {
  try {
    return await db.transaction(async (tx) => {
      if (!actor.consentAcceptedAt) {
        await tx
          .update(users)
          .set({ consentAcceptedAt: new Date(), updatedAt: new Date() })
          .where(eq(users.id, actor.id));
      }

      const symptomId = await resolveOrCreateSymptomId(tx, {
        symptomId: payload.symptomId,
        medicalTerm: payload.standardSymptom,
        msa: payload.msa,
        bodyPart: payload.bodyPart,
        medicalDomain: payload.medicalDomain,
      });

      const normalizedDarija =
        payload.darijaNormalized.trim() ||
        normalizeDarijaText(payload.darijaExpression);

      const flags = evaluateEntryQuality({
        darijaRaw: payload.darijaExpression,
        exampleSentence: payload.exampleSentence,
        msa: payload.msa,
        medicalTerm: payload.standardSymptom,
      });

      const status = payload.submitImmediately ? 'pending' : 'draft';
      const inserted = await tx
        .insert(contributions)
        .values({
          contributorId: actor.id,
          symptomId,
          medicalDomain: payload.medicalDomain,
          standardSymptom: payload.standardSymptom,
          msa: payload.msa,
          darijaExpression: payload.darijaExpression,
          darijaNormalized: normalizedDarija,
          transliteration: payload.transliteration,
          exampleSentence: payload.exampleSentence,
          bodyPart: payload.bodyPart,
          severity: payload.severity,
          duration: payload.duration,
          usageType: payload.usageType,
          wilayaCode: payload.wilayaCode,
          wilayaName: payload.wilayaName,
          commune: payload.commune,
          region: payload.region,
          speakerAgeRange: payload.speakerAgeRange,
          speakerGender: payload.speakerGender,
          audioDataUrl: payload.audioDataUrl,
          languageVariety: payload.languageVariety,
          usageContext: payload.usageContext,
          informationSource: payload.informationSource,
          consentBasis: payload.consentBasis,
          noPiiConfirmed: payload.noPiiConfirmed,
          qualityFlags: JSON.stringify(flags),
          isFlagged: flags.length > 0,
          status,
          isDemo: false,
        })
        .returning();

      await tx.insert(auditLogs).values({
        actorId: actor.id,
        actorRole: actor.role,
        action:
          status === 'pending'
            ? 'CONTRIBUTION_SUBMITTED'
            : 'CONTRIBUTION_DRAFT_SAVED',
        targetType: 'contribution',
        targetId: inserted[0].id,
        metadataJson: JSON.stringify({
          wilayaCode: payload.wilayaCode,
          region: payload.region,
          symptomId,
          isFlagged: flags.length > 0,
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
  payload: ContributionInputPayload & { submitForReview: boolean },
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
        existing.status !== 'pending' &&
        existing.status !== 'needs_edit'
      ) {
        throw new AppError(
          409,
          'Only draft, pending, or revision-requested records can be edited.',
        );
      }

      const symptomId = await resolveOrCreateSymptomId(tx, {
        symptomId: payload.symptomId,
        medicalTerm: payload.standardSymptom,
        msa: payload.msa,
        bodyPart: payload.bodyPart,
        medicalDomain: payload.medicalDomain,
      });

      const normalizedDarija =
        payload.darijaNormalized.trim() ||
        normalizeDarijaText(payload.darijaExpression);

      const flags = evaluateEntryQuality({
        darijaRaw: payload.darijaExpression,
        exampleSentence: payload.exampleSentence,
        msa: payload.msa,
        medicalTerm: payload.standardSymptom,
      });

      const nextStatus = payload.submitForReview ? 'pending' : 'draft';
      const updated = await tx
        .update(contributions)
        .set({
          symptomId,
          medicalDomain: payload.medicalDomain,
          standardSymptom: payload.standardSymptom,
          msa: payload.msa,
          darijaExpression: payload.darijaExpression,
          darijaNormalized: normalizedDarija,
          transliteration: payload.transliteration,
          exampleSentence: payload.exampleSentence,
          bodyPart: payload.bodyPart,
          severity: payload.severity,
          duration: payload.duration,
          usageType: payload.usageType,
          wilayaCode: payload.wilayaCode,
          wilayaName: payload.wilayaName,
          commune: payload.commune,
          region: payload.region,
          speakerAgeRange: payload.speakerAgeRange,
          speakerGender: payload.speakerGender,
          audioDataUrl: payload.audioDataUrl,
          languageVariety: payload.languageVariety,
          usageContext: payload.usageContext,
          informationSource: payload.informationSource,
          consentBasis: payload.consentBasis,
          noPiiConfirmed: payload.noPiiConfirmed,
          qualityFlags: JSON.stringify(flags),
          isFlagged: flags.length > 0,
          status: nextStatus,
          updatedAt: new Date(),
        })
        .where(eq(contributions.id, contributionId))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: actor.id,
        actorRole: actor.role,
        action:
          nextStatus === 'pending'
            ? 'CONTRIBUTION_UPDATED_SUBMITTED'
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

export async function deleteContributionByOwner(
  actor: DbUser,
  contributionId: number,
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
          'You may only delete your own pending or draft submissions.',
        );
      }

      if (
        existing.status !== 'draft' &&
        existing.status !== 'pending' &&
        existing.status !== 'needs_edit'
      ) {
        throw new AppError(
          409,
          'Verified or rejected records cannot be deleted.',
        );
      }

      await tx
        .delete(expressionSightings)
        .where(eq(expressionSightings.contributionId, contributionId));
      await tx
        .delete(doctorReviews)
        .where(eq(doctorReviews.contributionId, contributionId));
      await tx
        .delete(contributions)
        .where(eq(contributions.id, contributionId));

      await tx.insert(auditLogs).values({
        actorId: actor.id,
        actorRole: actor.role,
        action: 'CONTRIBUTION_DELETED',
        targetType: 'contribution',
        targetId: contributionId,
        metadataJson: JSON.stringify({
          previousStatus: existing.status,
          wilayaCode: existing.wilayaCode,
        }),
      });

      return { deletedId: contributionId };
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error('Delete contribution failed:', error);
    throw new Error('Failed to delete contribution.', { cause: error });
  }
}

export async function getMyContributions(userId: number) {
  try {
    const rows = await db
      .select()
      .from(contributions)
      .where(eq(contributions.contributorId, userId))
      .orderBy(desc(contributions.updatedAt));

    const sightingMap = await buildWilayasUsingMap(rows.map((r) => r.id));
    return rows.map((r) => ({
      ...r,
      sightingCount: (sightingMap.get(r.id) ?? []).reduce(
        (sum, s) => sum + s.count,
        0,
      ),
    }));
  } catch (error) {
    console.error('Get my contributions failed:', error);
    throw new Error('Failed to load your contributions.', { cause: error });
  }
}

function computeAgreementStatus(
  reviews: { decision: string }[],
): AgreementStatus {
  if (reviews.length === 0) return 'awaiting_reviews';
  if (reviews.length === 1) return 'awaiting_second';
  const unique = new Set(reviews.map((r) => r.decision));
  if (unique.size === 1) {
    const only = reviews[0].decision;
    if (only === 'verified') return 'agreed_verified';
    if (only === 'rejected') return 'agreed_rejected';
  }
  return 'disagreement';
}

export async function getReviewQueue(
  reviewerId: number,
  filters: {
    status?: string;
    wilayaCode?: string;
    symptom?: string;
  },
) {
  try {
    const conditions = [];
    if (filters.status && filters.status !== 'all') {
      conditions.push(eq(contributions.status, filters.status));
    } else if (!filters.status) {
      conditions.push(eq(contributions.status, 'pending'));
    }

    if (filters.wilayaCode && filters.wilayaCode !== 'all') {
      conditions.push(eq(contributions.wilayaCode, filters.wilayaCode));
    }

    if (filters.symptom && filters.symptom.trim().length > 0) {
      const term = `%${filters.symptom.trim()}%`;
      const expr = or(
        ilike(contributions.standardSymptom, term),
        ilike(contributions.msa, term),
        ilike(contributions.darijaExpression, term),
      );
      if (expr) conditions.push(expr);
    }

    const rows = await db
      .select()
      .from(contributions)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(contributions.isFlagged), desc(contributions.createdAt));

    const allReviews = await db
      .select()
      .from(doctorReviews)
      .orderBy(doctorReviews.createdAt);

    const reviewsByContrib = new Map<number, typeof allReviews>();
    for (const r of allReviews) {
      const list = reviewsByContrib.get(r.contributionId) ?? [];
      list.push(r);
      reviewsByContrib.set(r.contributionId, list);
    }

    return rows.map((row) => {
      const itemReviews = reviewsByContrib.get(row.id) ?? [];
      const { contributorId, ...rest } = row;
      return {
        ...rest,
        isOwnContribution: contributorId === reviewerId,
        alreadyReviewedByMe: itemReviews.some((r) => r.reviewerId === reviewerId),
        reviewCount: itemReviews.length,
        agreementStatus: computeAgreementStatus(itemReviews),
        reviews: itemReviews.map((r) => ({
          id: r.id,
          decision: r.decision as 'verified' | 'rejected' | 'needs_edit',
          standardCode: r.standardCode,
          correctedMsa: r.correctedMsa,
          standardizedMapping: r.standardizedMapping,
          clinicalNotes: r.clinicalNotes,
          createdAt: r.createdAt,
          isMe: r.reviewerId === reviewerId,
        })),
      };
    });
  } catch (error) {
    console.error('Get review queue failed:', error);
    throw new Error('Failed to load review queue.', { cause: error });
  }
}

export async function submitDoctorReview(
  reviewer: DbUser,
  contributionId: number,
  payload: {
    decision: 'verified' | 'rejected' | 'needs_edit';
    standardCode: string;
    correctedMsa: string;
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

      if (target.contributorId === reviewer.id) {
        throw new AppError(
          403,
          'Self-review is prohibited. Another verified physician must review your submission.',
        );
      }

      if (target.status !== 'pending' && target.status !== 'needs_edit') {
        throw new AppError(
          409,
          'This submission has already completed final consensus review.',
        );
      }

      const existingReviews = await tx
        .select()
        .from(doctorReviews)
        .where(eq(doctorReviews.contributionId, contributionId));

      if (existingReviews.some((r) => r.reviewerId === reviewer.id)) {
        throw new AppError(
          409,
          'You have already submitted an independent review for this entry. A second distinct physician is required.',
        );
      }

      const nextMedicalTerm =
        payload.standardizedMapping.trim().length > 0
          ? payload.standardizedMapping.trim()
          : target.standardSymptom;
      const nextMsa =
        payload.correctedMsa.trim().length > 0
          ? payload.correctedMsa.trim()
          : target.msa;
      const nextStandardCode =
        payload.standardCode.trim().length > 0
          ? payload.standardCode.trim()
          : target.standardCode;

      const insertedReview = await tx
        .insert(doctorReviews)
        .values({
          contributionId,
          reviewerId: reviewer.id,
          decision: payload.decision,
          standardCode: nextStandardCode,
          correctedMsa: nextMsa,
          standardizedMapping: nextMedicalTerm,
          clinicalNotes: payload.clinicalNotes,
        })
        .returning();

      const combinedReviews = [...existingReviews, insertedReview[0]];
      const agreementStatus = computeAgreementStatus(combinedReviews);

      let nextStatus = 'pending';
      let reviewedAt: Date | null = null;

      if (payload.decision === 'needs_edit') {
        nextStatus = 'needs_edit';
      } else if (combinedReviews.length >= 2) {
        if (agreementStatus === 'agreed_verified') {
          nextStatus = 'verified';
          reviewedAt = new Date();
        } else if (agreementStatus === 'agreed_rejected') {
          nextStatus = 'rejected';
          reviewedAt = new Date();
        } else {
          // Reviewers disagreed (e.g., 1 verified vs 1 rejected): flag as needs_edit for resolution
          nextStatus = 'needs_edit';
        }
      }

      const updated = await tx
        .update(contributions)
        .set({
          status: nextStatus,
          standardSymptom: nextMedicalTerm,
          msa: nextMsa,
          standardCode: nextStandardCode,
          lastReviewerComment: payload.clinicalNotes,
          reviewedAt,
          updatedAt: new Date(),
        })
        .where(eq(contributions.id, contributionId))
        .returning();

      await tx.insert(auditLogs).values({
        actorId: reviewer.id,
        actorRole: reviewer.role,
        action: `REVIEW_${payload.decision.toUpperCase()}`,
        targetType: 'contribution',
        targetId: contributionId,
        metadataJson: JSON.stringify({
          decision: payload.decision,
          resultingStatus: nextStatus,
          reviewCount: combinedReviews.length,
          agreementStatus,
          standardCode: nextStandardCode,
          correctedMsa: nextMsa !== target.msa,
          correctedMedicalTerm: nextMedicalTerm !== target.standardSymptom,
        }),
      });

      return {
        contribution: updated[0],
        review: insertedReview[0],
        agreementStatus,
        reviewCount: combinedReviews.length,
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

export async function getVerifiedResearchRecords(filters: {
  q?: string;
  wilayaCode?: string;
  region?: string;
  medicalDomain?: string;
  languageVariety?: string;
  includeDemo?: boolean;
}) {
  try {
    const conditions = [eq(contributions.status, 'verified')];

    if (filters.includeDemo === false) {
      conditions.push(eq(contributions.isDemo, false));
    }
    if (filters.wilayaCode && filters.wilayaCode !== 'all') {
      conditions.push(eq(contributions.wilayaCode, filters.wilayaCode));
    }
    if (filters.region && filters.region !== 'all') {
      conditions.push(eq(contributions.region, filters.region));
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
        ilike(contributions.darijaNormalized, term),
        ilike(contributions.msa, term),
        ilike(contributions.standardSymptom, term),
        ilike(contributions.exampleSentence, term),
        ilike(contributions.transliteration, term),
        ilike(contributions.standardCode, term),
      );
      if (searchExpr) {
        conditions.push(searchExpr);
      }
    }

    const rows = await db
      .select({
        id: contributions.id,
        symptomId: contributions.symptomId,
        medicalDomain: contributions.medicalDomain,
        standardSymptom: contributions.standardSymptom,
        msa: contributions.msa,
        darijaExpression: contributions.darijaExpression,
        darijaNormalized: contributions.darijaNormalized,
        transliteration: contributions.transliteration,
        exampleSentence: contributions.exampleSentence,
        bodyPart: contributions.bodyPart,
        severity: contributions.severity,
        duration: contributions.duration,
        wilayaCode: contributions.wilayaCode,
        wilayaName: contributions.wilayaName,
        commune: contributions.commune,
        region: contributions.region,
        languageVariety: contributions.languageVariety,
        usageContext: contributions.usageContext,
        standardCode: contributions.standardCode,
        audioDataUrl: contributions.audioDataUrl,
        isDemo: contributions.isDemo,
        reviewedAt: contributions.reviewedAt,
        createdAt: contributions.createdAt,
      })
      .from(contributions)
      .where(and(...conditions))
      .orderBy(desc(contributions.reviewedAt), desc(contributions.id));

    const sightingMap = await buildWilayasUsingMap(rows.map((r) => r.id));

    return rows.map((row) => ({
      ...row,
      wilayasUsing: mergePrimaryWilaya(
        {
          wilayaCode: row.wilayaCode,
          wilayaName: row.wilayaName,
          region: row.region,
        },
        sightingMap.get(row.id) ?? [],
      ),
    }));
  } catch (error) {
    console.error('Research explorer query failed:', error);
    throw new Error('Failed to load verified research dataset.', {
      cause: error,
    });
  }
}

export async function getWilayaCoverageProgress() {
  try {
    const countsByWilaya = await db
      .select({
        wilayaCode: contributions.wilayaCode,
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(ne(contributions.status, 'rejected'))
      .groupBy(contributions.wilayaCode);

    const countMap = new Map(countsByWilaya.map((r) => [r.wilayaCode, r.count]));

    const allWilayas = ALGERIA_WILAYAS.map((w) => ({
      wilayaCode: w.code,
      wilayaName: w.name,
      arName: w.arName,
      region: w.region,
      count: countMap.get(w.code) ?? 0,
    }));

    const coveredWilayas = allWilayas.filter((w) => w.count > 0).length;
    const underrepresentedWilayas = allWilayas
      .filter((w) => w.count === 0)
      .slice(0, 12);

    const regionTotals = ALGERIA_REGIONS.map((reg) => ({
      region: reg.value,
      count: allWilayas
        .filter((w) => w.region === reg.value)
        .reduce((acc, w) => acc + w.count, 0),
    })).sort((a, b) => a.count - b.count);

    return {
      totalWilayas: ALGERIA_WILAYAS.length,
      coveredWilayas,
      allWilayas,
      underrepresentedWilayas,
      regionTotals,
    };
  } catch (error) {
    console.error('Wilaya progress query failed:', error);
    throw new Error('Failed to load wilaya progress.', { cause: error });
  }
}

export async function getWilayaSummary() {
  try {
    return await db
      .select({
        wilayaCode: contributions.wilayaCode,
        wilayaName: contributions.wilayaName,
        region: contributions.region,
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'verified'))
      .groupBy(contributions.wilayaCode, contributions.wilayaName, contributions.region)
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

    const verifiedCountResult = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'verified'));

    const pendingCountResult = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(
        and(
          eq(contributions.status, 'pending'),
          ne(contributions.contributorId, user.id),
        ),
      );

    const coverage = await getWilayaCoverageProgress();

    return {
      myCounts: myStatusCounts.reduce<Record<string, number>>((acc, row) => {
        acc[row.status] = row.count;
        return acc;
      }, {}),
      verifiedCorpusTotal: verifiedCountResult[0]?.count ?? 0,
      reviewQueueAvailable: user.doctorVerified
        ? pendingCountResult[0]?.count ?? 0
        : 0,
      coveredWilayasCount: coverage.coveredWilayas,
      totalWilayas: coverage.totalWilayas,
      underrepresentedRegions: coverage.regionTotals,
    };
  } catch (error) {
    console.error('Dashboard summary query failed:', error);
    throw new Error('Failed to load workspace summary.', { cause: error });
  }
}

export async function getPublicCorpusOverview() {
  try {
    const verifiedCountResult = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'verified'));

    const wilayaCountResult = await db
      .select({
        count: sql<number>`cast(count(distinct ${contributions.wilayaCode}) as integer)`,
      })
      .from(contributions)
      .where(eq(contributions.status, 'verified'));

    const verifiedDoctorsResult = await db
      .select({
        count: sql<number>`cast(count(*) as integer)`,
      })
      .from(users)
      .where(eq(users.doctorVerified, true));

    return {
      approvedExpressions: verifiedCountResult[0]?.count ?? 0,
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
      .limit(150);
  } catch (error) {
    console.error('Admin audit logs query failed:', error);
    throw new Error('Failed to load audit log records.', { cause: error });
  }
}

export async function recordExportAudit(
  actor: DbUser,
  format: 'csv' | 'json' | 'jsonl',
  recordCount: number,
  meta: Record<string, unknown> = {},
) {
  try {
    await db.insert(auditLogs).values({
      actorId: actor.id,
      actorRole: actor.role,
      action: `EXPORT_${format.toUpperCase()}`,
      targetType: 'dataset',
      targetId: null,
      metadataJson: JSON.stringify({ recordCount, ...meta }),
    });
  } catch (error) {
    console.error('Export audit logging failed:', error);
  }
}

export async function seedDemoRecords(adminUser: DbUser) {
  try {
    await ensurePromptSymptomsSeeded();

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
          slug: 'dizziness',
          medicalDomain: 'Neurology & Headache',
          standardSymptom: 'Vertigo',
          msa: 'الدوار',
          darijaExpression: 'راسي راه يدور بيّا',
          transliteration: 'Rasi rah ydor biya',
          exampleSentence:
            'كي نوقف في الصباح راسي راه يدور بيّا ونحس روحي راح نطيح.',
          bodyPart: 'head_neck',
          severity: 'moderate',
          duration: 'days',
          usageType: 'self',
          wilayaCode: '16',
          wilayaName: 'Algiers',
          commune: 'Bab El Oued',
          region: 'Center',
          standardCode: 'ICD-10: R42',
          languageVariety: 'ar-DZ-alg',
          usageContext:
            'Patient describing postural dizziness or spinning sensation upon standing.',
          status: 'verified',
          reviewedAt: now,
        },
        {
          slug: 'heartburn',
          medicalDomain: 'Gastroenterology & Hepatology',
          standardSymptom: 'Pyrosis (Heartburn)',
          msa: 'حرقة المعدة',
          darijaExpression: 'الجاير راه يحرق في صدري',
          transliteration: 'El-jayer rah yahreq fi sedri',
          exampleSentence:
            'بعد الماكلة في الليل، الجاير راه يحرق في صدري وما يخلينيش نرقد.',
          bodyPart: 'abdomen_digestive',
          severity: 'moderate',
          duration: 'intermittent',
          usageType: 'heard',
          wilayaCode: '25',
          wilayaName: 'Constantine',
          commune: 'El Khroub',
          region: 'East',
          standardCode: 'ICD-10: R12',
          languageVariety: 'ar-DZ-con',
          usageContext:
            'Commonly used in Eastern Algeria to describe retrosternal acid burning.',
          status: 'verified',
          reviewedAt: now,
        },
        {
          slug: 'dyspnea',
          medicalDomain: 'Respiratory & Pulmonology',
          standardSymptom: 'Dyspnea',
          msa: 'ضيق التنفس',
          darijaExpression: 'النفس راه مقطوع عليّا',
          transliteration: 'En-nafas rah maqtou3 aliya',
          exampleSentence:
            'كي نطلع الدروج النفس راه مقطوع عليّا ونولي ننهج.',
          bodyPart: 'respiratory',
          severity: 'severe',
          duration: 'acute_hours',
          usageType: 'heard',
          wilayaCode: '31',
          wilayaName: 'Oran',
          commune: 'Es Sénia',
          region: 'West',
          standardCode: 'ICD-10: R06.0',
          languageVariety: 'ar-DZ-ora',
          usageContext: 'Reported during exertional dyspnea interviews.',
          status: 'verified',
          reviewedAt: now,
        },
        {
          slug: 'fatigue',
          medicalDomain: 'General & Constitutional',
          standardSymptom: 'Myalgia / Fatigue',
          msa: 'تعب وإعياء عام',
          darijaExpression: 'لحمي كامل راه مكسر وفاشل',
          transliteration: 'Lahmi kamel rah mkasser w fachel',
          exampleSentence:
            'من البارح بالحمى لحمي كامل راه مكسر وفاشل وما قدرتش نتحرك.',
          bodyPart: 'systemic_general',
          severity: 'moderate',
          duration: 'days',
          usageType: 'self',
          wilayaCode: '19',
          wilayaName: 'Sétif',
          commune: 'El Eulma',
          region: 'Highlands',
          standardCode: 'ICD-10: R53',
          languageVariety: 'ar-DZ',
          usageContext: 'Widespread myalgia and fatigue with febrile illness.',
          status: 'verified',
          reviewedAt: now,
        },
        {
          slug: 'palpitations',
          medicalDomain: 'Cardiology & Vascular',
          standardSymptom: 'Palpitations',
          msa: 'خفقان القلب',
          darijaExpression: 'قلبي راه يزرب ويخبط',
          transliteration: 'Qalbi rah yezreb w yakhbet',
          exampleSentence:
            'بلا سبة قلبي راه يزرب ويخبط بقوة كي نرتاح في الليل.',
          bodyPart: 'chest_heart',
          severity: 'moderate',
          duration: 'intermittent',
          usageType: 'heard',
          wilayaCode: '30',
          wilayaName: 'Ouargla',
          commune: 'Ouargla',
          region: 'South',
          standardCode: 'ICD-10: R00.2',
          languageVariety: 'ar-DZ-sah',
          usageContext: 'Colloquial phrasing for paroxysmal palpitations.',
          status: 'pending',
          reviewedAt: null,
        },
        {
          slug: 'paresthesia',
          medicalDomain: 'Neurology & Headache',
          standardSymptom: 'Paresthesia',
          msa: 'تنميل وخدر الأطراف',
          darijaExpression: 'يدي راهي منمّلة ومخدرة',
          transliteration: 'Yeddi rahi mnemmla w mkhadra',
          exampleSentence:
            'كي نرقد على يدي نحسها راهي منمّلة وما نحسش بها.',
          bodyPart: 'limbs_joints',
          severity: 'mild',
          duration: 'intermittent',
          usageType: 'self',
          wilayaCode: '68',
          wilayaName: 'Bou Saâda',
          commune: 'Bou Saâda',
          region: 'Highlands',
          standardCode: 'ICD-10: R20.2',
          languageVariety: 'ar-DZ',
          usageContext: 'Pins-and-needles tingling or transient numbness.',
          status: 'pending',
          reviewedAt: null,
        },
      ];

      for (const entry of demoEntries) {
        const symptomId = await resolveOrCreateSymptomId(tx, {
          medicalTerm: entry.standardSymptom,
          msa: entry.msa,
          bodyPart: entry.bodyPart,
          medicalDomain: entry.medicalDomain,
        });

        await tx.insert(contributions).values({
          contributorId: demoContributorId,
          symptomId,
          medicalDomain: entry.medicalDomain,
          standardSymptom: entry.standardSymptom,
          msa: entry.msa,
          darijaExpression: entry.darijaExpression,
          darijaNormalized: normalizeDarijaText(entry.darijaExpression),
          transliteration: entry.transliteration,
          exampleSentence: entry.exampleSentence,
          bodyPart: entry.bodyPart,
          severity: entry.severity,
          duration: entry.duration,
          usageType: entry.usageType,
          wilayaCode: entry.wilayaCode,
          wilayaName: entry.wilayaName,
          commune: entry.commune,
          region: entry.region,
          languageVariety: entry.languageVariety,
          usageContext: entry.usageContext,
          informationSource: 'research_literature',
          consentBasis: 'Published academic corpus or reference lexicon',
          noPiiConfirmed: true,
          standardCode: entry.standardCode,
          qualityFlags: '[]',
          isFlagged: false,
          status: entry.status,
          isDemo: true,
          reviewedAt: entry.reviewedAt,
        });
      }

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
          .delete(expressionSightings)
          .where(eq(expressionSightings.contributionId, row.id));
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
