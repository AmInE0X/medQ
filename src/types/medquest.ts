import type { AlgeriaRegion } from '../shared/algeria-data.ts';

export type UserRole = 'student' | 'doctor' | 'admin';
export type VerificationStatus = 'none' | 'pending' | 'verified' | 'rejected';
export type ContributionStatus =
  | 'draft'
  | 'pending'
  | 'verified'
  | 'needs_edit'
  | 'rejected';

export type AgreementStatus =
  | 'awaiting_reviews'
  | 'awaiting_second'
  | 'agreed_verified'
  | 'agreed_rejected'
  | 'disagreement';

export interface UserProfile {
  id: number;
  email: string;
  displayName: string;
  photoUrl: string;
  role: UserRole;
  doctorVerified: boolean;
  verificationStatus: VerificationStatus;
  medicalSpecialty: string;
  institution: string;
  verificationNotes: string;
  consentAcceptedAt: string | null;
  createdAt: string;
}

export interface DashboardSummary {
  myCounts: Record<string, number>;
  verifiedCorpusTotal: number;
  reviewQueueAvailable: number;
  coveredWilayasCount: number;
  totalWilayas: number;
  underrepresentedRegions: { region: string; count: number }[];
}

export interface SymptomRecord {
  id: number;
  slug: string;
  medicalTerm: string;
  msa: string;
  bodyPart: string;
  medicalDomain: string;
  standardCode: string;
  isPrompt: boolean;
  expressionCount: number;
}

export interface WilayaUsageEntry {
  wilayaCode: string;
  wilayaName: string;
  region: string;
  count: number;
}

export interface ContributionRecord {
  id: number;
  contributorId: number;
  symptomId: number | null;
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
  region: AlgeriaRegion | string;
  speakerAgeRange: string;
  speakerGender: string;
  audioDataUrl: string;
  languageVariety: string;
  usageContext: string;
  informationSource: string;
  consentBasis: string;
  noPiiConfirmed: boolean;
  standardCode: string;
  qualityFlags: string;
  isFlagged: boolean;
  status: ContributionStatus;
  isDemo: boolean;
  lastReviewerComment: string;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  sightingCount?: number;
}

export interface DuplicateMatch {
  id: number;
  darijaExpression: string;
  darijaNormalized: string;
  msa: string;
  standardSymptom: string;
  wilayaCode: string;
  wilayaName: string;
  region: string;
  similarity: number;
  wilayasUsing: WilayaUsageEntry[];
}

export interface ReviewItemSummary {
  id: number;
  decision: 'verified' | 'rejected' | 'needs_edit';
  standardCode: string;
  correctedMsa: string;
  standardizedMapping: string;
  clinicalNotes: string;
  createdAt: string;
  isMe: boolean;
}

export interface ReviewQueueItem {
  id: number;
  medicalDomain: string;
  standardSymptom: string;
  msa: string;
  darijaExpression: string;
  darijaNormalized: string;
  transliteration: string;
  exampleSentence: string;
  bodyPart: string;
  severity: string;
  duration: string;
  usageType: string;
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
  standardCode: string;
  qualityFlags: string;
  isFlagged: boolean;
  status: ContributionStatus;
  isDemo: boolean;
  isOwnContribution: boolean;
  alreadyReviewedByMe: boolean;
  reviewCount: number;
  agreementStatus: AgreementStatus;
  reviews: ReviewItemSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface ResearchRecord {
  id: number;
  symptomId: number | null;
  medicalDomain: string;
  standardSymptom: string;
  msa: string;
  darijaExpression: string;
  darijaNormalized: string;
  transliteration: string;
  exampleSentence: string;
  bodyPart: string;
  severity: string;
  duration: string;
  wilayaCode: string;
  wilayaName: string;
  commune: string;
  region: string;
  languageVariety: string;
  usageContext: string;
  standardCode: string;
  audioDataUrl: string;
  isDemo: boolean;
  reviewedAt: string | null;
  createdAt: string;
  wilayasUsing: WilayaUsageEntry[];
}

export interface WilayaStat {
  wilayaCode: string;
  wilayaName: string;
  region: string;
  count: number;
}

export interface AdminUserRow {
  id: number;
  email: string;
  displayName: string;
  role: UserRole;
  doctorVerified: boolean;
  verificationStatus: VerificationStatus;
  medicalSpecialty: string;
  institution: string;
  licenseReference: string;
  verificationNotes: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: number;
  actorId: number;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: number | null;
  metadataJson: string;
  createdAt: string;
}

export type AppView =
  | 'dashboard'
  | 'studio'
  | 'my-contributions'
  | 'review-center'
  | 'research-explorer'
  | 'admin'
  | 'profile';
