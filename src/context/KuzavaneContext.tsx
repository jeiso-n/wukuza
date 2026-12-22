import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActiveRolePerspective,
  CampaignResultEntry,
  GrowthIndexWeights,
  KuzavaneState,
  ManualOutcomeLog,
  OnboardingProfile,
  Opportunity,
  OpportunityApplication,
  SocialPlatform,
} from '../types/kuzavane';
import { createInitialKuzavaneState } from '../data/seedData';
import {
  calculateGrowthIndex,
  computeLearningPathProgress,
  DEFAULT_GROWTH_WEIGHTS,
  normalizeWeights,
} from '../lib/kuzavaneEngine';
import {
  applyCloudOpportunity,
  AUTH_TOKEN_STORAGE_KEY,
  fetchBackendHealth,
  fetchCloudState,
  fetchMeRequest,
  loginRequest,
  logoutRequest,
  postCloudOpportunity,
  postCloudOutcome,
  registerRequest,
  saveCloudState,
  setStoredToken,
  type BackendUser,
  type SyncedStateDto,
} from '../lib/backendClient';

export const WUKUZA_STORAGE_KEY = 'wukuza_state_v1';
export const KUZAVANE_STORAGE_KEY = WUKUZA_STORAGE_KEY;
export const LEGACY_KUZAVANE_STORAGE_KEY = 'kuzavane_state_v1';
export const LEGACY_CARBON_STORAGE_KEY = 'carbon_prototype_state_v2';

export type CloudSyncStatus = 'local_only' | 'syncing' | 'synced' | 'offline';

interface ToastMessage {
  id: string;
  text: string;
}

interface KuzavaneContextValue {
  state: KuzavaneState;
  growthIndex: ReturnType<typeof calculateGrowthIndex>;
  learningProgress: ReturnType<typeof computeLearningPathProgress>;
  totalXp: number;
  toast: ToastMessage | null;
  authUser: BackendUser | null;
  syncStatus: CloudSyncStatus;
  backendEngine: string | null;
  lastSyncedAt: string | null;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  registerAccount: (params: {
    email: string;
    password: string;
    displayName: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  signInJudgeDemo: () => Promise<{ ok: boolean; message?: string }>;
  signOut: () => Promise<void>;
  syncProgressToCloud: () => Promise<void>;
  dismissToast: () => void;
  completeOnboarding: (profile: OnboardingProfile) => void;
  restartOnboarding: () => void;
  updateOnboardingProfile: (patch: Partial<OnboardingProfile>) => void;
  setActivePlatform: (platform: SocialPlatform) => void;
  addSecondaryPlatform: (platform: SocialPlatform) => void;
  saveAssignmentResponse: (assignmentId: string, response: string) => void;
  saveSelectedNiche: (niche: { title: string; angle: string; audience: string }) => void;
  addManualOutcomeLog: (entry: Omit<ManualOutcomeLog, 'id' | 'date'>) => void;
  setActivePerspective: (perspective: ActiveRolePerspective) => void;
  toggleConnectProfile: (profileId: string) => void;
  publishOpportunity: (
    opp: Omit<
      Opportunity,
      'id' | 'ownerId' | 'ownerName' | 'ownerLocation' | 'status' | 'createdAt' | 'applications'
    >
  ) => void;
  expressInterest: (
    opportunityId: string,
    application: Omit<OpportunityApplication, 'id' | 'submittedAt'>
  ) => void;
  toggleDeliverable: (collaborationId: string, deliverableId: string) => void;
  advanceWorkflowStep: (collaborationId: string, stepNumber: number) => void;
  addCampaignResult: (
    collaborationId: string,
    result: Omit<CampaignResultEntry, 'id' | 'date'>
  ) => void;
  toggleLessonComplete: (lessonId: string) => void;
  toggleChecklistItem: (checklistId: string) => void;
  markActivityComplete: (activityId: string) => void;
  updateGrowthWeight: (key: keyof GrowthIndexWeights, value: number) => void;
  resetGrowthWeights: () => void;
  setSimulateInsufficientData: (val: boolean) => void;
  resetProgress: () => void;
}

const KuzavaneContext = createContext<KuzavaneContextValue | null>(null);

/**
 * Safely hydrates persisted WUKUZA state and migrates legacy
 * `kuzavane_state_v1` / `carbon_prototype_state_v2` data without losing user progress.
 */
export function hydrateStateFromStorage(raw: string | null): KuzavaneState {
  const fallback = createInitialKuzavaneState({ onboardingCompleted: false });
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<KuzavaneState>;
    return {
      ...fallback,
      ...parsed,
      onboarding: {
        ...fallback.onboarding,
        ...(parsed.onboarding ?? {}),
        selectedField: parsed.onboarding?.selectedField ?? fallback.onboarding.selectedField,
        participationPathway:
          parsed.onboarding?.participationPathway ?? fallback.onboarding.participationPathway,
        equipment: {
          ...fallback.onboarding.equipment,
          ...(parsed.onboarding?.equipment ?? {}),
        },
      },
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : fallback.profiles,
      opportunities: Array.isArray(parsed.opportunities)
        ? parsed.opportunities
        : fallback.opportunities,
      collaborations: Array.isArray(parsed.collaborations)
        ? parsed.collaborations
        : fallback.collaborations,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : fallback.completedLessonIds,
      completedChecklistIds: Array.isArray(parsed.completedChecklistIds)
        ? parsed.completedChecklistIds
        : fallback.completedChecklistIds,
      completedActivityIds: Array.isArray(parsed.completedActivityIds)
        ? parsed.completedActivityIds
        : fallback.completedActivityIds,
      assignmentResponses: parsed.assignmentResponses ?? fallback.assignmentResponses,
      manualOutcomeLogs: Array.isArray(parsed.manualOutcomeLogs)
        ? parsed.manualOutcomeLogs
        : fallback.manualOutcomeLogs,
      channels: Array.isArray(parsed.channels) ? parsed.channels : fallback.channels,
      growthWeights: parsed.growthWeights ?? fallback.growthWeights,
    };
  } catch {
    return fallback;
  }
}

function loadInitialState(): KuzavaneState {
  if (typeof window === 'undefined') {
    return createInitialKuzavaneState({ onboardingCompleted: false });
  }
  try {
    const currentRaw = window.localStorage.getItem(WUKUZA_STORAGE_KEY);
    if (currentRaw) return hydrateStateFromStorage(currentRaw);

    // Safe one-time migration from legacy KUZAVANE or CARBON localStorage keys
    const legacyRaw =
      window.localStorage.getItem(LEGACY_KUZAVANE_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_CARBON_STORAGE_KEY);
    if (legacyRaw) {
      const migrated = hydrateStateFromStorage(legacyRaw);
      window.localStorage.setItem(WUKUZA_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
    return createInitialKuzavaneState({ onboardingCompleted: false });
  } catch {
    return createInitialKuzavaneState({ onboardingCompleted: false });
  }
}

function buildSyncPayload(s: KuzavaneState): Partial<SyncedStateDto> {
  return {
    onboarding: s.onboarding,
    activePlatform: s.activePlatform,
    activePerspective: s.activePerspective,
    completedLessonIds: s.completedLessonIds,
    completedChecklistIds: s.completedChecklistIds,
    completedActivityIds: s.completedActivityIds,
    assignmentResponses: s.assignmentResponses,
    connectedProfileIds: s.profiles.filter((p) => p.connected).map((p) => p.id),
    growthWeights: s.growthWeights,
    simulateInsufficientData: s.simulateInsufficientData,
  };
}

export function KuzavaneProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<KuzavaneState>(loadInitialState);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [authUser, setAuthUser] = useState<BackendUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('local_only');
  const [backendEngine, setBackendEngine] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const skipNextAutoSyncRef = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(WUKUZA_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [state]);

  const showToast = useCallback((text: string) => {
    const id = `${Date.now()}`;
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const applyCloudState = useCallback(
    (cloud: SyncedStateDto, cloudOutcomes?: ManualOutcomeLog[]) => {
      skipNextAutoSyncRef.current = true;
      setState((prev) => ({
        ...prev,
        onboarding: {
          ...prev.onboarding,
          ...cloud.onboarding,
          equipment: {
            ...prev.onboarding.equipment,
            ...(cloud.onboarding.equipment ?? {}),
          },
        },
        activePlatform: cloud.activePlatform ?? prev.activePlatform,
        activePerspective: cloud.activePerspective ?? prev.activePerspective,
        completedLessonIds: cloud.completedLessonIds ?? prev.completedLessonIds,
        completedChecklistIds: cloud.completedChecklistIds ?? prev.completedChecklistIds,
        completedActivityIds: cloud.completedActivityIds ?? prev.completedActivityIds,
        assignmentResponses: cloud.assignmentResponses ?? prev.assignmentResponses,
        growthWeights: cloud.growthWeights ?? prev.growthWeights,
        simulateInsufficientData: cloud.simulateInsufficientData ?? prev.simulateInsufficientData,
        profiles: prev.profiles.map((p) => ({
          ...p,
          connected: cloud.connectedProfileIds.includes(p.id),
        })),
        manualOutcomeLogs:
          cloudOutcomes && cloudOutcomes.length > 0 ? cloudOutcomes : prev.manualOutcomeLogs,
      }));
      setLastSyncedAt(cloud.updatedAt ?? new Date().toISOString());
    },
    []
  );

  // Detect Huawei-aligned backend engine & restore persisted session if present
  useEffect(() => {
    let active = true;
    (async () => {
      const health = await fetchBackendHealth();
      if (!active) return;
      if (!health.ok) {
        setSyncStatus('offline');
        setBackendEngine(null);
        return;
      }
      setBackendEngine(health.data.database.engine);

      const hasToken =
        typeof window !== 'undefined' && Boolean(window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY));
      if (!hasToken) {
        setSyncStatus('local_only');
        return;
      }

      const me = await fetchMeRequest();
      if (!active) return;
      if (!me.ok) {
        setStoredToken(null);
        setAuthUser(null);
        setSyncStatus('local_only');
        return;
      }

      setAuthUser(me.data.user);
      const cloudRes = await fetchCloudState();
      if (!active) return;
      if (cloudRes.ok) {
        applyCloudState(cloudRes.data.state, cloudRes.data.manualOutcomeLogs);
        setSyncStatus('synced');
      }
    })();
    return () => {
      active = false;
    };
  }, [applyCloudState]);

  // Debounced background persistence to openGauss / SQLite mirror when signed in
  useEffect(() => {
    if (!authUser) return;
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }
    const timer = window.setTimeout(async () => {
      setSyncStatus('syncing');
      const res = await saveCloudState(buildSyncPayload(state));
      if (res.ok) {
        setSyncStatus('synced');
        setLastSyncedAt(res.data.state.updatedAt ?? new Date().toISOString());
      } else {
        setSyncStatus(res.status === 0 ? 'offline' : 'local_only');
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [authUser, state]);

  const syncProgressToCloud = useCallback(async () => {
    if (!authUser) return;
    setSyncStatus('syncing');
    const res = await saveCloudState(buildSyncPayload(state));
    if (res.ok) {
      setSyncStatus('synced');
      setLastSyncedAt(res.data.state.updatedAt ?? new Date().toISOString());
      showToast('Synced progress to WUKUZA cloud database');
    } else {
      setSyncStatus(res.status === 0 ? 'offline' : 'local_only');
      showToast(res.message);
    }
  }, [authUser, state, showToast]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const res = await loginRequest(email, password);
      if (!res.ok) {
        return { ok: false, message: res.message };
      }
      setStoredToken(res.data.token);
      setAuthUser(res.data.user);
      const cloudRes = await fetchCloudState();
      if (cloudRes.ok) {
        applyCloudState(cloudRes.data.state, cloudRes.data.manualOutcomeLogs);
      } else {
        applyCloudState(res.data.state);
      }
      setSyncStatus('synced');
      showToast(`Signed in as ${res.data.user.displayName}`);
      return { ok: true };
    },
    [applyCloudState, showToast]
  );

  const registerAccount = useCallback(
    async (params: { email: string; password: string; displayName: string }) => {
      const res = await registerRequest(params);
      if (!res.ok) {
        return { ok: false, message: res.message };
      }
      setStoredToken(res.data.token);
      setAuthUser(res.data.user);
      setSyncStatus('syncing');
      const pushed = await saveCloudState(buildSyncPayload(state));
      if (pushed.ok) {
        setLastSyncedAt(pushed.data.state.updatedAt);
        setSyncStatus('synced');
      } else {
        setSyncStatus('local_only');
      }
      showToast(`Account created for ${res.data.user.displayName}`);
      return { ok: true };
    },
    [state, showToast]
  );

  const signInJudgeDemo = useCallback(
    () => signIn('judge@wukuza.africa', 'WukuzaHuawei2026!'),
    [signIn]
  );

  const signOut = useCallback(async () => {
    await logoutRequest();
    setStoredToken(null);
    setAuthUser(null);
    setSyncStatus('local_only');
    showToast('Signed out — local progress preserved');
  }, [showToast]);

  const growthIndex = useMemo(
    () =>
      calculateGrowthIndex(
        state.channels,
        state.collaborations,
        state.growthWeights,
        state.simulateInsufficientData
      ),
    [state.channels, state.collaborations, state.growthWeights, state.simulateInsufficientData]
  );

  const learningProgress = useMemo(
    () =>
      computeLearningPathProgress(
        state.activePlatform,
        state.completedLessonIds,
        state.assignmentResponses
      ),
    [state.activePlatform, state.completedLessonIds, state.assignmentResponses]
  );

  const totalXp = useMemo(() => {
    const activityXp = state.completedActivityIds.length * 30;
    const lessonXp = state.completedLessonIds.length * 15;
    const assignmentXp =
      Object.values(state.assignmentResponses).filter((v) => v.trim().length >= 10).length * 25;
    return activityXp + lessonXp + assignmentXp;
  }, [state.completedActivityIds, state.completedLessonIds, state.assignmentResponses]);

  const value: KuzavaneContextValue = {
    state,
    growthIndex,
    learningProgress,
    totalXp,
    toast,
    authUser,
    syncStatus,
    backendEngine,
    lastSyncedAt,
    signIn,
    registerAccount,
    signInJudgeDemo,
    signOut,
    syncProgressToCloud,
    dismissToast: () => setToast(null),
    completeOnboarding: (profile) => {
      const added = profile.addedPlatforms.includes(profile.primaryPlatform)
        ? profile.addedPlatforms
        : [profile.primaryPlatform, ...profile.addedPlatforms];
      setState((prev) => ({
        ...prev,
        onboarding: {
          ...profile,
          addedPlatforms: added,
          completed: true,
        },
        activePlatform: profile.primaryPlatform,
      }));
      showToast(`Your ${profile.primaryPlatform} growth path in WUKUZA is ready!`);
    },
    restartOnboarding: () => {
      setState((prev) => ({
        ...prev,
        onboarding: { ...prev.onboarding, completed: false },
      }));
    },
    updateOnboardingProfile: (patch) => {
      setState((prev) => {
        const nextPrimary = patch.primaryPlatform ?? prev.onboarding.primaryPlatform;
        const baseAdded = patch.addedPlatforms ?? prev.onboarding.addedPlatforms;
        const addedPlatforms = baseAdded.includes(nextPrimary)
          ? baseAdded
          : [nextPrimary, ...baseAdded];
        return {
          ...prev,
          activePlatform: patch.primaryPlatform ? nextPrimary : prev.activePlatform,
          onboarding: {
            ...prev.onboarding,
            ...patch,
            addedPlatforms,
          },
        };
      });
      showToast('Saved profile & learning preferences');
    },
    setActivePlatform: (platform) => {
      setState((prev) => ({
        ...prev,
        activePlatform: platform,
        onboarding: {
          ...prev.onboarding,
          addedPlatforms: prev.onboarding.addedPlatforms.includes(platform)
            ? prev.onboarding.addedPlatforms
            : [...prev.onboarding.addedPlatforms, platform],
        },
      }));
      showToast(`Switched active learning path to ${platform}`);
    },
    addSecondaryPlatform: (platform) => {
      setState((prev) => {
        const already = prev.onboarding.addedPlatforms.includes(platform);
        return {
          ...prev,
          activePlatform: platform,
          onboarding: {
            ...prev.onboarding,
            addedPlatforms: already
              ? prev.onboarding.addedPlatforms
              : [...prev.onboarding.addedPlatforms, platform],
          },
        };
      });
      showToast(`Added ${platform} to your learning platforms — prior progress preserved`);
    },
    saveAssignmentResponse: (assignmentId, response) => {
      setState((prev) => ({
        ...prev,
        assignmentResponses: {
          ...prev.assignmentResponses,
          [assignmentId]: response,
        },
      }));
      showToast('Saved practical reflection & assignment');
    },
    saveSelectedNiche: (niche) => {
      setState((prev) => ({
        ...prev,
        onboarding: {
          ...prev.onboarding,
          selectedNiche: niche,
        },
      }));
      showToast(`Active niche updated: ${niche.title}`);
    },
    addManualOutcomeLog: (entry) => {
      const created: ManualOutcomeLog = {
        ...entry,
        id: `mo-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        manualOutcomeLogs: [created, ...prev.manualOutcomeLogs],
      }));
      if (authUser) {
        void postCloudOutcome(entry);
      }
      showToast('Logged real-world business outcome');
    },
    setActivePerspective: (activePerspective) => {
      setState((prev) => ({ ...prev, activePerspective }));
    },
    toggleConnectProfile: (profileId) => {
      let targetName = '';
      let nowConnected = false;
      setState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => {
          if (p.id !== profileId) return p;
          targetName = p.name;
          nowConnected = !p.connected;
          return { ...p, connected: nowConnected };
        }),
      }));
      if (targetName) {
        showToast(
          nowConnected
            ? `Saved ${targetName} to your connections`
            : `Removed ${targetName} from connections`
        );
      }
    },
    publishOpportunity: (opp) => {
      const created: Opportunity = {
        ...opp,
        id: `opp-${Date.now()}`,
        ownerId: authUser?.id ?? 'prof-kato',
        ownerName: state.onboarding.displayName || authUser?.displayName || 'WUKUZA Member',
        ownerLocation: state.onboarding.countryCode,
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
        applications: [],
      };
      setState((prev) => ({
        ...prev,
        opportunities: [created, ...prev.opportunities],
      }));
      if (authUser) {
        void postCloudOpportunity(opp);
      }
      showToast(`Published brief: "${created.title}"`);
    },
    expressInterest: (opportunityId, application) => {
      const entry: OpportunityApplication = {
        ...application,
        id: `app-${Date.now()}`,
        submittedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((opp) =>
          opp.id === opportunityId
            ? {
                ...opp,
                status: opp.status === 'Open' ? 'In discussion' : opp.status,
                applications: [entry, ...opp.applications],
              }
            : opp
        ),
      }));
      if (authUser) {
        void applyCloudOpportunity(opportunityId, application);
      }
      showToast('Proposal submitted');
    },
    toggleDeliverable: (collaborationId, deliverableId) => {
      setState((prev) => ({
        ...prev,
        collaborations: prev.collaborations.map((collab) =>
          collab.id !== collaborationId
            ? collab
            : {
                ...collab,
                deliverables: collab.deliverables.map((d) =>
                  d.id === deliverableId ? { ...d, completed: !d.completed } : d
                ),
              }
        ),
      }));
    },
    advanceWorkflowStep: (collaborationId, stepNumber) => {
      setState((prev) => ({
        ...prev,
        collaborations: prev.collaborations.map((collab) =>
          collab.id !== collaborationId
            ? collab
            : {
                ...collab,
                workflow: collab.workflow.map((step) => {
                  if (step.stepNumber < stepNumber) {
                    return {
                      ...step,
                      status: 'completed',
                      completedDate: step.completedDate ?? 'Dec 10',
                    };
                  }
                  if (step.stepNumber === stepNumber) {
                    return { ...step, status: 'active' };
                  }
                  return { ...step, status: 'upcoming' };
                }),
              }
        ),
      }));
      showToast(`Updated workspace stage to Step ${stepNumber}`);
    },
    addCampaignResult: (collaborationId, result) => {
      const entry: CampaignResultEntry = {
        ...result,
        id: `res-${Date.now()}`,
        date: 'Dec 10',
      };
      setState((prev) => ({
        ...prev,
        collaborations: prev.collaborations.map((collab) =>
          collab.id === collaborationId
            ? { ...collab, results: [entry, ...collab.results] }
            : collab
        ),
      }));
      showToast('Campaign result logged');
    },
    toggleLessonComplete: (lessonId) => {
      setState((prev) => {
        const exists = prev.completedLessonIds.includes(lessonId);
        return {
          ...prev,
          completedLessonIds: exists
            ? prev.completedLessonIds.filter((id) => id !== lessonId)
            : [...prev.completedLessonIds, lessonId],
        };
      });
    },
    toggleChecklistItem: (checklistId) => {
      setState((prev) => {
        const exists = prev.completedChecklistIds.includes(checklistId);
        return {
          ...prev,
          completedChecklistIds: exists
            ? prev.completedChecklistIds.filter((id) => id !== checklistId)
            : [...prev.completedChecklistIds, checklistId],
        };
      });
    },
    markActivityComplete: (activityId) => {
      setState((prev) => {
        if (prev.completedActivityIds.includes(activityId)) return prev;
        return {
          ...prev,
          completedActivityIds: [...prev.completedActivityIds, activityId],
        };
      });
    },
    updateGrowthWeight: (key, val) => {
      setState((prev) => ({
        ...prev,
        growthWeights: normalizeWeights(prev.growthWeights, key, val),
      }));
    },
    resetGrowthWeights: () => {
      setState((prev) => ({
        ...prev,
        growthWeights: { ...DEFAULT_GROWTH_WEIGHTS },
      }));
      showToast('Restored provisional 35 / 25 / 20 / 20 weights');
    },
    setSimulateInsufficientData: (simulateInsufficientData) => {
      setState((prev) => ({ ...prev, simulateInsufficientData }));
    },
    resetProgress: () => {
      setState(createInitialKuzavaneState({ onboardingCompleted: false }));
      try {
        window.localStorage.removeItem(WUKUZA_STORAGE_KEY);
        window.localStorage.removeItem(LEGACY_KUZAVANE_STORAGE_KEY);
        window.localStorage.removeItem(LEGACY_CARBON_STORAGE_KEY);
      } catch {
        // Ignore
      }
      showToast('Progress reset');
    },
  };

  return <KuzavaneContext.Provider value={value}>{children}</KuzavaneContext.Provider>;
}

export function useKuzavane() {
  const ctx = useContext(KuzavaneContext);
  if (!ctx) throw new Error('useKuzavane must be used within KuzavaneProvider');
  return ctx;
}
