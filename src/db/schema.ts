import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  photoUrl: text('photo_url').notNull().default(''),
  role: text('role').notNull().default('student'), // 'student' | 'doctor' | 'admin'
  doctorVerified: boolean('doctor_verified').notNull().default(false),
  verificationStatus: text('verification_status').notNull().default('none'), // 'none' | 'pending' | 'verified' | 'rejected'
  medicalSpecialty: text('medical_specialty').notNull().default(''),
  institution: text('institution').notNull().default(''),
  licenseReference: text('license_reference').notNull().default(''),
  verificationNotes: text('verification_notes').notNull().default(''),
  consentAcceptedAt: timestamp('consent_accepted_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const symptoms = pgTable('symptoms', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  medicalTerm: text('medical_term').notNull(),
  msa: text('msa').notNull(),
  bodyPart: text('body_part').notNull().default('systemic_general'),
  medicalDomain: text('medical_domain').notNull().default('General & Constitutional'),
  standardCode: text('standard_code').notNull().default(''),
  isPrompt: boolean('is_prompt').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contributions = pgTable('contributions', {
  id: serial('id').primaryKey(),
  contributorId: integer('contributor_id')
    .references(() => users.id)
    .notNull(),
  symptomId: integer('symptom_id').references(() => symptoms.id),
  medicalDomain: text('medical_domain').notNull().default('General & Constitutional'),
  standardSymptom: text('standard_symptom').notNull(), // maps to medical_term
  msa: text('msa').notNull().default(''),
  darijaExpression: text('darija_expression').notNull(), // darija_raw
  darijaNormalized: text('darija_normalized').notNull().default(''),
  transliteration: text('transliteration').notNull().default(''), // latin_variant
  exampleSentence: text('example_sentence').notNull(),
  bodyPart: text('body_part').notNull().default('systemic_general'),
  severity: text('severity').notNull().default('moderate'), // 'mild' | 'moderate' | 'severe'
  duration: text('duration').notNull().default('unspecified'),
  usageType: text('usage_type').notNull().default('self'), // 'self' | 'heard'
  wilayaCode: text('wilaya_code').notNull(),
  wilayaName: text('wilaya_name').notNull(),
  commune: text('commune').notNull().default(''),
  region: text('region').notNull().default('Center'), // 'West' | 'East' | 'Center' | 'South' | 'Highlands'
  speakerAgeRange: text('speaker_age_range').notNull().default('unspecified'),
  speakerGender: text('speaker_gender').notNull().default('unspecified'),
  audioDataUrl: text('audio_data_url').notNull().default(''),
  languageVariety: text('language_variety').notNull().default('ar-DZ'),
  usageContext: text('usage_context').notNull().default(''),
  informationSource: text('information_source').notNull().default('student_observation'),
  consentBasis: text('consent_basis').notNull().default('Anonymized linguistic observation (no patient identifiers recorded)'),
  noPiiConfirmed: boolean('no_pii_confirmed').notNull().default(true),
  standardCode: text('standard_code').notNull().default(''), // ICD-10 / SNOMED / HPO
  qualityFlags: text('quality_flags').notNull().default('[]'),
  isFlagged: boolean('is_flagged').notNull().default(false),
  status: text('status').notNull().default('pending'), // 'pending' | 'verified' | 'rejected' | 'needs_edit' | 'draft'
  isDemo: boolean('is_demo').notNull().default(false),
  lastReviewerComment: text('last_reviewer_comment').notNull().default(''),
  reviewedAt: timestamp('reviewed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const expressionSightings = pgTable('expression_sightings', {
  id: serial('id').primaryKey(),
  contributionId: integer('contribution_id')
    .references(() => contributions.id)
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  wilayaCode: text('wilaya_code').notNull(),
  wilayaName: text('wilaya_name').notNull(),
  region: text('region').notNull(),
  commune: text('commune').notNull().default(''),
  usageType: text('usage_type').notNull().default('self'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const doctorReviews = pgTable('doctor_reviews', {
  id: serial('id').primaryKey(),
  contributionId: integer('contribution_id')
    .references(() => contributions.id)
    .notNull(),
  reviewerId: integer('reviewer_id')
    .references(() => users.id)
    .notNull(),
  decision: text('decision').notNull(), // 'verified' | 'rejected' | 'needs_edit'
  standardCode: text('standard_code').notNull().default(''),
  correctedMsa: text('corrected_msa').notNull().default(''),
  standardizedMapping: text('standardized_mapping').notNull().default(''),
  clinicalNotes: text('clinical_notes').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorId: integer('actor_id')
    .references(() => users.id)
    .notNull(),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: integer('target_id'),
  metadataJson: text('metadata_json').notNull().default('{}'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  contributions: many(contributions),
  sightings: many(expressionSightings),
  reviews: many(doctorReviews),
  auditLogs: many(auditLogs),
}));

export const symptomsRelations = relations(symptoms, ({ many }) => ({
  contributions: many(contributions),
}));

export const contributionsRelations = relations(contributions, ({ one, many }) => ({
  contributor: one(users, {
    fields: [contributions.contributorId],
    references: [users.id],
  }),
  symptom: one(symptoms, {
    fields: [contributions.symptomId],
    references: [symptoms.id],
  }),
  sightings: many(expressionSightings),
  reviews: many(doctorReviews),
}));

export const expressionSightingsRelations = relations(expressionSightings, ({ one }) => ({
  contribution: one(contributions, {
    fields: [expressionSightings.contributionId],
    references: [contributions.id],
  }),
  user: one(users, {
    fields: [expressionSightings.userId],
    references: [users.id],
  }),
}));

export const doctorReviewsRelations = relations(doctorReviews, ({ one }) => ({
  contribution: one(contributions, {
    fields: [doctorReviews.contributionId],
    references: [contributions.id],
  }),
  reviewer: one(users, {
    fields: [doctorReviews.reviewerId],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  actor: one(users, {
    fields: [auditLogs.actorId],
    references: [users.id],
  }),
}));
