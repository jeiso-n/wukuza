import type { OnboardingProfile } from '../types/kuzavane';

export const CSRF_COOKIE = 'wukuza_csrf';

export interface AuthUser {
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

export interface RemoteOnboarding {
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
  updatedAt: string;
}

export class AuthApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly details?: unknown
  ) {
    super(message);
    this.name = 'AuthApiError';
  }
}

export function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  for (const part of document.cookie.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      return part.slice(separator + 1).trim();
    }
  }
  return null;
}

function csrfHeaders(): Record<string, string> {
  const token = readCookie(CSRF_COOKIE);
  return token ? { 'X-CSRF-Token': token } : {};
}

async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers: Record<string, string> = {
    ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    ...csrfHeaders(),
    ...((init.headers as Record<string, string> | undefined) ?? {}),
  };
  return fetch(path, { credentials: 'include', ...init, headers });
}

async function toApiError(response: Response): Promise<AuthApiError> {
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  const rawError = data.error;
  if (typeof rawError === 'string') {
    return new AuthApiError(
      rawError,
      typeof data.message === 'string' ? data.message : 'Request failed.',
      response.status
    );
  }
  const envelope = (rawError ?? {}) as Record<string, unknown>;
  return new AuthApiError(
    typeof envelope.code === 'string' ? envelope.code : 'REQUEST_FAILED',
    typeof envelope.message === 'string' ? envelope.message : 'Request failed.',
    response.status,
    envelope.details
  );
}

export async function ensureCsrfToken(): Promise<string> {
  const existing = readCookie(CSRF_COOKIE);
  if (existing) return existing;
  const response = await fetch('/api/v1/auth/csrf', { credentials: 'include' });
  if (!response.ok) throw await toApiError(response);
  const data = (await response.json()) as { csrfToken: string };
  return data.csrfToken;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const response = await apiFetch('/api/v1/auth/me');
  if (response.status === 401) return null;
  if (!response.ok) throw await toApiError(response);
  const data = (await response.json()) as { user: AuthUser };
  return data.user;
}

export async function registerUser(input: {
  email: string;
  password: string;
  displayName?: string;
  countryCode?: string;
}): Promise<AuthUser> {
  await ensureCsrfToken();
  const response = await apiFetch('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (!response.ok) throw await toApiError(response);
  const data = (await response.json()) as { user: AuthUser };
  return data.user;
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  await ensureCsrfToken();
  const response = await apiFetch('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (!response.ok) throw await toApiError(response);
  const data = (await response.json()) as { user: AuthUser };
  return data.user;
}

export async function logoutUser(): Promise<void> {
  const response = await apiFetch('/api/v1/auth/logout', { method: 'POST' });
  if (!response.ok && response.status !== 401) throw await toApiError(response);
}

export async function requestPasswordReset(email: string): Promise<void> {
  await ensureCsrfToken();
  const response = await apiFetch('/api/v1/auth/password/reset-request', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
  if (!response.ok) throw await toApiError(response);
}

export async function confirmPasswordReset(token: string, newPassword: string): Promise<void> {
  await ensureCsrfToken();
  const response = await apiFetch('/api/v1/auth/password/reset-confirm', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
  if (!response.ok) throw await toApiError(response);
}

export async function verifyEmailToken(token: string): Promise<void> {
  await ensureCsrfToken();
  const response = await apiFetch('/api/v1/auth/email/verify', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
  if (!response.ok) throw await toApiError(response);
}

export async function fetchOnboarding(): Promise<RemoteOnboarding | null> {
  const response = await apiFetch('/api/v1/onboarding/me');
  if (response.status === 401) return null;
  if (!response.ok) throw await toApiError(response);
  const data = (await response.json()) as { onboarding: RemoteOnboarding | null };
  return data.onboarding;
}

function toOnboardingPayload(profile: OnboardingProfile): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    countryCode: profile.countryCode,
    primaryPlatform: profile.primaryPlatform,
    completed: profile.completed,
    hasUsedPlatform: profile.hasUsedPlatform,
    hasExistingAccount: profile.hasExistingAccount,
    hasExistingAudience: profile.hasExistingAudience,
    platformInterestNote: profile.platformInterestNote,
    selectedField: profile.selectedField,
    skills: profile.skills,
    passions: profile.passions,
    askedForHelpWith: profile.askedForHelpWith,
    canTeach: profile.canTeach,
    mainObjective: profile.mainObjective,
    linkedinGoals: profile.linkedinGoals,
    participationPathway: profile.participationPathway,
    contentPreference: profile.contentPreference,
    equipment: profile.equipment,
    addedPlatforms: profile.addedPlatforms,
    selectedNiche: profile.selectedNiche,
  };
  if (profile.selectedSubfield) payload.selectedSubfield = profile.selectedSubfield;
  return payload;
}

/** Best-effort persistence of the local onboarding profile for signed-in users. */
export async function persistOnboarding(profile: OnboardingProfile): Promise<void> {
  if (!profile.countryCode) return;
  const response = await apiFetch('/api/v1/onboarding/me', {
    method: 'PATCH',
    body: JSON.stringify(toOnboardingPayload(profile)),
  });
  if (response.status === 401) return;
  if (!response.ok) throw await toApiError(response);

  if (profile.displayName.trim()) {
    const profileResponse = await apiFetch('/api/v1/users/me/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        displayName: profile.displayName.trim(),
        ...(profile.countryCode ? { countryCode: profile.countryCode } : {}),
      }),
    });
    if (!profileResponse.ok && profileResponse.status !== 401) {
      throw await toApiError(profileResponse);
    }
  }
}

const PLATFORMS = ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'LinkedIn', 'X', 'Pinterest'];
const FIELDS = [
  'technology',
  'business',
  'education',
  'entertainment',
  'creative_media',
  'agriculture',
  'professional',
  'trades_crafts',
];
const PATHWAYS = ['create', 'commission', 'coordinate'];
const PREFERENCES = ['face', 'faceless', 'both', 'unsure'];
const OBJECTIVES = [
  'Earn directly from content',
  'Attract customers to an existing business',
  'Find clients for my skills or services',
  'Build a professional reputation',
  'Teach people what I know',
  'Showcase my products',
  'Build an audience around an interest or passion',
  'Explore opportunities before deciding',
];

const pick = <T extends string>(values: readonly string[], value: string | null, fallback: T): T =>
  value && values.includes(value) ? (value as T) : fallback;

export function remoteToLocalOnboarding(
  remote: RemoteOnboarding
): Partial<OnboardingProfile> {
  return {
    completed: remote.completed,
    countryCode: remote.countryCode,
    primaryPlatform: pick(PLATFORMS, remote.primaryPlatform, 'YouTube'),
    addedPlatforms: remote.addedPlatforms.filter((p): p is OnboardingProfile['primaryPlatform'] =>
      PLATFORMS.includes(p)
    ),
    hasUsedPlatform: remote.hasUsedPlatform,
    hasExistingAccount: remote.hasExistingAccount,
    hasExistingAudience: remote.hasExistingAudience,
    platformInterestNote: remote.platformInterestNote ?? '',
    selectedField: pick(FIELDS, remote.selectedField, 'technology'),
    ...(remote.selectedSubfield ? { selectedSubfield: remote.selectedSubfield } : {}),
    skills: remote.skills ?? '',
    passions: remote.passions ?? '',
    askedForHelpWith: remote.askedForHelpWith ?? '',
    canTeach: remote.canTeach ?? '',
    mainObjective: pick(OBJECTIVES, remote.mainObjective, 'Explore opportunities before deciding'),
    linkedinGoals: remote.linkedinGoals,
    participationPathway: pick(PATHWAYS, remote.participationPathway, 'create'),
    contentPreference: pick(PREFERENCES, remote.contentPreference, 'unsure'),
    equipment: remote.equipment as unknown as OnboardingProfile['equipment'],
    selectedNiche: remote.selectedNiche,
  };
}

export interface RemoteOutcomeLog {
  id: string;
  date: string;
  platform: string;
  note: string;
  linkClicks: number;
  inquiries: number;
  leads: number;
  sales: number;
}

export interface RemoteLearningProgress {
  completedLessonIds: string[];
  completedChecklistIds: string[];
  completedActivityIds: string[];
  assignmentResponses: Record<string, string>;
  outcomeLogs: RemoteOutcomeLog[];
  activePlatform: string | null;
  addedPlatforms: string[];
  totalXp: number;
}

async function learningMutation(
  path: string,
  init: RequestInit
): Promise<RemoteLearningProgress | null> {
  const response = await apiFetch(path, init);
  if (response.status === 401) return null;
  if (!response.ok) throw await toApiError(response);
  const data = (await response.json()) as { progress: RemoteLearningProgress };
  return data.progress;
}

export async function fetchLearningProgress(): Promise<RemoteLearningProgress | null> {
  const response = await apiFetch('/api/v1/learning/progress');
  if (response.status === 401) return null;
  if (!response.ok) throw await toApiError(response);
  const data = (await response.json()) as { progress: RemoteLearningProgress };
  return data.progress;
}

export function setLessonCompletedRemote(
  lessonId: string,
  completed: boolean
): Promise<RemoteLearningProgress | null> {
  return learningMutation(`/api/v1/learning/lessons/${encodeURIComponent(lessonId)}`, {
    method: 'PUT',
    body: JSON.stringify({ completed }),
  });
}

export function setChecklistCompletedRemote(
  checklistId: string,
  completed: boolean
): Promise<RemoteLearningProgress | null> {
  return learningMutation(`/api/v1/learning/checklists/${encodeURIComponent(checklistId)}`, {
    method: 'PUT',
    body: JSON.stringify({ completed }),
  });
}

export function completeActivityRemote(
  activityId: string
): Promise<RemoteLearningProgress | null> {
  return learningMutation(`/api/v1/learning/activities/${encodeURIComponent(activityId)}`, {
    method: 'POST',
  });
}

export function saveAssignmentRemote(
  assignmentId: string,
  response: string
): Promise<RemoteLearningProgress | null> {
  return learningMutation(`/api/v1/learning/assignments/${encodeURIComponent(assignmentId)}`, {
    method: 'PUT',
    body: JSON.stringify({ response }),
  });
}

export function setActivePlatformRemote(
  platform: string
): Promise<RemoteLearningProgress | null> {
  return learningMutation('/api/v1/learning/platform', {
    method: 'PUT',
    body: JSON.stringify({ platform }),
  });
}

export interface OutcomeLogInput {
  platform: string;
  note: string;
  linkClicks: number;
  inquiries: number;
  leads: number;
  sales: number;
}

export async function logOutcomeRemote(
  entry: OutcomeLogInput
): Promise<RemoteOutcomeLog | null> {
  const response = await apiFetch('/api/v1/learning/outcomes', {
    method: 'POST',
    body: JSON.stringify(entry),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw await toApiError(response);
  return ((await response.json()) as { outcome: RemoteOutcomeLog }).outcome;
}

export function importLearningSnapshot(snapshot: {
  completedLessonIds: string[];
  completedChecklistIds: string[];
  completedActivityIds: string[];
  assignmentResponses: Record<string, string>;
  addedPlatforms: string[];
  activePlatform?: string;
}): Promise<RemoteLearningProgress | null> {
  return learningMutation('/api/v1/learning/import', {
    method: 'POST',
    body: JSON.stringify(snapshot),
  });
}

export async function clearLearningProgressRemote(): Promise<void> {
  const response = await apiFetch('/api/v1/learning/progress', { method: 'DELETE' });
  if (!response.ok && response.status !== 401) throw await toApiError(response);
}
