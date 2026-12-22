import type {
  ActiveRolePerspective,
  ContentProductionPreference,
  EquipmentInventory,
  GrowthIndexWeights,
  ManualOutcomeLog,
  OnboardingProfile,
  Opportunity,
  OpportunityApplication,
  ParticipationPathway,
  SocialPlatform,
  UserFieldId,
} from '../types/kuzavane';

export const AUTH_TOKEN_STORAGE_KEY = 'wukuza_auth_token_v1';

export interface BackendUser {
  id: string;
  email: string;
  displayName: string;
  roleType: string;
  accountStatus?: string;
}

export interface HealthResponse {
  ok: boolean;
  service: string;
  version: string;
  timestamp: string;
  database: {
    connected: boolean;
    engine: 'huawei-opengauss' | 'embedded-sqlite-opengauss-mirror';
    openGaussConfigured: boolean;
    targetEngine: string;
    schemaVersion: string;
    counts: Record<string, number>;
  };
  ai: {
    configured: boolean;
    provider: string;
    model: string;
    activeProviderId: string;
  };
  obs: {
    huaweiObsConfigured: boolean;
    storageBackend: 'huawei_obs' | 'local_obs_mirror';
    bucketName: string;
  };
}

export interface ArchitectureComponent {
  id: string;
  name: string;
  category: string;
  status: 'live_connected' | 'verified_mirror' | 'awaiting_credentials' | 'ready';
  summary: string;
  activeProvider?: string;
  metrics?: Record<string, number>;
}

export interface ArchitectureReport {
  ok: boolean;
  competition: string;
  judgeDemoEmail: string;
  components: ArchitectureComponent[];
}

export interface VerifyCheckItem {
  id: string;
  name: string;
  component: string;
  passed: boolean;
  durationMs: number;
  detail: string;
}

export interface VerifyReport {
  ok: boolean;
  allPassed: boolean;
  timestamp: string;
  engine: string;
  totalDurationMs: number;
  checks: VerifyCheckItem[];
}

export interface MindSporeRecommendationPayload {
  countryCode?: string;
  platform?: SocialPlatform;
  selectedField?: UserFieldId;
  participationPathway?: ParticipationPathway;
  contentPreference?: ContentProductionPreference;
  equipment?: Partial<EquipmentInventory>;
  completedLessonsCount?: number;
  totalLessonsCount?: number;
  totalXp?: number;
  hasSavedNiche?: boolean;
  manualOutcomesCount?: number;
  collaborationsCount?: number;
}

export interface MindSporeRecommendationResponse {
  ok: boolean;
  modelMeta: {
    modelId: string;
    framework: string;
    dimensions: string;
    inferenceLatencyMs: number;
    deterministic: true;
    finalMse: number;
  };
  readinessScore: number;
  readinessTier: 'Starter' | 'Building Momentum' | 'Market Ready' | 'Impact Leader';
  recommendedTrack: 'face' | 'faceless' | 'hybrid';
  nextStageFocus: string;
  heads: {
    pathwayReadiness: number;
    directPayoutFit: number;
    indirectBusinessFit: number;
    facelessProductionFit: number;
    onCameraFit: number;
    collaborationLeverage: number;
  };
  monetizationMix: {
    directPayoutWeightPct: number;
    indirectBusinessWeightPct: number;
    primaryChannels: string[];
    countryPolicyNote: string;
  };
  featureAttributions: { signal: string; impact: 'high' | 'medium'; explanation: string }[];
  collaboratorMatches: {
    id: string;
    name: string;
    roleLabel: string;
    location: string;
    experienceLevel: string;
    platforms: SocialPlatform[];
    matchScorePct: number;
    matchReasons: string[];
    serviceRateNote?: string;
  }[];
}

export interface ObsArtifactDto {
  id: string;
  bucketName: string;
  objectKey: string;
  artifactType: 'progress_certificate' | 'assignment_portfolio' | 'campaign_report';
  title: string;
  byteSize: number;
  sha256Checksum: string;
  storageBackend: 'huawei_obs' | 'local_obs_mirror';
  createdAt: string;
}

export interface SyncedStateDto {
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

function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  useAuth = false
): Promise<{ ok: true; data: T } | { ok: false; status: number; message: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (useAuth) {
      const token = getStoredToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(url, { ...options, headers });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: typeof json.message === 'string' ? json.message : `Request failed (${res.status})`,
      };
    }
    return { ok: true, data: json as T };
  } catch {
    return {
      ok: false,
      status: 0,
      message: 'Backend server unreachable — continuing in offline local mode.',
    };
  }
}

export function fetchBackendHealth() {
  return apiFetch<HealthResponse>('/api/health');
}

export function fetchHuaweiArchitecture() {
  return apiFetch<ArchitectureReport>('/api/huawei/architecture');
}

export function runHuaweiVerification() {
  return apiFetch<VerifyReport>('/api/huawei/verify', { method: 'POST' });
}

export function fetchMindSporeRecommendations(payload: MindSporeRecommendationPayload) {
  return apiFetch<MindSporeRecommendationResponse>('/api/huawei/recommendations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginRequest(email: string, password: string) {
  return apiFetch<{ ok: true; token: string; user: BackendUser; state: SyncedStateDto }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
}

export function registerRequest(params: { email: string; password: string; displayName: string }) {
  return apiFetch<{ ok: true; token: string; user: BackendUser; state: SyncedStateDto }>(
    '/api/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(params),
    }
  );
}

export function fetchMeRequest() {
  return apiFetch<{ ok: true; user: BackendUser }>('/api/auth/me', {}, true);
}

export function logoutRequest() {
  return apiFetch<{ ok: true }>('/api/auth/logout', { method: 'POST' }, true);
}

export function fetchCloudState() {
  return apiFetch<{ ok: true; state: SyncedStateDto; manualOutcomeLogs: ManualOutcomeLog[] }>(
    '/api/state',
    {},
    true
  );
}

export function saveCloudState(patch: Partial<SyncedStateDto>) {
  return apiFetch<{ ok: true; state: SyncedStateDto }>(
    '/api/state',
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
    true
  );
}

export function postCloudOutcome(entry: Omit<ManualOutcomeLog, 'id' | 'date'>) {
  return apiFetch<{ ok: true; outcome: ManualOutcomeLog }>(
    '/api/outcomes',
    {
      method: 'POST',
      body: JSON.stringify(entry),
    },
    true
  );
}

export function postCloudOpportunity(
  opp: Omit<
    Opportunity,
    'id' | 'ownerId' | 'ownerName' | 'ownerLocation' | 'status' | 'createdAt' | 'applications'
  >
) {
  return apiFetch<{ ok: true; opportunity: Opportunity }>(
    '/api/opportunities',
    {
      method: 'POST',
      body: JSON.stringify(opp),
    },
    true
  );
}

export function applyCloudOpportunity(
  opportunityId: string,
  application: Omit<OpportunityApplication, 'id' | 'submittedAt'>
) {
  return apiFetch<{ ok: true; opportunity: Opportunity }>(
    `/api/opportunities/${encodeURIComponent(opportunityId)}/apply`,
    {
      method: 'POST',
      body: JSON.stringify(application),
    },
    true
  );
}

export function fetchObsArtifacts() {
  return apiFetch<{
    ok: true;
    config: { huaweiObsConfigured: boolean; storageBackend: string; bucketName: string };
    artifacts: ObsArtifactDto[];
  }>('/api/obs/artifacts', {}, true);
}

export function createObsArtifact(params: {
  artifactType: ObsArtifactDto['artifactType'];
  title?: string;
}) {
  return apiFetch<{ ok: true; artifact: ObsArtifactDto }>(
    '/api/obs/artifacts',
    {
      method: 'POST',
      body: JSON.stringify(params),
    },
    true
  );
}

export function verifyObsArtifact(id: string) {
  return apiFetch<{
    ok: true;
    found: boolean;
    verified: boolean;
    computedSha256: string | null;
    expectedSha256: string | null;
    byteSizeMatch: boolean;
  }>(`/api/obs/artifacts/${encodeURIComponent(id)}/verify`, {}, true);
}
