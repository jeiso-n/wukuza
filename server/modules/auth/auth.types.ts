export interface AuthSessionContext {
  sessionId: string;
  userId: string;
  roles: string[];
  permissions: string[];
  csrfTokenHash: string;
  expiresAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthSessionContext;
    }
  }
}

export interface PublicAccount {
  id: string;
  email: string;
  displayName: string;
  accountStatus: string;
  emailVerified: boolean;
  roles: string[];
  permissions: string[];
  createdAt: string;
  lastLoginAt: string | null;
}

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string;
  roleType: string;
  accountStatus: string;
  emailVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  id: string;
  userId: string;
  displayName: string;
  headline: string;
  bio: string | null;
  experienceLevel: string;
  location: string | null;
  avatarUrl: string | null;
  lookingFor: string | null;
  portfolioHighlight: string | null;
  countryCode: string | null;
  preferredLanguage: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  csrfTokenHash: string;
  createdAt: Date;
  lastSeenAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
  ipAddress: string | null;
  userAgent: string | null;
}

export interface OnboardingRecord {
  userId: string;
  countryCode: string;
  primaryPlatform: string | null;
  completed: boolean;
  hasUsedPlatform: boolean;
  hasExistingAccount: boolean;
  hasExistingAudience: boolean;
  platformInterestNote: string | null;
  skills: string | null;
  passions: string | null;
  askedForHelpWith: string | null;
  canTeach: string | null;
  mainObjective: string | null;
  linkedinGoals: string[];
  contentPreference: string;
  equipment: Record<string, boolean>;
  selectedNiche: { title: string; angle: string; audience: string } | null;
  selectedField: string | null;
  selectedSubfield: string | null;
  participationPathway: string | null;
  addedPlatforms: string[];
  updatedAt: Date;
}

export interface AuditEventInput {
  userId: string | null;
  eventType: string;
  outcome: 'success' | 'failure';
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, unknown>;
}
