export type UserRole = 'student' | 'doctor' | 'admin';
export type VerificationStatus = 'none' | 'pending' | 'verified' | 'rejected';
export type ContributionStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'needs_revision'
  | 'rejected';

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
  createdAt: string;
}

export interface DashboardSummary {
  myCounts: Record<string, number>;
  approvedCorpusTotal: number;
  reviewQueueAvailable: number;
  coveredWilayasCount: number;
}

export interface ContributionRecord {
  id: number;
  contributorId: number;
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
  status: ContributionStatus;
  isDemo: boolean;
  lastReviewerComment: string;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewQueueItem {
  id: number;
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
  status: ContributionStatus;
  isDemo: boolean;
  isOwnContribution: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchRecord {
  id: number;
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
  isDemo: boolean;
  reviewedAt: string | null;
  createdAt: string;
}

export interface WilayaStat {
  wilayaCode: string;
  wilayaName: string;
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
