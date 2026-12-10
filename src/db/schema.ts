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
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contributions = pgTable('contributions', {
  id: serial('id').primaryKey(),
  contributorId: integer('contributor_id')
    .references(() => users.id)
    .notNull(),
  medicalDomain: text('medical_domain').notNull(),
  standardSymptom: text('standard_symptom').notNull(),
  darijaExpression: text('darija_expression').notNull(),
  transliteration: text('transliteration').notNull().default(''),
  exampleSentence: text('example_sentence').notNull(),
  wilayaCode: text('wilaya_code').notNull(),
  wilayaName: text('wilaya_name').notNull(),
  commune: text('commune').notNull().default(''),
  languageVariety: text('language_variety').notNull().default('ar-DZ'),
  usageContext: text('usage_context').notNull(),
  informationSource: text('information_source').notNull(),
  consentBasis: text('consent_basis').notNull(),
  noPiiConfirmed: boolean('no_pii_confirmed').notNull().default(true),
  status: text('status').notNull().default('pending_review'), // 'draft' | 'pending_review' | 'approved' | 'needs_revision' | 'rejected'
  isDemo: boolean('is_demo').notNull().default(false),
  lastReviewerComment: text('last_reviewer_comment').notNull().default(''),
  reviewedAt: timestamp('reviewed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const doctorReviews = pgTable('doctor_reviews', {
  id: serial('id').primaryKey(),
  contributionId: integer('contribution_id')
    .references(() => contributions.id)
    .notNull(),
  reviewerId: integer('reviewer_id')
    .references(() => users.id)
    .notNull(),
  decision: text('decision').notNull(), // 'approved' | 'rejected' | 'needs_revision'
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
  reviews: many(doctorReviews),
  auditLogs: many(auditLogs),
}));

export const contributionsRelations = relations(contributions, ({ one, many }) => ({
  contributor: one(users, {
    fields: [contributions.contributorId],
    references: [users.id],
  }),
  reviews: many(doctorReviews),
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
