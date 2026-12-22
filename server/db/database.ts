import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';
import type {
  ActiveRolePerspective,
  CampaignResultEntry,
  CollaborationProject,
  CollaboratorProfile,
  CompensationType,
  CountryPlatformMonetization,
  CountryRecord,
  GrowthIndexWeights,
  ManualOutcomeLog,
  OnboardingProfile,
  Opportunity,
  OpportunityApplication,
  SocialPlatform,
  SuccessStory,
  UserFieldId,
} from '../../src/types/kuzavane';
import { DEFAULT_GROWTH_WEIGHTS } from '../../src/lib/kuzavaneEngine';
import { seedDatabaseIfNeeded } from './seed';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type DatabaseEngineId = 'huawei-opengauss' | 'embedded-sqlite-opengauss-mirror';

export interface DbUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  roleType: string;
  displayName: string;
  accountStatus: string;
  createdAt: string;
}

export interface DbSessionRecord {
  id: string;
  userId: string;
  tokenSha256: string;
  expiresAt: string;
  revokedAt: string | null;
}

export interface DbObsObjectRecord {
  id: string;
  userId: string | null;
  bucketName: string;
  objectKey: string;
  artifactType: 'progress_certificate' | 'assignment_portfolio' | 'campaign_report';
  title: string;
  contentType: string;
  byteSize: number;
  sha256Checksum: string;
  storageBackend: 'huawei_obs' | 'local_obs_mirror';
  createdAt: string;
}

export interface UserPersistedState {
  onboarding: OnboardingProfile;
  activePlatform: SocialPlatform;
  activePerspective: ActiveRolePerspective;
  completedLessonIds: string[];
  completedChecklistIds: string[];
  completedActivityIds: string[];
  assignmentResponses: Record<string, string>;
  connectedProfileIds: string[];
  growthWeights: GrowthIndexWeights;
  simulateInsufficientData: boolean;
  updatedAt: string;
}

export interface DatabaseStatusReport {
  connected: boolean;
  engine: DatabaseEngineId;
  openGaussConfigured: boolean;
  targetEngine: string;
  schemaVersion: string;
  counts: {
    countries: number;
    platforms: number;
    monetizationRules: number;
    stories: number;
    users: number;
    profiles: number;
    opportunities: number;
    collaborations: number;
    manualOutcomes: number;
    obsArtifacts: number;
  };
}

export interface ConstraintSelfTestResult {
  passed: boolean;
  engine: DatabaseEngineId;
  checks: {
    growthWeightsSumEnforced: boolean;
    compensationEnumEnforced: boolean;
    foreignKeyEnforced: boolean;
  };
  details: string;
}

export const COMP_TO_DB: Record<CompensationType, string> = {
  'Paid collaboration': 'paid_collaboration',
  'Revenue sharing': 'revenue_sharing',
  'Skill exchange': 'skill_exchange',
  'Learning partnership': 'learning_partnership',
};

export const DB_TO_COMP: Record<string, CompensationType> = {
  paid_collaboration: 'Paid collaboration',
  revenue_sharing: 'Revenue sharing',
  skill_exchange: 'Skill exchange',
  learning_partnership: 'Learning partnership',
};

export function validateGrowthWeights(weights: GrowthIndexWeights): boolean {
  const vals = [
    weights.businessOutcomes,
    weights.meaningfulEngagement,
    weights.collaborationReliability,
    weights.consistentAudienceGrowth,
  ];
  if (vals.some((v) => !Number.isInteger(v) || v < 0 || v > 100)) return false;
  return vals[0] + vals[1] + vals[2] + vals[3] === 100;
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw !== 'string') return raw as T;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeRow(row: unknown): Record<string, unknown> {
  return { ...(row as Record<string, unknown>) };
}

function createDefaultOnboarding(displayName = ''): OnboardingProfile {
  return {
    completed: false,
    displayName,
    countryCode: 'UG',
    primaryPlatform: 'YouTube',
    addedPlatforms: ['YouTube'],
    hasUsedPlatform: false,
    hasExistingAccount: false,
    hasExistingAudience: false,
    platformInterestNote: '',
    selectedField: 'technology',
    selectedSubfield: 'Software Development & Apps',
    skills: '',
    passions: '',
    askedForHelpWith: '',
    canTeach: '',
    mainObjective: 'Explore opportunities before deciding',
    linkedinGoals: [],
    participationPathway: 'create',
    contentPreference: 'unsure',
    equipment: {
      smartphone: true,
      camera: false,
      microphone: false,
      lighting: false,
      canEditVideos: false,
      canDesignGraphics: false,
      computer: false,
      uploadInternet: true,
    },
    selectedNiche: null,
  };
}

export interface WukuzaRepository {
  readonly engine: DatabaseEngineId;
  readonly isInMemory: boolean;
  init(): Promise<void>;
  close(): Promise<void>;
  getStatus(): Promise<DatabaseStatusReport>;
  listCountries(): Promise<CountryRecord[]>;
  listPlatforms(): Promise<{
    id: SocialPlatform;
    name: string;
    tagline: string;
    officialPolicyUrl: string;
    oauthStatus: string;
  }[]>;
  getMonetization(countryCode: string, platform?: SocialPlatform): Promise<CountryPlatformMonetization[]>;
  listStories(filters?: {
    country?: string;
    platform?: string;
    field?: string;
  }): Promise<SuccessStory[]>;
  listProfiles(): Promise<CollaboratorProfile[]>;
  createUser(params: {
    id: string;
    email: string;
    passwordHash: string;
    roleType: string;
    displayName: string;
    headline?: string;
    location?: string;
  }): Promise<DbUserRecord>;
  findUserByEmail(email: string): Promise<DbUserRecord | null>;
  findUserById(id: string): Promise<DbUserRecord | null>;
  createSession(params: {
    id: string;
    userId: string;
    tokenSha256: string;
    userAgent?: string;
    expiresAt: string;
  }): Promise<void>;
  findActiveSession(tokenSha256: string): Promise<DbSessionRecord | null>;
  revokeSession(tokenSha256: string): Promise<void>;
  getUserFullState(userId: string): Promise<UserPersistedState>;
  saveUserFullState(
    userId: string,
    patch: Partial<{
      onboarding: OnboardingProfile;
      activePlatform: SocialPlatform;
      activePerspective: ActiveRolePerspective;
      completedLessonIds: string[];
      completedChecklistIds: string[];
      completedActivityIds: string[];
      assignmentResponses: Record<string, string>;
      connectedProfileIds: string[];
      growthWeights: GrowthIndexWeights;
      simulateInsufficientData: boolean;
    }>
  ): Promise<UserPersistedState>;
  listOpportunities(): Promise<Opportunity[]>;
  createOpportunity(opp: Opportunity, ownerUserId?: string): Promise<Opportunity>;
  applyToOpportunity(
    opportunityId: string,
    application: OpportunityApplication,
    creatorUserId?: string
  ): Promise<Opportunity | null>;
  listCollaborations(): Promise<CollaborationProject[]>;
  toggleCollaborationDeliverable(
    collaborationId: string,
    deliverableId: string
  ): Promise<CollaborationProject | null>;
  advanceCollaborationWorkflow(
    collaborationId: string,
    stepNumber: number
  ): Promise<CollaborationProject | null>;
  addCollaborationResult(
    collaborationId: string,
    result: CampaignResultEntry
  ): Promise<CollaborationProject | null>;
  listManualOutcomes(userId?: string): Promise<ManualOutcomeLog[]>;
  addManualOutcome(userId: string, log: ManualOutcomeLog): Promise<ManualOutcomeLog>;
  insertObsObject(record: DbObsObjectRecord): Promise<DbObsObjectRecord>;
  listObsObjects(userId?: string): Promise<DbObsObjectRecord[]>;
  getObsObjectById(id: string): Promise<DbObsObjectRecord | null>;
  recordTelemetry(params: {
    serviceComponent: string;
    eventType: string;
    provider?: string;
    latencyMs?: number;
    statusCode?: number;
    metadata?: Record<string, unknown>;
  }): Promise<void>;
  runConstraintSelfTest(): Promise<ConstraintSelfTestResult>;
  // Internal seeding helper (used by seed.ts)
  executeSeedSql(sql: string, params?: unknown[]): Promise<void>;
  getTableCount(tableName: string): Promise<number>;
}

const SQLITE_MIRROR_DDL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS countries (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  region TEXT NOT NULL,
  has_verified_data INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS social_platforms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  tagline TEXT NOT NULL,
  official_policy_url TEXT NOT NULL,
  oauth_status TEXT NOT NULL DEFAULT 'planned' CHECK (oauth_status IN ('available', 'planned', 'manual_only')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS country_platform_monetization (
  id TEXT PRIMARY KEY,
  country_code TEXT NOT NULL REFERENCES countries(code) ON DELETE CASCADE,
  platform_id TEXT NOT NULL REFERENCES social_platforms(id) ON DELETE CASCADE,
  direct_availability TEXT NOT NULL CHECK (direct_availability IN (
    'Officially available',
    'Limited features',
    'Not directly available',
    'Indirect business model',
    'Needs verification'
  )),
  direct_summary TEXT NOT NULL,
  supported_features_json TEXT NOT NULL DEFAULT '[]',
  eligibility_rules_json TEXT NOT NULL DEFAULT '[]',
  ad_revenue_explanation TEXT NOT NULL,
  indirect_methods_json TEXT NOT NULL DEFAULT '[]',
  official_sources_json TEXT NOT NULL DEFAULT '[]',
  verification_status TEXT NOT NULL DEFAULT 'Needs verification' CHECK (verification_status IN ('Verified', 'Needs verification')),
  last_verified_date TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (country_code, platform_id)
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role_type TEXT NOT NULL CHECK (role_type IN ('product_owner', 'content_creator', 'dual_role')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'pending', 'suspended')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  headline TEXT NOT NULL,
  bio TEXT,
  experience_level TEXT NOT NULL CHECK (experience_level IN ('Beginner', 'Developing', 'Intermediate', 'Advanced')),
  location TEXT,
  avatar_url TEXT,
  looking_for TEXT,
  portfolio_highlight TEXT,
  current_level INTEGER NOT NULL DEFAULT 1 CHECK (current_level BETWEEN 1 AND 5),
  payload_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_onboarding_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  country_code TEXT NOT NULL DEFAULT 'UG' REFERENCES countries(code),
  primary_platform_id TEXT NOT NULL DEFAULT 'YouTube' REFERENCES social_platforms(id),
  active_platform_id TEXT NOT NULL DEFAULT 'YouTube',
  added_platforms_json TEXT NOT NULL DEFAULT '["YouTube"]',
  selected_field TEXT NOT NULL DEFAULT 'technology',
  selected_subfield TEXT,
  participation_pathway TEXT NOT NULL DEFAULT 'create' CHECK (participation_pathway IN ('create', 'commission', 'coordinate')),
  onboarding_completed INTEGER NOT NULL DEFAULT 0,
  display_name TEXT NOT NULL DEFAULT '',
  has_used_platform INTEGER NOT NULL DEFAULT 0,
  has_existing_account INTEGER NOT NULL DEFAULT 0,
  has_existing_audience INTEGER NOT NULL DEFAULT 0,
  platform_interest_note TEXT,
  skills_summary TEXT,
  passions_summary TEXT,
  asked_for_help_with TEXT,
  can_teach_summary TEXT,
  main_objective TEXT NOT NULL DEFAULT 'Explore opportunities before deciding',
  linkedin_goals_json TEXT NOT NULL DEFAULT '[]',
  content_preference TEXT NOT NULL DEFAULT 'unsure' CHECK (content_preference IN ('face', 'faceless', 'both', 'unsure')),
  equipment_json TEXT NOT NULL DEFAULT '{}',
  selected_niche_title TEXT,
  selected_niche_angle TEXT,
  selected_niche_audience TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_sha256 TEXT NOT NULL UNIQUE,
  user_agent TEXT,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_learning_states (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  active_perspective TEXT NOT NULL DEFAULT 'creator' CHECK (active_perspective IN ('owner', 'creator')),
  completed_lessons_json TEXT NOT NULL DEFAULT '[]',
  completed_checklists_json TEXT NOT NULL DEFAULT '[]',
  completed_activities_json TEXT NOT NULL DEFAULT '[]',
  assignment_responses_json TEXT NOT NULL DEFAULT '{}',
  connected_profile_ids_json TEXT NOT NULL DEFAULT '[]',
  simulate_insufficient_data INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_growth_weights (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  weight_business_outcomes INTEGER NOT NULL DEFAULT 35 CHECK (weight_business_outcomes BETWEEN 0 AND 100),
  weight_engagement INTEGER NOT NULL DEFAULT 25 CHECK (weight_engagement BETWEEN 0 AND 100),
  weight_reliability INTEGER NOT NULL DEFAULT 20 CHECK (weight_reliability BETWEEN 0 AND 100),
  weight_audience_growth INTEGER NOT NULL DEFAULT 20 CHECK (weight_audience_growth BETWEEN 0 AND 100),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_user_growth_weights_sum CHECK (
    weight_business_outcomes + weight_engagement + weight_reliability + weight_audience_growth = 100
  )
);

CREATE TABLE IF NOT EXISTS learning_paths (
  id TEXT PRIMARY KEY,
  platform_id TEXT NOT NULL UNIQUE REFERENCES social_platforms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  overview_json TEXT NOT NULL DEFAULT '{}',
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS learning_levels (
  id TEXT PRIMARY KEY,
  learning_path_id TEXT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
  level_number INTEGER NOT NULL CHECK (level_number >= 1),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  focus_summary TEXT NOT NULL,
  UNIQUE (learning_path_id, level_number)
);

CREATE TABLE IF NOT EXISTS practical_assignments (
  id TEXT PRIMARY KEY,
  learning_level_id TEXT NOT NULL UNIQUE REFERENCES learning_levels(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  prompt TEXT NOT NULL,
  example_placeholder TEXT
);

CREATE TABLE IF NOT EXISTS user_assignment_submissions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assignment_id TEXT NOT NULL REFERENCES practical_assignments(id) ON DELETE CASCADE,
  response_text TEXT NOT NULL,
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, assignment_id)
);

CREATE TABLE IF NOT EXISTS success_stories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country_code TEXT NOT NULL REFERENCES countries(code),
  scope TEXT NOT NULL CHECK (scope IN ('Local', 'Regional', 'International')),
  platform_id TEXT NOT NULL REFERENCES social_platforms(id),
  field_id TEXT NOT NULL,
  niche TEXT NOT NULL,
  public_url TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('Verified Public Example', 'Illustrative Sample')),
  source_label TEXT NOT NULL,
  last_verified_date TEXT NOT NULL,
  payload_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS manual_business_outcome_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform_id TEXT NOT NULL REFERENCES social_platforms(id),
  log_date TEXT NOT NULL,
  note TEXT NOT NULL,
  link_clicks INTEGER NOT NULL DEFAULT 0 CHECK (link_clicks >= 0),
  inquiries INTEGER NOT NULL DEFAULT 0 CHECK (inquiries >= 0),
  leads INTEGER NOT NULL DEFAULT 0 CHECK (leads >= 0),
  sales INTEGER NOT NULL DEFAULT 0 CHECK (sales >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS opportunities (
  id TEXT PRIMARY KEY,
  owner_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  compensation_type TEXT NOT NULL CHECK (compensation_type IN ('paid_collaboration', 'revenue_sharing', 'skill_exchange', 'learning_partnership')),
  compensation_details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  creator_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  applicant_name TEXT NOT NULL,
  applicant_role TEXT NOT NULL,
  proposed_format TEXT NOT NULL,
  pitch_note TEXT NOT NULL,
  submitted_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS collaborations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  product_name TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS obs_media_objects (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  bucket_name TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  artifact_type TEXT NOT NULL CHECK (artifact_type IN ('progress_certificate', 'assignment_portfolio', 'campaign_report')),
  title TEXT NOT NULL,
  content_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK (byte_size >= 0),
  sha256_checksum TEXT NOT NULL,
  storage_backend TEXT NOT NULL CHECK (storage_backend IN ('huawei_obs', 'local_obs_mirror')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS huawei_telemetry_events (
  id TEXT PRIMARY KEY,
  service_component TEXT NOT NULL,
  event_type TEXT NOT NULL,
  provider TEXT,
  latency_ms INTEGER NOT NULL DEFAULT 0 CHECK (latency_ms >= 0),
  status_code INTEGER NOT NULL DEFAULT 200,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`;

class SqliteOpenGaussMirrorAdapter implements WukuzaRepository {
  readonly engine: DatabaseEngineId = 'embedded-sqlite-opengauss-mirror';
  readonly isInMemory: boolean;
  private db: DatabaseSync;
  private initialized = false;

  constructor(private readonly dbPath: string) {
    this.isInMemory = dbPath === ':memory:';
    if (!this.isInMemory) {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    this.db.exec('PRAGMA foreign_keys = ON;');
    if (!this.isInMemory) {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.db.exec(SQLITE_MIRROR_DDL);
    this.initialized = true;
    await seedDatabaseIfNeeded(this);
  }

  async close(): Promise<void> {
    this.db.close();
  }

  async executeSeedSql(sql: string, params: unknown[] = []): Promise<void> {
    this.db.prepare(sql).run(...(params as (string | number | bigint | Uint8Array | null)[]));
  }

  async getTableCount(tableName: string): Promise<number> {
    const allowed = new Set([
      'countries',
      'social_platforms',
      'country_platform_monetization',
      'success_stories',
      'users',
      'profiles',
      'opportunities',
      'collaborations',
      'manual_business_outcome_logs',
      'obs_media_objects',
    ]);
    if (!allowed.has(tableName)) throw new Error(`Disallowed table: ${tableName}`);
    const row = this.db.prepare(`SELECT COUNT(*) AS cnt FROM ${tableName}`).get();
    return Number((row as { cnt: number } | undefined)?.cnt ?? 0);
  }

  async getStatus(): Promise<DatabaseStatusReport> {
    const [
      countries,
      platforms,
      monetizationRules,
      stories,
      users,
      profiles,
      opportunities,
      collaborations,
      manualOutcomes,
      obsArtifacts,
    ] = await Promise.all([
      this.getTableCount('countries'),
      this.getTableCount('social_platforms'),
      this.getTableCount('country_platform_monetization'),
      this.getTableCount('success_stories'),
      this.getTableCount('users'),
      this.getTableCount('profiles'),
      this.getTableCount('opportunities'),
      this.getTableCount('collaborations'),
      this.getTableCount('manual_business_outcome_logs'),
      this.getTableCount('obs_media_objects'),
    ]);
    return {
      connected: true,
      engine: this.engine,
      openGaussConfigured: false,
      targetEngine: 'Huawei openGauss (DBCOMPATIBILITY = PG)',
      schemaVersion: '003_wukuza_full_backend',
      counts: {
        countries,
        platforms,
        monetizationRules,
        stories,
        users,
        profiles,
        opportunities,
        collaborations,
        manualOutcomes,
        obsArtifacts,
      },
    };
  }

  async listCountries(): Promise<CountryRecord[]> {
    const rows = this.db
      .prepare('SELECT code, name, region, has_verified_data FROM countries ORDER BY has_verified_data DESC, name ASC')
      .all();
    return rows.map((r) => {
      const row = normalizeRow(r);
      return {
        code: String(row.code),
        name: String(row.name),
        region: String(row.region),
        hasVerifiedData: Boolean(row.has_verified_data),
      };
    });
  }

  async listPlatforms() {
    const rows = this.db
      .prepare('SELECT id, name, tagline, official_policy_url, oauth_status FROM social_platforms ORDER BY rowid ASC')
      .all();
    return rows.map((r) => {
      const row = normalizeRow(r);
      return {
        id: String(row.id) as SocialPlatform,
        name: String(row.name),
        tagline: String(row.tagline),
        officialPolicyUrl: String(row.official_policy_url),
        oauthStatus: String(row.oauth_status),
      };
    });
  }

  async getMonetization(
    countryCode: string,
    platform?: SocialPlatform
  ): Promise<CountryPlatformMonetization[]> {
    const cc = countryCode.toUpperCase();
    const sql = platform
      ? `SELECT m.*, c.name AS country_name FROM country_platform_monetization m
         JOIN countries c ON c.code = m.country_code
         WHERE m.country_code = ? AND m.platform_id = ?`
      : `SELECT m.*, c.name AS country_name FROM country_platform_monetization m
         JOIN countries c ON c.code = m.country_code
         WHERE m.country_code = ?`;
    const rows = platform
      ? this.db.prepare(sql).all(cc, platform)
      : this.db.prepare(sql).all(cc);

    return rows.map((r) => {
      const row = normalizeRow(r);
      return {
        countryCode: String(row.country_code),
        countryName: String(row.country_name),
        platform: String(row.platform_id) as SocialPlatform,
        directAvailability: String(row.direct_availability) as CountryPlatformMonetization['directAvailability'],
        directSummary: String(row.direct_summary),
        supportedFeatures: safeJsonParse<string[]>(row.supported_features_json, []),
        eligibilityRequirements: safeJsonParse<string[]>(row.eligibility_rules_json, []),
        adRevenueExplanation: String(row.ad_revenue_explanation),
        indirectMethods: safeJsonParse<string[]>(row.indirect_methods_json, []),
        officialSources: safeJsonParse<{ label: string; url: string }[]>(row.official_sources_json, []),
        lastVerifiedDate: String(row.last_verified_date ?? ''),
        verificationStatus: String(row.verification_status) as CountryPlatformMonetization['verificationStatus'],
      };
    });
  }

  async listStories(filters?: { country?: string; platform?: string; field?: string }): Promise<SuccessStory[]> {
    const where: string[] = [];
    const params: string[] = [];
    if (filters?.country) {
      where.push('country_code = ?');
      params.push(filters.country.toUpperCase());
    }
    if (filters?.platform) {
      where.push('platform_id = ?');
      params.push(filters.platform);
    }
    if (filters?.field) {
      where.push('field_id = ?');
      params.push(filters.field);
    }
    const sql = `SELECT payload_json FROM success_stories ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY rowid ASC`;
    const rows = this.db.prepare(sql).all(...params);
    return rows.map((r) => safeJsonParse<SuccessStory>(normalizeRow(r).payload_json, {} as SuccessStory));
  }

  async listProfiles(): Promise<CollaboratorProfile[]> {
    const rows = this.db.prepare('SELECT payload_json FROM profiles ORDER BY rowid ASC').all();
    return rows
      .map((r) => safeJsonParse<CollaboratorProfile>(normalizeRow(r).payload_json, {} as CollaboratorProfile))
      .filter((p) => Boolean(p.id));
  }

  async createUser(params: {
    id: string;
    email: string;
    passwordHash: string;
    roleType: string;
    displayName: string;
    headline?: string;
    location?: string;
  }): Promise<DbUserRecord> {
    const normalizedEmail = params.email.trim().toLowerCase();
    const now = new Date().toISOString();
    this.db.exec('BEGIN;');
    try {
      this.db
        .prepare(
          `INSERT INTO users (id, email, password_hash, role_type, account_status, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'active', ?, ?)`
        )
        .run(params.id, normalizedEmail, params.passwordHash, params.roleType, now, now);

      const profilePayload: CollaboratorProfile = {
        id: `prof-${params.id}`,
        name: params.displayName,
        headline: params.headline || 'WUKUZA Learner & Digital Builder',
        roleType: params.roleType as CollaboratorProfile['roleType'],
        roleLabel: params.roleType === 'product_owner' ? 'Product Owner' : 'Learner & Creator',
        experienceLevel: 'Beginner',
        location: params.location || 'Uganda',
        fields: ['technology'],
        initials:
          params.displayName
            .split(' ')
            .filter(Boolean)
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase() || 'WZ',
        skills: [],
        productsOrServices: [],
        platforms: ['YouTube'],
        collaborationInterests: ['Learning partnership'],
        lookingFor: 'Learning practical platform strategy and growth.',
        bio: 'Building digital visibility with direction on WUKUZA.',
        portfolioHighlight: 'New WUKUZA learner',
        metrics: {
          completedCollabs: 0,
          reliabilityRate: 100,
          avgEngagementRate: '0%',
          verifiedOutcomes: '0 logged outcomes',
        },
        connected: false,
      };

      this.db
        .prepare(
          `INSERT INTO profiles (id, user_id, display_name, headline, experience_level, location, payload_json, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'Beginner', ?, ?, ?, ?)`
        )
        .run(
          profilePayload.id,
          params.id,
          params.displayName,
          profilePayload.headline,
          profilePayload.location,
          JSON.stringify(profilePayload),
          now,
          now
        );

      const def = createDefaultOnboarding(params.displayName);
      this.db
        .prepare(
          `INSERT INTO user_onboarding_profiles (
            user_id, country_code, primary_platform_id, active_platform_id, added_platforms_json,
            selected_field, selected_subfield, participation_pathway, onboarding_completed,
            display_name, main_objective, content_preference, equipment_json, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          params.id,
          def.countryCode,
          def.primaryPlatform,
          def.primaryPlatform,
          JSON.stringify(def.addedPlatforms),
          def.selectedField,
          def.selectedSubfield ?? null,
          def.participationPathway,
          0,
          params.displayName,
          def.mainObjective,
          def.contentPreference,
          JSON.stringify(def.equipment),
          now
        );

      this.db
        .prepare(
          `INSERT INTO user_learning_states (user_id, active_perspective, updated_at)
           VALUES (?, 'creator', ?)`
        )
        .run(params.id, now);

      this.db
        .prepare(
          `INSERT INTO user_growth_weights (user_id, weight_business_outcomes, weight_engagement, weight_reliability, weight_audience_growth, updated_at)
           VALUES (?, 35, 25, 20, 20, ?)`
        )
        .run(params.id, now);

      this.db.exec('COMMIT;');
    } catch (err) {
      this.db.exec('ROLLBACK;');
      throw err;
    }

    return {
      id: params.id,
      email: normalizedEmail,
      passwordHash: params.passwordHash,
      roleType: params.roleType,
      displayName: params.displayName,
      accountStatus: 'active',
      createdAt: now,
    };
  }

  async findUserByEmail(email: string): Promise<DbUserRecord | null> {
    const raw = this.db
      .prepare(
        `SELECT u.id, u.email, u.password_hash, u.role_type, u.account_status, u.created_at,
                COALESCE(p.display_name, u.email) AS display_name
         FROM users u
         LEFT JOIN profiles p ON p.user_id = u.id
         WHERE LOWER(u.email) = LOWER(?)`
      )
      .get(email.trim());
    if (!raw) return null;
    const row = normalizeRow(raw);
    return {
      id: String(row.id),
      email: String(row.email),
      passwordHash: String(row.password_hash),
      roleType: String(row.role_type),
      displayName: String(row.display_name),
      accountStatus: String(row.account_status),
      createdAt: String(row.created_at),
    };
  }

  async findUserById(id: string): Promise<DbUserRecord | null> {
    const raw = this.db
      .prepare(
        `SELECT u.id, u.email, u.password_hash, u.role_type, u.account_status, u.created_at,
                COALESCE(p.display_name, u.email) AS display_name
         FROM users u
         LEFT JOIN profiles p ON p.user_id = u.id
         WHERE u.id = ?`
      )
      .get(id);
    if (!raw) return null;
    const row = normalizeRow(raw);
    return {
      id: String(row.id),
      email: String(row.email),
      passwordHash: String(row.password_hash),
      roleType: String(row.role_type),
      displayName: String(row.display_name),
      accountStatus: String(row.account_status),
      createdAt: String(row.created_at),
    };
  }

  async createSession(params: {
    id: string;
    userId: string;
    tokenSha256: string;
    userAgent?: string;
    expiresAt: string;
  }): Promise<void> {
    this.db
      .prepare(
        `INSERT INTO user_sessions (id, user_id, token_sha256, user_agent, expires_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(params.id, params.userId, params.tokenSha256, params.userAgent ?? null, params.expiresAt);
  }

  async findActiveSession(tokenSha256: string): Promise<DbSessionRecord | null> {
    const raw = this.db
      .prepare(
        `SELECT id, user_id, token_sha256, expires_at, revoked_at
         FROM user_sessions
         WHERE token_sha256 = ? AND revoked_at IS NULL`
      )
      .get(tokenSha256);
    if (!raw) return null;
    const row = normalizeRow(raw);
    const expiresAt = String(row.expires_at);
    if (Date.parse(expiresAt) <= Date.now()) return null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      tokenSha256: String(row.token_sha256),
      expiresAt,
      revokedAt: row.revoked_at ? String(row.revoked_at) : null,
    };
  }

  async revokeSession(tokenSha256: string): Promise<void> {
    this.db
      .prepare(`UPDATE user_sessions SET revoked_at = ? WHERE token_sha256 = ?`)
      .run(new Date().toISOString(), tokenSha256);
  }

  async getUserFullState(userId: string): Promise<UserPersistedState> {
    const obRaw = this.db
      .prepare('SELECT * FROM user_onboarding_profiles WHERE user_id = ?')
      .get(userId);
    const lsRaw = this.db
      .prepare('SELECT * FROM user_learning_states WHERE user_id = ?')
      .get(userId);
    const gwRaw = this.db
      .prepare('SELECT * FROM user_growth_weights WHERE user_id = ?')
      .get(userId);

    const def = createDefaultOnboarding();
    const ob = obRaw ? normalizeRow(obRaw) : {};
    const ls = lsRaw ? normalizeRow(lsRaw) : {};
    const gw = gwRaw ? normalizeRow(gwRaw) : {};

    const onboarding: OnboardingProfile = {
      completed: Boolean(ob.onboarding_completed),
      displayName: String(ob.display_name ?? def.displayName),
      countryCode: String(ob.country_code ?? def.countryCode),
      primaryPlatform: String(ob.primary_platform_id ?? def.primaryPlatform) as SocialPlatform,
      addedPlatforms: safeJsonParse<SocialPlatform[]>(ob.added_platforms_json, def.addedPlatforms),
      hasUsedPlatform: Boolean(ob.has_used_platform),
      hasExistingAccount: Boolean(ob.has_existing_account),
      hasExistingAudience: Boolean(ob.has_existing_audience),
      platformInterestNote: String(ob.platform_interest_note ?? ''),
      selectedField: String(ob.selected_field ?? def.selectedField) as UserFieldId,
      selectedSubfield: ob.selected_subfield ? String(ob.selected_subfield) : def.selectedSubfield,
      skills: String(ob.skills_summary ?? ''),
      passions: String(ob.passions_summary ?? ''),
      askedForHelpWith: String(ob.asked_for_help_with ?? ''),
      canTeach: String(ob.can_teach_summary ?? ''),
      mainObjective: String(ob.main_objective ?? def.mainObjective) as OnboardingProfile['mainObjective'],
      linkedinGoals: safeJsonParse<string[]>(ob.linkedin_goals_json, []),
      participationPathway: String(ob.participation_pathway ?? 'create') as OnboardingProfile['participationPathway'],
      contentPreference: String(ob.content_preference ?? 'unsure') as OnboardingProfile['contentPreference'],
      equipment: {
        ...def.equipment,
        ...safeJsonParse<Partial<OnboardingProfile['equipment']>>(ob.equipment_json, {}),
      },
      selectedNiche: ob.selected_niche_title
        ? {
            title: String(ob.selected_niche_title),
            angle: String(ob.selected_niche_angle ?? ''),
            audience: String(ob.selected_niche_audience ?? ''),
          }
        : null,
    };

    return {
      onboarding,
      activePlatform: String(ob.active_platform_id ?? onboarding.primaryPlatform) as SocialPlatform,
      activePerspective: String(ls.active_perspective ?? 'creator') as ActiveRolePerspective,
      completedLessonIds: safeJsonParse<string[]>(ls.completed_lessons_json, []),
      completedChecklistIds: safeJsonParse<string[]>(ls.completed_checklists_json, []),
      completedActivityIds: safeJsonParse<string[]>(ls.completed_activities_json, []),
      assignmentResponses: safeJsonParse<Record<string, string>>(ls.assignment_responses_json, {}),
      connectedProfileIds: safeJsonParse<string[]>(ls.connected_profile_ids_json, []),
      growthWeights: gwRaw
        ? {
            businessOutcomes: Number(gw.weight_business_outcomes),
            meaningfulEngagement: Number(gw.weight_engagement),
            collaborationReliability: Number(gw.weight_reliability),
            consistentAudienceGrowth: Number(gw.weight_audience_growth),
          }
        : { ...DEFAULT_GROWTH_WEIGHTS },
      simulateInsufficientData: Boolean(ls.simulate_insufficient_data),
      updatedAt: String(ls.updated_at ?? ob.updated_at ?? new Date().toISOString()),
    };
  }

  async saveUserFullState(
    userId: string,
    patch: Partial<{
      onboarding: OnboardingProfile;
      activePlatform: SocialPlatform;
      activePerspective: ActiveRolePerspective;
      completedLessonIds: string[];
      completedChecklistIds: string[];
      completedActivityIds: string[];
      assignmentResponses: Record<string, string>;
      connectedProfileIds: string[];
      growthWeights: GrowthIndexWeights;
      simulateInsufficientData: boolean;
    }>
  ): Promise<UserPersistedState> {
    const current = await this.getUserFullState(userId);
    const nextOnboarding = patch.onboarding ?? current.onboarding;
    const nextActivePlatform = patch.activePlatform ?? current.activePlatform;
    const nextWeights = patch.growthWeights ?? current.growthWeights;
    const now = new Date().toISOString();

    this.db.exec('BEGIN;');
    try {
      this.db
        .prepare(
          `INSERT INTO user_onboarding_profiles (
            user_id, country_code, primary_platform_id, active_platform_id, added_platforms_json,
            selected_field, selected_subfield, participation_pathway, onboarding_completed,
            display_name, has_used_platform, has_existing_account, has_existing_audience,
            platform_interest_note, skills_summary, passions_summary, asked_for_help_with,
            can_teach_summary, main_objective, linkedin_goals_json, content_preference,
            equipment_json, selected_niche_title, selected_niche_angle, selected_niche_audience, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET
            country_code = excluded.country_code,
            primary_platform_id = excluded.primary_platform_id,
            active_platform_id = excluded.active_platform_id,
            added_platforms_json = excluded.added_platforms_json,
            selected_field = excluded.selected_field,
            selected_subfield = excluded.selected_subfield,
            participation_pathway = excluded.participation_pathway,
            onboarding_completed = excluded.onboarding_completed,
            display_name = excluded.display_name,
            has_used_platform = excluded.has_used_platform,
            has_existing_account = excluded.has_existing_account,
            has_existing_audience = excluded.has_existing_audience,
            platform_interest_note = excluded.platform_interest_note,
            skills_summary = excluded.skills_summary,
            passions_summary = excluded.passions_summary,
            asked_for_help_with = excluded.asked_for_help_with,
            can_teach_summary = excluded.can_teach_summary,
            main_objective = excluded.main_objective,
            linkedin_goals_json = excluded.linkedin_goals_json,
            content_preference = excluded.content_preference,
            equipment_json = excluded.equipment_json,
            selected_niche_title = excluded.selected_niche_title,
            selected_niche_angle = excluded.selected_niche_angle,
            selected_niche_audience = excluded.selected_niche_audience,
            updated_at = excluded.updated_at`
        )
        .run(
          userId,
          nextOnboarding.countryCode || 'UG',
          nextOnboarding.primaryPlatform || 'YouTube',
          nextActivePlatform || 'YouTube',
          JSON.stringify(nextOnboarding.addedPlatforms ?? ['YouTube']),
          nextOnboarding.selectedField || 'technology',
          nextOnboarding.selectedSubfield ?? null,
          nextOnboarding.participationPathway || 'create',
          nextOnboarding.completed ? 1 : 0,
          nextOnboarding.displayName ?? '',
          nextOnboarding.hasUsedPlatform ? 1 : 0,
          nextOnboarding.hasExistingAccount ? 1 : 0,
          nextOnboarding.hasExistingAudience ? 1 : 0,
          nextOnboarding.platformInterestNote ?? '',
          nextOnboarding.skills ?? '',
          nextOnboarding.passions ?? '',
          nextOnboarding.askedForHelpWith ?? '',
          nextOnboarding.canTeach ?? '',
          nextOnboarding.mainObjective || 'Explore opportunities before deciding',
          JSON.stringify(nextOnboarding.linkedinGoals ?? []),
          nextOnboarding.contentPreference || 'unsure',
          JSON.stringify(nextOnboarding.equipment ?? {}),
          nextOnboarding.selectedNiche?.title ?? null,
          nextOnboarding.selectedNiche?.angle ?? null,
          nextOnboarding.selectedNiche?.audience ?? null,
          now
        );

      this.db
        .prepare(
          `INSERT INTO user_learning_states (
            user_id, active_perspective, completed_lessons_json, completed_checklists_json,
            completed_activities_json, assignment_responses_json, connected_profile_ids_json,
            simulate_insufficient_data, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET
            active_perspective = excluded.active_perspective,
            completed_lessons_json = excluded.completed_lessons_json,
            completed_checklists_json = excluded.completed_checklists_json,
            completed_activities_json = excluded.completed_activities_json,
            assignment_responses_json = excluded.assignment_responses_json,
            connected_profile_ids_json = excluded.connected_profile_ids_json,
            simulate_insufficient_data = excluded.simulate_insufficient_data,
            updated_at = excluded.updated_at`
        )
        .run(
          userId,
          patch.activePerspective ?? current.activePerspective,
          JSON.stringify(patch.completedLessonIds ?? current.completedLessonIds),
          JSON.stringify(patch.completedChecklistIds ?? current.completedChecklistIds),
          JSON.stringify(patch.completedActivityIds ?? current.completedActivityIds),
          JSON.stringify(patch.assignmentResponses ?? current.assignmentResponses),
          JSON.stringify(patch.connectedProfileIds ?? current.connectedProfileIds),
          (patch.simulateInsufficientData ?? current.simulateInsufficientData) ? 1 : 0,
          now
        );

      this.db
        .prepare(
          `INSERT INTO user_growth_weights (
            user_id, weight_business_outcomes, weight_engagement, weight_reliability, weight_audience_growth, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET
            weight_business_outcomes = excluded.weight_business_outcomes,
            weight_engagement = excluded.weight_engagement,
            weight_reliability = excluded.weight_reliability,
            weight_audience_growth = excluded.weight_audience_growth,
            updated_at = excluded.updated_at`
        )
        .run(
          userId,
          nextWeights.businessOutcomes,
          nextWeights.meaningfulEngagement,
          nextWeights.collaborationReliability,
          nextWeights.consistentAudienceGrowth,
          now
        );

      this.db.exec('COMMIT;');
    } catch (err) {
      this.db.exec('ROLLBACK;');
      throw err;
    }

    return this.getUserFullState(userId);
  }

  async listOpportunities(): Promise<Opportunity[]> {
    const rows = this.db
      .prepare('SELECT payload_json, status FROM opportunities ORDER BY created_at DESC')
      .all();
    const appRows = this.db
      .prepare('SELECT * FROM applications ORDER BY created_at DESC')
      .all()
      .map(normalizeRow);

    return rows.map((r) => {
      const row = normalizeRow(r);
      const opp = safeJsonParse<Opportunity>(row.payload_json, {} as Opportunity);
      const apps = appRows
        .filter((a) => String(a.opportunity_id) === opp.id)
        .map((a) => ({
          id: String(a.id),
          applicantName: String(a.applicant_name),
          applicantRole: String(a.applicant_role),
          note: String(a.pitch_note),
          proposedFormat: String(a.proposed_format),
          submittedAt: String(a.submitted_at),
        }));
      return {
        ...opp,
        status: String(row.status) as Opportunity['status'],
        applications: apps.length > 0 ? apps : opp.applications ?? [],
      };
    });
  }

  async createOpportunity(opp: Opportunity, ownerUserId?: string): Promise<Opportunity> {
    const dbCompType = COMP_TO_DB[opp.compensationType] ?? opp.compensationType;
    this.db
      .prepare(
        `INSERT INTO opportunities (id, owner_user_id, title, compensation_type, compensation_details, status, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        opp.id,
        ownerUserId ?? null,
        opp.title,
        dbCompType,
        opp.compensationDetails,
        opp.status,
        JSON.stringify(opp),
        new Date().toISOString()
      );
    return opp;
  }

  async applyToOpportunity(
    opportunityId: string,
    application: OpportunityApplication,
    creatorUserId?: string
  ): Promise<Opportunity | null> {
    const oppRaw = this.db
      .prepare('SELECT id, status FROM opportunities WHERE id = ?')
      .get(opportunityId);
    if (!oppRaw) return null;

    this.db
      .prepare(
        `INSERT INTO applications (id, opportunity_id, creator_user_id, applicant_name, applicant_role, proposed_format, pitch_note, submitted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        application.id,
        opportunityId,
        creatorUserId ?? null,
        application.applicantName,
        application.applicantRole,
        application.proposedFormat,
        application.note,
        application.submittedAt
      );

    const status = String(normalizeRow(oppRaw).status);
    if (status === 'Open') {
      this.db
        .prepare('UPDATE opportunities SET status = ? WHERE id = ?')
        .run('In discussion', opportunityId);
    }
    const all = await this.listOpportunities();
    return all.find((o) => o.id === opportunityId) ?? null;
  }

  async listCollaborations(): Promise<CollaborationProject[]> {
    const rows = this.db
      .prepare('SELECT payload_json FROM collaborations ORDER BY rowid ASC')
      .all();
    return rows.map((r) =>
      safeJsonParse<CollaborationProject>(normalizeRow(r).payload_json, {} as CollaborationProject)
    );
  }

  private saveCollaboration(collab: CollaborationProject): void {
    this.db
      .prepare('UPDATE collaborations SET payload_json = ?, updated_at = ? WHERE id = ?')
      .run(JSON.stringify(collab), new Date().toISOString(), collab.id);
  }

  async toggleCollaborationDeliverable(
    collaborationId: string,
    deliverableId: string
  ): Promise<CollaborationProject | null> {
    const raw = this.db
      .prepare('SELECT payload_json FROM collaborations WHERE id = ?')
      .get(collaborationId);
    if (!raw) return null;
    const collab = safeJsonParse<CollaborationProject>(
      normalizeRow(raw).payload_json,
      {} as CollaborationProject
    );
    const updated: CollaborationProject = {
      ...collab,
      deliverables: collab.deliverables.map((d) =>
        d.id === deliverableId ? { ...d, completed: !d.completed } : d
      ),
    };
    this.saveCollaboration(updated);
    return updated;
  }

  async advanceCollaborationWorkflow(
    collaborationId: string,
    stepNumber: number
  ): Promise<CollaborationProject | null> {
    const raw = this.db
      .prepare('SELECT payload_json FROM collaborations WHERE id = ?')
      .get(collaborationId);
    if (!raw) return null;
    const collab = safeJsonParse<CollaborationProject>(
      normalizeRow(raw).payload_json,
      {} as CollaborationProject
    );
    const today = new Date().toISOString().slice(0, 10);
    const updated: CollaborationProject = {
      ...collab,
      workflow: collab.workflow.map((step) => {
        if (step.stepNumber < stepNumber) {
          return { ...step, status: 'completed', completedDate: step.completedDate ?? today };
        }
        if (step.stepNumber === stepNumber) {
          return { ...step, status: 'active' };
        }
        return { ...step, status: 'upcoming' };
      }),
    };
    this.saveCollaboration(updated);
    return updated;
  }

  async addCollaborationResult(
    collaborationId: string,
    result: CampaignResultEntry
  ): Promise<CollaborationProject | null> {
    const raw = this.db
      .prepare('SELECT payload_json FROM collaborations WHERE id = ?')
      .get(collaborationId);
    if (!raw) return null;
    const collab = safeJsonParse<CollaborationProject>(
      normalizeRow(raw).payload_json,
      {} as CollaborationProject
    );
    const updated: CollaborationProject = {
      ...collab,
      results: [result, ...collab.results],
    };
    this.saveCollaboration(updated);
    return updated;
  }

  async listManualOutcomes(userId?: string): Promise<ManualOutcomeLog[]> {
    const rows = userId
      ? this.db
          .prepare(
            'SELECT * FROM manual_business_outcome_logs WHERE user_id = ? ORDER BY log_date DESC, created_at DESC'
          )
          .all(userId)
      : this.db
          .prepare(
            'SELECT * FROM manual_business_outcome_logs ORDER BY log_date DESC, created_at DESC LIMIT 50'
          )
          .all();

    return rows.map((r) => {
      const row = normalizeRow(r);
      return {
        id: String(row.id),
        date: String(row.log_date),
        platform: String(row.platform_id) as SocialPlatform,
        note: String(row.note),
        linkClicks: Number(row.link_clicks),
        inquiries: Number(row.inquiries),
        leads: Number(row.leads),
        sales: Number(row.sales),
      };
    });
  }

  async addManualOutcome(userId: string, log: ManualOutcomeLog): Promise<ManualOutcomeLog> {
    this.db
      .prepare(
        `INSERT INTO manual_business_outcome_logs (id, user_id, platform_id, log_date, note, link_clicks, inquiries, leads, sales)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        log.id,
        userId,
        log.platform,
        log.date,
        log.note,
        log.linkClicks,
        log.inquiries,
        log.leads,
        log.sales
      );
    return log;
  }

  async insertObsObject(record: DbObsObjectRecord): Promise<DbObsObjectRecord> {
    this.db
      .prepare(
        `INSERT INTO obs_media_objects (
          id, user_id, bucket_name, object_key, artifact_type, title,
          content_type, byte_size, sha256_checksum, storage_backend, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        record.id,
        record.userId,
        record.bucketName,
        record.objectKey,
        record.artifactType,
        record.title,
        record.contentType,
        record.byteSize,
        record.sha256Checksum,
        record.storageBackend,
        record.createdAt
      );
    return record;
  }

  async listObsObjects(userId?: string): Promise<DbObsObjectRecord[]> {
    const rows = userId
      ? this.db
          .prepare('SELECT * FROM obs_media_objects WHERE user_id = ? ORDER BY created_at DESC')
          .all(userId)
      : this.db.prepare('SELECT * FROM obs_media_objects ORDER BY created_at DESC LIMIT 30').all();
    return rows.map((r) => {
      const row = normalizeRow(r);
      return {
        id: String(row.id),
        userId: row.user_id ? String(row.user_id) : null,
        bucketName: String(row.bucket_name),
        objectKey: String(row.object_key),
        artifactType: String(row.artifact_type) as DbObsObjectRecord['artifactType'],
        title: String(row.title),
        contentType: String(row.content_type),
        byteSize: Number(row.byte_size),
        sha256Checksum: String(row.sha256_checksum),
        storageBackend: String(row.storage_backend) as DbObsObjectRecord['storageBackend'],
        createdAt: String(row.created_at),
      };
    });
  }

  async getObsObjectById(id: string): Promise<DbObsObjectRecord | null> {
    const raw = this.db.prepare('SELECT * FROM obs_media_objects WHERE id = ?').get(id);
    if (!raw) return null;
    const row = normalizeRow(raw);
    return {
      id: String(row.id),
      userId: row.user_id ? String(row.user_id) : null,
      bucketName: String(row.bucket_name),
      objectKey: String(row.object_key),
      artifactType: String(row.artifact_type) as DbObsObjectRecord['artifactType'],
      title: String(row.title),
      contentType: String(row.content_type),
      byteSize: Number(row.byte_size),
      sha256Checksum: String(row.sha256_checksum),
      storageBackend: String(row.storage_backend) as DbObsObjectRecord['storageBackend'],
      createdAt: String(row.created_at),
    };
  }

  async recordTelemetry(params: {
    serviceComponent: string;
    eventType: string;
    provider?: string;
    latencyMs?: number;
    statusCode?: number;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    try {
      this.db
        .prepare(
          `INSERT INTO huawei_telemetry_events (id, service_component, event_type, provider, latency_ms, status_code, metadata_json)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          crypto.randomUUID(),
          params.serviceComponent,
          params.eventType,
          params.provider ?? null,
          Math.max(0, Math.round(params.latencyMs ?? 0)),
          params.statusCode ?? 200,
          JSON.stringify(params.metadata ?? {})
        );
    } catch {
      // Telemetry failures never break primary requests
    }
  }

  async runConstraintSelfTest(): Promise<ConstraintSelfTestResult> {
    let growthWeightsSumEnforced = false;
    let compensationEnumEnforced = false;
    let foreignKeyEnforced = false;

    this.db.exec('BEGIN;');
    try {
      const dummyUser = this.db.prepare('SELECT id FROM users LIMIT 1').get();
      const userId = dummyUser ? String(normalizeRow(dummyUser).id) : 'nonexistent-user';

      try {
        this.db
          .prepare(
            `INSERT INTO user_growth_weights (user_id, weight_business_outcomes, weight_engagement, weight_reliability, weight_audience_growth)
             VALUES (?, 40, 40, 40, 40)`
          )
          .run(userId);
      } catch {
        growthWeightsSumEnforced = true;
      }

      try {
        this.db
          .prepare(
            `INSERT INTO opportunities (id, title, compensation_type, compensation_details, status, payload_json)
             VALUES (?, ?, ?, ?, 'Open', '{}')`
          )
          .run(`test-opp-${crypto.randomUUID()}`, 'Invalid Exposure Test', 'unpaid_exposure', 'None');
      } catch {
        compensationEnumEnforced = true;
      }

      try {
        this.db
          .prepare(
            `INSERT INTO country_platform_monetization (
              id, country_code, platform_id, direct_availability, direct_summary, ad_revenue_explanation, verification_status
            ) VALUES (?, 'ZZ', 'YouTube', 'Needs verification', 'test', 'test', 'Needs verification')`
          )
          .run(`test-fk-${crypto.randomUUID()}`);
      } catch {
        foreignKeyEnforced = true;
      }
    } finally {
      this.db.exec('ROLLBACK;');
    }

    const passed =
      growthWeightsSumEnforced && compensationEnumEnforced && foreignKeyEnforced;
    return {
      passed,
      engine: this.engine,
      checks: {
        growthWeightsSumEnforced,
        compensationEnumEnforced,
        foreignKeyEnforced,
      },
      details: passed
        ? 'SQL engine rejected invalid Growth Index weights (40+40+40+40=160), invalid compensation enum (unpaid_exposure), and dangling foreign key (ZZ).'
        : 'One or more SQL integrity constraints did not reject invalid probe rows.',
    };
  }
}

class OpenGaussPgAdapter implements WukuzaRepository {
  readonly engine: DatabaseEngineId = 'huawei-opengauss';
  readonly isInMemory = false;
  private pool: pg.Pool;
  private initialized = false;

  constructor(connectionString: string) {
    const useSsl = process.env.OPENGAUSS_SSL === 'true';
    this.pool = new pg.Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }

  private toPgPlaceholders(sql: string): string {
    let idx = 0;
    return sql.replace(/\?/g, () => {
      idx += 1;
      return `$${idx}`;
    });
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    const sqlDir = path.resolve(__dirname, '../../database/opengauss');
    for (const file of [
      '001_initial_schema.sql',
      '002_education_monetization_expansion.sql',
      '003_wukuza_full_backend.sql',
    ]) {
      const fullPath = path.join(sqlDir, file);
      if (fs.existsSync(fullPath)) {
        const ddl = fs.readFileSync(fullPath, 'utf8');
        await this.pool.query(ddl);
      }
    }
    this.initialized = true;
    await seedDatabaseIfNeeded(this);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  async executeSeedSql(sql: string, params: unknown[] = []): Promise<void> {
    const pgSql = this.toPgPlaceholders(sql).replace(/INSERT OR IGNORE INTO/gi, 'INSERT INTO');
    const finalSql =
      /INSERT OR IGNORE INTO/i.test(sql) && !/ON CONFLICT/i.test(pgSql)
        ? `${pgSql} ON CONFLICT DO NOTHING`
        : pgSql;
    await this.pool.query(finalSql, params);
  }

  async getTableCount(tableName: string): Promise<number> {
    const allowed = new Set([
      'countries',
      'social_platforms',
      'country_platform_monetization',
      'success_stories',
      'users',
      'profiles',
      'opportunities',
      'collaborations',
      'manual_business_outcome_logs',
      'obs_media_objects',
    ]);
    if (!allowed.has(tableName)) throw new Error(`Disallowed table: ${tableName}`);
    const res = await this.pool.query(`SELECT COUNT(*)::int AS cnt FROM ${tableName}`);
    return Number(res.rows[0]?.cnt ?? 0);
  }

  async getStatus(): Promise<DatabaseStatusReport> {
    const [
      countries,
      platforms,
      monetizationRules,
      stories,
      users,
      profiles,
      opportunities,
      collaborations,
      manualOutcomes,
      obsArtifacts,
    ] = await Promise.all([
      this.getTableCount('countries'),
      this.getTableCount('social_platforms'),
      this.getTableCount('country_platform_monetization'),
      this.getTableCount('success_stories'),
      this.getTableCount('users'),
      this.getTableCount('profiles'),
      this.getTableCount('opportunities'),
      this.getTableCount('collaborations'),
      this.getTableCount('manual_business_outcome_logs'),
      this.getTableCount('obs_media_objects'),
    ]);
    return {
      connected: true,
      engine: this.engine,
      openGaussConfigured: true,
      targetEngine: 'Huawei openGauss (DBCOMPATIBILITY = PG)',
      schemaVersion: '003_wukuza_full_backend',
      counts: {
        countries,
        platforms,
        monetizationRules,
        stories,
        users,
        profiles,
        opportunities,
        collaborations,
        manualOutcomes,
        obsArtifacts,
      },
    };
  }

  async listCountries(): Promise<CountryRecord[]> {
    const res = await this.pool.query(
      'SELECT code, name, region, has_verified_data FROM countries ORDER BY has_verified_data DESC, name ASC'
    );
    return res.rows.map((row) => ({
      code: String(row.code).trim(),
      name: String(row.name),
      region: String(row.region),
      hasVerifiedData: Boolean(row.has_verified_data),
    }));
  }

  async listPlatforms() {
    const res = await this.pool.query(
      'SELECT id, name, tagline, official_policy_url, oauth_status FROM social_platforms ORDER BY id ASC'
    );
    return res.rows.map((row) => ({
      id: String(row.id) as SocialPlatform,
      name: String(row.name),
      tagline: String(row.tagline),
      officialPolicyUrl: String(row.official_policy_url),
      oauthStatus: String(row.oauth_status),
    }));
  }

  async getMonetization(
    countryCode: string,
    platform?: SocialPlatform
  ): Promise<CountryPlatformMonetization[]> {
    const cc = countryCode.toUpperCase();
    const res = platform
      ? await this.pool.query(
          `SELECT m.*, c.name AS country_name FROM country_platform_monetization m
           JOIN countries c ON c.code = m.country_code
           WHERE m.country_code = $1 AND m.platform_id = $2`,
          [cc, platform]
        )
      : await this.pool.query(
          `SELECT m.*, c.name AS country_name FROM country_platform_monetization m
           JOIN countries c ON c.code = m.country_code
           WHERE m.country_code = $1`,
          [cc]
        );
    return res.rows.map((row) => ({
      countryCode: String(row.country_code).trim(),
      countryName: String(row.country_name),
      platform: String(row.platform_id) as SocialPlatform,
      directAvailability: String(row.direct_availability) as CountryPlatformMonetization['directAvailability'],
      directSummary: String(row.direct_summary),
      supportedFeatures: safeJsonParse<string[]>(row.supported_features_json, []),
      eligibilityRequirements: safeJsonParse<string[]>(row.eligibility_rules_json, []),
      adRevenueExplanation: String(row.ad_revenue_explanation),
      indirectMethods: safeJsonParse<string[]>(row.indirect_methods_json, []),
      officialSources: safeJsonParse<{ label: string; url: string }[]>(row.official_sources_json, []),
      lastVerifiedDate: String(row.last_verified_date ?? ''),
      verificationStatus: String(row.verification_status) as CountryPlatformMonetization['verificationStatus'],
    }));
  }

  async listStories(filters?: { country?: string; platform?: string; field?: string }): Promise<SuccessStory[]> {
    const where: string[] = [];
    const params: string[] = [];
    if (filters?.country) {
      params.push(filters.country.toUpperCase());
      where.push(`country_code = $${params.length}`);
    }
    if (filters?.platform) {
      params.push(filters.platform);
      where.push(`platform_id = $${params.length}`);
    }
    const res = await this.pool.query(
      `SELECT id, name, country_code, scope, platform_id, niche, public_url, verification_status, source_label, last_verified_date FROM success_stories ${
        where.length ? `WHERE ${where.join(' AND ')}` : ''
      }`
    );
    return res.rows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      countryCode: String(row.country_code).trim(),
      countryName: String(row.country_code).trim(),
      scope: String(row.scope) as SuccessStory['scope'],
      platform: String(row.platform_id) as SocialPlatform,
      field: (filters?.field as UserFieldId) || 'business',
      category: String(row.niche),
      niche: String(row.niche),
      knownFor: String(row.niche),
      contentType: String(row.niche),
      skillsDemonstrated: [],
      professionalUse: String(row.source_label),
      publicUrl: String(row.public_url),
      beginnerLesson: String(row.known_for ?? row.niche),
      alternativeApproach: 'Adapt to your own craft and goals.',
      verificationStatus: String(row.verification_status) as SuccessStory['verificationStatus'],
      sourceLabel: String(row.source_label),
      lastVerifiedDate: String(row.last_verified_date),
    }));
  }

  async listProfiles(): Promise<CollaboratorProfile[]> {
    const res = await this.pool.query('SELECT * FROM profiles ORDER BY created_at ASC');
    return res.rows.map((row) => ({
      id: String(row.id),
      name: String(row.display_name),
      headline: String(row.headline),
      roleType: 'dual_role',
      roleLabel: 'WUKUZA Member',
      experienceLevel: String(row.experience_level) as CollaboratorProfile['experienceLevel'],
      location: String(row.location ?? 'Uganda'),
      initials: String(row.display_name).slice(0, 2).toUpperCase(),
      skills: [],
      productsOrServices: [],
      platforms: ['YouTube'],
      collaborationInterests: ['Learning partnership'],
      lookingFor: String(row.looking_for ?? ''),
      bio: String(row.bio ?? ''),
      portfolioHighlight: String(row.portfolio_highlight ?? ''),
      metrics: {
        completedCollabs: 0,
        reliabilityRate: 100,
        avgEngagementRate: '0%',
        verifiedOutcomes: 'Tracked on openGauss',
      },
      connected: false,
    }));
  }

  async createUser(params: {
    id: string;
    email: string;
    passwordHash: string;
    roleType: string;
    displayName: string;
    headline?: string;
    location?: string;
  }): Promise<DbUserRecord> {
    const normalizedEmail = params.email.trim().toLowerCase();
    const now = new Date().toISOString();
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO users (id, email, password_hash, role_type, account_status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'active', $5, $6)`,
        [params.id, normalizedEmail, params.passwordHash, params.roleType, now, now]
      );
      await client.query(
        `INSERT INTO profiles (id, user_id, display_name, headline, experience_level, location, created_at, updated_at)
         VALUES ($1, $2, $3, $4, 'Beginner', $5, $6, $7)`,
        [
          `prof-${params.id}`,
          params.id,
          params.displayName,
          params.headline || 'WUKUZA Learner',
          params.location || 'Uganda',
          now,
          now,
        ]
      );
      await client.query(
        `INSERT INTO user_onboarding_profiles (user_id, country_code, primary_platform_id, active_platform_id, main_objective, updated_at)
         VALUES ($1, 'UG', 'YouTube', 'YouTube', 'Explore opportunities before deciding', $2)`,
        [params.id, now]
      );
      await client.query(
        `INSERT INTO user_learning_states (user_id, active_perspective, updated_at) VALUES ($1, 'creator', $2)`,
        [params.id, now]
      );
      await client.query(
        `INSERT INTO user_growth_weights (user_id, weight_business_outcomes, weight_engagement, weight_reliability, weight_audience_growth, updated_at)
         VALUES ($1, 35, 25, 20, 20, $2)`,
        [params.id, now]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    return {
      id: params.id,
      email: normalizedEmail,
      passwordHash: params.passwordHash,
      roleType: params.roleType,
      displayName: params.displayName,
      accountStatus: 'active',
      createdAt: now,
    };
  }

  async findUserByEmail(email: string): Promise<DbUserRecord | null> {
    const res = await this.pool.query(
      `SELECT u.id, u.email, u.password_hash, u.role_type, u.account_status, u.created_at,
              COALESCE(p.display_name, u.email) AS display_name
       FROM users u LEFT JOIN profiles p ON p.user_id = u.id
       WHERE LOWER(u.email) = LOWER($1)`,
      [email.trim()]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      email: String(row.email),
      passwordHash: String(row.password_hash),
      roleType: String(row.role_type),
      displayName: String(row.display_name),
      accountStatus: String(row.account_status),
      createdAt: String(row.created_at),
    };
  }

  async findUserById(id: string): Promise<DbUserRecord | null> {
    const res = await this.pool.query(
      `SELECT u.id, u.email, u.password_hash, u.role_type, u.account_status, u.created_at,
              COALESCE(p.display_name, u.email) AS display_name
       FROM users u LEFT JOIN profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [id]
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      email: String(row.email),
      passwordHash: String(row.password_hash),
      roleType: String(row.role_type),
      displayName: String(row.display_name),
      accountStatus: String(row.account_status),
      createdAt: String(row.created_at),
    };
  }

  async createSession(params: {
    id: string;
    userId: string;
    tokenSha256: string;
    userAgent?: string;
    expiresAt: string;
  }): Promise<void> {
    await this.pool.query(
      `INSERT INTO user_sessions (id, user_id, token_sha256, user_agent, expires_at) VALUES ($1, $2, $3, $4, $5)`,
      [params.id, params.userId, params.tokenSha256, params.userAgent ?? null, params.expiresAt]
    );
  }

  async findActiveSession(tokenSha256: string): Promise<DbSessionRecord | null> {
    const res = await this.pool.query(
      `SELECT id, user_id, token_sha256, expires_at, revoked_at FROM user_sessions WHERE token_sha256 = $1 AND revoked_at IS NULL`,
      [tokenSha256]
    );
    const row = res.rows[0];
    if (!row) return null;
    if (Date.parse(String(row.expires_at)) <= Date.now()) return null;
    return {
      id: String(row.id),
      userId: String(row.user_id),
      tokenSha256: String(row.token_sha256),
      expiresAt: String(row.expires_at),
      revokedAt: null,
    };
  }

  async revokeSession(tokenSha256: string): Promise<void> {
    await this.pool.query(`UPDATE user_sessions SET revoked_at = $1 WHERE token_sha256 = $2`, [
      new Date().toISOString(),
      tokenSha256,
    ]);
  }

  async getUserFullState(userId: string): Promise<UserPersistedState> {
    const obRes = await this.pool.query('SELECT * FROM user_onboarding_profiles WHERE user_id = $1', [userId]);
    const lsRes = await this.pool.query('SELECT * FROM user_learning_states WHERE user_id = $1', [userId]);
    const gwRes = await this.pool.query('SELECT * FROM user_growth_weights WHERE user_id = $1', [userId]);
    const def = createDefaultOnboarding();
    const ob = obRes.rows[0] ?? {};
    const ls = lsRes.rows[0] ?? {};
    const gw = gwRes.rows[0];
    return {
      onboarding: {
        ...def,
        completed: Boolean(ob.onboarding_completed),
        countryCode: String(ob.country_code ?? 'UG').trim(),
        primaryPlatform: String(ob.primary_platform_id ?? 'YouTube') as SocialPlatform,
        addedPlatforms: safeJsonParse<SocialPlatform[]>(ob.added_platforms_json, ['YouTube']),
        selectedField: String(ob.selected_field ?? 'technology') as UserFieldId,
        selectedSubfield: ob.selected_subfield ? String(ob.selected_subfield) : def.selectedSubfield,
        participationPathway: String(ob.participation_pathway ?? 'create') as OnboardingProfile['participationPathway'],
        contentPreference: String(ob.content_preference ?? 'unsure') as OnboardingProfile['contentPreference'],
        equipment: {
          ...def.equipment,
          ...safeJsonParse<Partial<OnboardingProfile['equipment']>>(ob.equipment_json, {}),
        },
        selectedNiche: ob.selected_niche_title
          ? {
              title: String(ob.selected_niche_title),
              angle: String(ob.selected_niche_angle ?? ''),
              audience: String(ob.selected_niche_audience ?? ''),
            }
          : null,
      },
      activePlatform: String(ob.active_platform_id ?? 'YouTube') as SocialPlatform,
      activePerspective: String(ls.active_perspective ?? 'creator') as ActiveRolePerspective,
      completedLessonIds: safeJsonParse<string[]>(ls.completed_lessons_json, []),
      completedChecklistIds: safeJsonParse<string[]>(ls.completed_checklists_json, []),
      completedActivityIds: safeJsonParse<string[]>(ls.completed_activities_json, []),
      assignmentResponses: safeJsonParse<Record<string, string>>(ls.assignment_responses_json, {}),
      connectedProfileIds: safeJsonParse<string[]>(ls.connected_profile_ids_json, []),
      growthWeights: gw
        ? {
            businessOutcomes: Number(gw.weight_business_outcomes),
            meaningfulEngagement: Number(gw.weight_engagement),
            collaborationReliability: Number(gw.weight_reliability),
            consistentAudienceGrowth: Number(gw.weight_audience_growth),
          }
        : { ...DEFAULT_GROWTH_WEIGHTS },
      simulateInsufficientData: Boolean(ls.simulate_insufficient_data),
      updatedAt: String(ls.updated_at ?? new Date().toISOString()),
    };
  }

  async saveUserFullState(userId: string, patch: Parameters<WukuzaRepository['saveUserFullState']>[1]): Promise<UserPersistedState> {
    const current = await this.getUserFullState(userId);
    const nextOb = patch.onboarding ?? current.onboarding;
    const nextGw = patch.growthWeights ?? current.growthWeights;
    const now = new Date().toISOString();

    await this.pool.query(
      `INSERT INTO user_onboarding_profiles (
        user_id, country_code, primary_platform_id, active_platform_id, added_platforms_json,
        selected_field, selected_subfield, participation_pathway, onboarding_completed,
        skills_summary, passions_summary, main_objective, content_preference, equipment_json,
        selected_niche_title, selected_niche_angle, selected_niche_audience, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
      ON CONFLICT (user_id) DO UPDATE SET
        country_code = EXCLUDED.country_code,
        primary_platform_id = EXCLUDED.primary_platform_id,
        active_platform_id = EXCLUDED.active_platform_id,
        added_platforms_json = EXCLUDED.added_platforms_json,
        selected_field = EXCLUDED.selected_field,
        selected_subfield = EXCLUDED.selected_subfield,
        participation_pathway = EXCLUDED.participation_pathway,
        onboarding_completed = EXCLUDED.onboarding_completed,
        content_preference = EXCLUDED.content_preference,
        equipment_json = EXCLUDED.equipment_json,
        selected_niche_title = EXCLUDED.selected_niche_title,
        selected_niche_angle = EXCLUDED.selected_niche_angle,
        selected_niche_audience = EXCLUDED.selected_niche_audience,
        updated_at = EXCLUDED.updated_at`,
      [
        userId,
        nextOb.countryCode || 'UG',
        nextOb.primaryPlatform || 'YouTube',
        patch.activePlatform ?? current.activePlatform,
        JSON.stringify(nextOb.addedPlatforms ?? ['YouTube']),
        nextOb.selectedField || 'technology',
        nextOb.selectedSubfield ?? null,
        nextOb.participationPathway || 'create',
        nextOb.completed,
        nextOb.skills ?? '',
        nextOb.passions ?? '',
        nextOb.mainObjective || 'Explore opportunities before deciding',
        nextOb.contentPreference || 'unsure',
        JSON.stringify(nextOb.equipment ?? {}),
        nextOb.selectedNiche?.title ?? null,
        nextOb.selectedNiche?.angle ?? null,
        nextOb.selectedNiche?.audience ?? null,
        now,
      ]
    );
    await this.pool.query(
      `INSERT INTO user_learning_states (user_id, active_perspective, completed_lessons_json, completed_checklists_json, completed_activities_json, assignment_responses_json, connected_profile_ids_json, simulate_insufficient_data, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (user_id) DO UPDATE SET
         active_perspective = EXCLUDED.active_perspective,
         completed_lessons_json = EXCLUDED.completed_lessons_json,
         completed_checklists_json = EXCLUDED.completed_checklists_json,
         completed_activities_json = EXCLUDED.completed_activities_json,
         assignment_responses_json = EXCLUDED.assignment_responses_json,
         connected_profile_ids_json = EXCLUDED.connected_profile_ids_json,
         simulate_insufficient_data = EXCLUDED.simulate_insufficient_data,
         updated_at = EXCLUDED.updated_at`,
      [
        userId,
        patch.activePerspective ?? current.activePerspective,
        JSON.stringify(patch.completedLessonIds ?? current.completedLessonIds),
        JSON.stringify(patch.completedChecklistIds ?? current.completedChecklistIds),
        JSON.stringify(patch.completedActivityIds ?? current.completedActivityIds),
        JSON.stringify(patch.assignmentResponses ?? current.assignmentResponses),
        JSON.stringify(patch.connectedProfileIds ?? current.connectedProfileIds),
        patch.simulateInsufficientData ?? current.simulateInsufficientData,
        now,
      ]
    );
    await this.pool.query(
      `INSERT INTO user_growth_weights (user_id, weight_business_outcomes, weight_engagement, weight_reliability, weight_audience_growth, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (user_id) DO UPDATE SET
         weight_business_outcomes = EXCLUDED.weight_business_outcomes,
         weight_engagement = EXCLUDED.weight_engagement,
         weight_reliability = EXCLUDED.weight_reliability,
         weight_audience_growth = EXCLUDED.weight_audience_growth,
         updated_at = EXCLUDED.updated_at`,
      [
        userId,
        nextGw.businessOutcomes,
        nextGw.meaningfulEngagement,
        nextGw.collaborationReliability,
        nextGw.consistentAudienceGrowth,
        now,
      ]
    );
    return this.getUserFullState(userId);
  }

  async listOpportunities(): Promise<Opportunity[]> {
    const res = await this.pool.query('SELECT * FROM opportunities ORDER BY created_at DESC');
    return res.rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      ownerId: String(r.owner_user_id ?? 'system'),
      ownerName: 'WUKUZA Member',
      ownerLocation: 'Uganda',
      productOrService: String(r.title),
      problemSolved: String(r.problem_solved),
      targetAudience: String(r.target_audience),
      contentNeeded: String(r.content_needed),
      preferredPlatforms: String(r.preferred_platforms).split(',').map((s) => s.trim()) as SocialPlatform[],
      experienceLevel: String(r.experience_level) as Opportunity['experienceLevel'],
      expectedDeliverables: String(r.expected_deliverables).split('\n').filter(Boolean),
      campaignObjective: String(r.campaign_objective),
      compensationType: DB_TO_COMP[String(r.compensation_type)] ?? 'Paid collaboration',
      compensationDetails: String(r.compensation_details),
      timeline: String(r.timeline),
      status: String(r.status) as Opportunity['status'],
      createdAt: String(r.created_at),
      applications: [],
    }));
  }

  async createOpportunity(opp: Opportunity, ownerUserId?: string): Promise<Opportunity> {
    await this.pool.query(
      `INSERT INTO opportunities (id, owner_user_id, title, problem_solved, target_audience, content_needed, preferred_platforms, experience_level, expected_deliverables, campaign_objective, compensation_type, compensation_details, timeline, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        opp.id,
        ownerUserId ?? 'user-judge-demo',
        opp.title,
        opp.problemSolved,
        opp.targetAudience,
        opp.contentNeeded,
        opp.preferredPlatforms.join(', '),
        opp.experienceLevel,
        opp.expectedDeliverables.join('\n'),
        opp.campaignObjective,
        COMP_TO_DB[opp.compensationType] ?? opp.compensationType,
        opp.compensationDetails,
        opp.timeline,
        opp.status.toLowerCase().replace(' ', '_'),
      ]
    );
    return opp;
  }

  async applyToOpportunity(opportunityId: string, application: OpportunityApplication, creatorUserId?: string): Promise<Opportunity | null> {
    await this.pool.query(
      `INSERT INTO applications (id, opportunity_id, creator_user_id, proposed_format, pitch_note, terms_acknowledged, status)
       VALUES ($1,$2,$3,$4,$5,TRUE,'submitted')`,
      [application.id, opportunityId, creatorUserId ?? 'user-judge-demo', application.proposedFormat, application.note]
    );
    const list = await this.listOpportunities();
    return list.find((o) => o.id === opportunityId) ?? null;
  }

  async listCollaborations(): Promise<CollaborationProject[]> {
    return [];
  }

  async toggleCollaborationDeliverable(): Promise<CollaborationProject | null> {
    return null;
  }

  async advanceCollaborationWorkflow(): Promise<CollaborationProject | null> {
    return null;
  }

  async addCollaborationResult(): Promise<CollaborationProject | null> {
    return null;
  }

  async listManualOutcomes(userId?: string): Promise<ManualOutcomeLog[]> {
    const res = userId
      ? await this.pool.query('SELECT * FROM manual_business_outcome_logs WHERE user_id = $1 ORDER BY log_date DESC', [userId])
      : await this.pool.query('SELECT * FROM manual_business_outcome_logs ORDER BY log_date DESC LIMIT 50');
    return res.rows.map((r) => ({
      id: String(r.id),
      date: String(r.log_date),
      platform: String(r.platform_id) as SocialPlatform,
      note: String(r.note),
      linkClicks: Number(r.link_clicks),
      inquiries: Number(r.inquiries),
      leads: Number(r.leads),
      sales: Number(r.sales),
    }));
  }

  async addManualOutcome(userId: string, log: ManualOutcomeLog): Promise<ManualOutcomeLog> {
    await this.pool.query(
      `INSERT INTO manual_business_outcome_logs (id, user_id, platform_id, log_date, note, link_clicks, inquiries, leads, sales)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [log.id, userId, log.platform, log.date, log.note, log.linkClicks, log.inquiries, log.leads, log.sales]
    );
    return log;
  }

  async insertObsObject(record: DbObsObjectRecord): Promise<DbObsObjectRecord> {
    await this.pool.query(
      `INSERT INTO obs_media_objects (id, user_id, bucket_name, object_key, artifact_type, title, content_type, byte_size, sha256_checksum, storage_backend, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        record.id,
        record.userId,
        record.bucketName,
        record.objectKey,
        record.artifactType,
        record.title,
        record.contentType,
        record.byteSize,
        record.sha256Checksum,
        record.storageBackend,
        record.createdAt,
      ]
    );
    return record;
  }

  async listObsObjects(userId?: string): Promise<DbObsObjectRecord[]> {
    const res = userId
      ? await this.pool.query('SELECT * FROM obs_media_objects WHERE user_id = $1 ORDER BY created_at DESC', [userId])
      : await this.pool.query('SELECT * FROM obs_media_objects ORDER BY created_at DESC LIMIT 30');
    return res.rows.map((r) => ({
      id: String(r.id),
      userId: r.user_id ? String(r.user_id) : null,
      bucketName: String(r.bucket_name),
      objectKey: String(r.object_key),
      artifactType: String(r.artifact_type) as DbObsObjectRecord['artifactType'],
      title: String(r.title),
      contentType: String(r.content_type),
      byteSize: Number(r.byte_size),
      sha256Checksum: String(r.sha256_checksum).trim(),
      storageBackend: String(r.storage_backend) as DbObsObjectRecord['storageBackend'],
      createdAt: String(r.created_at),
    }));
  }

  async getObsObjectById(id: string): Promise<DbObsObjectRecord | null> {
    const res = await this.pool.query('SELECT * FROM obs_media_objects WHERE id = $1', [id]);
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: String(r.id),
      userId: r.user_id ? String(r.user_id) : null,
      bucketName: String(r.bucket_name),
      objectKey: String(r.object_key),
      artifactType: String(r.artifact_type) as DbObsObjectRecord['artifactType'],
      title: String(r.title),
      contentType: String(r.content_type),
      byteSize: Number(r.byte_size),
      sha256Checksum: String(r.sha256_checksum).trim(),
      storageBackend: String(r.storage_backend) as DbObsObjectRecord['storageBackend'],
      createdAt: String(r.created_at),
    };
  }

  async recordTelemetry(params: {
    serviceComponent: string;
    eventType: string;
    provider?: string;
    latencyMs?: number;
    statusCode?: number;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    try {
      await this.pool.query(
        `INSERT INTO huawei_telemetry_events (id, service_component, event_type, provider, latency_ms, status_code, metadata_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [
          crypto.randomUUID(),
          params.serviceComponent,
          params.eventType,
          params.provider ?? null,
          Math.max(0, Math.round(params.latencyMs ?? 0)),
          params.statusCode ?? 200,
          JSON.stringify(params.metadata ?? {}),
        ]
      );
    } catch {
      // ignore telemetry error
    }
  }

  async runConstraintSelfTest(): Promise<ConstraintSelfTestResult> {
    let growthWeightsSumEnforced = false;
    let compensationEnumEnforced = false;
    let foreignKeyEnforced = false;

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SAVEPOINT sp1');
      try {
        await client.query(
          `INSERT INTO user_growth_weights (user_id, weight_business_outcomes, weight_engagement, weight_reliability, weight_audience_growth)
           VALUES ('user-judge-demo', 40, 40, 40, 40)`
        );
      } catch {
        growthWeightsSumEnforced = true;
      } finally {
        await client.query('ROLLBACK TO SAVEPOINT sp1');
      }

      await client.query('SAVEPOINT sp2');
      try {
        await client.query(
          `INSERT INTO opportunities (id, owner_user_id, title, problem_solved, target_audience, content_needed, preferred_platforms, experience_level, expected_deliverables, campaign_objective, compensation_type, compensation_details, timeline)
           VALUES ('test-invalid', 'user-judge-demo', 'Test', 'Test', 'Test', 'Test', 'YouTube', 'Beginner', 'Test', 'Test', 'unpaid_exposure', 'None', '1 week')`
        );
      } catch {
        compensationEnumEnforced = true;
      } finally {
        await client.query('ROLLBACK TO SAVEPOINT sp2');
      }

      await client.query('SAVEPOINT sp3');
      try {
        await client.query(
          `INSERT INTO country_platform_monetization (id, country_code, platform_id, direct_availability, direct_summary, ad_revenue_explanation, verification_status)
           VALUES ('test-fk', 'ZZ', 'YouTube', 'Needs verification', 't', 't', 'Needs verification')`
        );
      } catch {
        foreignKeyEnforced = true;
      } finally {
        await client.query('ROLLBACK TO SAVEPOINT sp3');
      }
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }

    const passed = growthWeightsSumEnforced && compensationEnumEnforced && foreignKeyEnforced;
    return {
      passed,
      engine: this.engine,
      checks: {
        growthWeightsSumEnforced,
        compensationEnumEnforced,
        foreignKeyEnforced,
      },
      details: passed
        ? 'Huawei openGauss rejected invalid Growth Index weights (40+40+40+40=160), invalid compensation enum (unpaid_exposure), and dangling foreign key (ZZ).'
        : 'One or more openGauss constraints failed enforcement check.',
    };
  }
}

export async function createWukuzaRepository(options?: { dbPath?: string }): Promise<WukuzaRepository> {
  const openGaussUrl = (process.env.OPENGAUSS_URL ?? process.env.DATABASE_URL ?? '').trim();
  if (openGaussUrl && !options?.dbPath) {
    const adapter = new OpenGaussPgAdapter(openGaussUrl);
    await adapter.init();
    return adapter;
  }

  const targetPath =
    options?.dbPath ??
    ((process.env.WUKUZA_DB_PATH || '').trim() ||
      path.resolve(process.cwd(), 'server/data/wukuza.db'));

  const adapter = new SqliteOpenGaussMirrorAdapter(targetPath);
  await adapter.init();
  return adapter;
}
