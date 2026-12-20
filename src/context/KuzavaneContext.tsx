import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
  clearLearningProgressRemote,
  completeActivityRemote,
  fetchLearningProgress,
  fetchOnboarding,
  importLearningSnapshot,
  logOutcomeRemote,
  persistOnboarding,
  remoteToLocalOnboarding,
  saveAssignmentRemote,
  setActivePlatformRemote,
  setChecklistCompletedRemote,
  setLessonCompletedRemote,
} from '../lib/authClient';
import { ALL_PLATFORMS } from '../data/monetizationData';
import {
  calculateGrowthIndex,
  computeLearningPathProgress,
  DEFAULT_GROWTH_WEIGHTS,
  normalizeWeights,
} from '../lib/kuzavaneEngine';

export const WUKUZA_STORAGE_KEY = 'wukuza_state_v1';
export const KUZAVANE_STORAGE_KEY = WUKUZA_STORAGE_KEY;
export const LEGACY_KUZAVANE_STORAGE_KEY = 'kuzavane_state_v1';
export const LEGACY_CARBON_STORAGE_KEY = 'carbon_prototype_state_v2';

/** Each authenticated user gets an isolated local cache. */
export function getStorageKey(userId: string | null): string {
  return userId ? `${WUKUZA_STORAGE_KEY}:${userId}` : WUKUZA_STORAGE_KEY;
}

const uniqueValues = <T,>(values: T[]): T[] => [...new Set(values)];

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

function loadInitialState(userId: string | null): KuzavaneState {
  if (typeof window === 'undefined') {
    return createInitialKuzavaneState({ onboardingCompleted: false });
  }
  try {
    const storageKey = getStorageKey(userId);
    const currentRaw = window.localStorage.getItem(storageKey);
    if (currentRaw) return hydrateStateFromStorage(currentRaw);

    // Safe one-time migration from legacy KUZAVANE or CARBON localStorage keys
    const legacyRaw =
      window.localStorage.getItem(LEGACY_KUZAVANE_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_CARBON_STORAGE_KEY) ??
      (userId ? window.localStorage.getItem(WUKUZA_STORAGE_KEY) : null);
    if (legacyRaw) {
      const migrated = hydrateStateFromStorage(legacyRaw);
      window.localStorage.setItem(storageKey, JSON.stringify(migrated));
      return migrated;
    }
    return createInitialKuzavaneState({ onboardingCompleted: false });
  } catch {
    return createInitialKuzavaneState({ onboardingCompleted: false });
  }
}

export function KuzavaneProvider({
  children,
  userId = null,
}: {
  children: React.ReactNode;
  userId?: string | null;
}) {
  const [state, setState] = useState<KuzavaneState>(() => loadInitialState(userId));
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(getStorageKey(userId), JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [state, userId]);

  // Restore saved onboarding from the backend (e.g. new browser or device).
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchOnboarding()
      .then((remote) => {
        if (cancelled || !remote) return;
        setState((prev) => {
          if (prev.onboarding.completed && !remote.completed) return prev;
          const mapped = remoteToLocalOnboarding(remote);
          return {
            ...prev,
            activePlatform: mapped.primaryPlatform ?? prev.activePlatform,
            onboarding: {
              ...prev.onboarding,
              ...mapped,
              displayName: prev.onboarding.displayName,
            },
          };
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Restore server-side learning progress (or import pre-existing local progress once).
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchLearningProgress()
      .then(async (remote) => {
        if (cancelled || !remote) return;
        const remoteHasData =
          remote.completedLessonIds.length +
            remote.completedChecklistIds.length +
            remote.completedActivityIds.length +
            Object.keys(remote.assignmentResponses).length >
          0;
        const localHasData =
          state.completedLessonIds.length +
            state.completedChecklistIds.length +
            state.completedActivityIds.length +
            Object.keys(state.assignmentResponses).length >
          0;

        if (!remoteHasData && localHasData) {
          await importLearningSnapshot({
            completedLessonIds: state.completedLessonIds,
            completedChecklistIds: state.completedChecklistIds,
            completedActivityIds: state.completedActivityIds,
            assignmentResponses: state.assignmentResponses,
            addedPlatforms: state.onboarding.addedPlatforms,
            activePlatform: state.activePlatform,
          }).catch(() => undefined);
          return;
        }
        if (cancelled) return;
        setState((prev) => ({
          ...prev,
          activePlatform:
            remote.activePlatform &&
            ALL_PLATFORMS.includes(remote.activePlatform as (typeof ALL_PLATFORMS)[number])
              ? (remote.activePlatform as (typeof ALL_PLATFORMS)[number])
              : prev.activePlatform,
          completedLessonIds: uniqueValues([
            ...prev.completedLessonIds,
            ...remote.completedLessonIds,
          ]),
          completedChecklistIds: uniqueValues([
            ...prev.completedChecklistIds,
            ...remote.completedChecklistIds,
          ]),
          completedActivityIds: uniqueValues([
            ...prev.completedActivityIds,
            ...remote.completedActivityIds,
          ]),
          assignmentResponses: { ...prev.assignmentResponses, ...remote.assignmentResponses },
          manualOutcomeLogs:
            remote.outcomeLogs.length > 0
              ? remote.outcomeLogs.map((log) => ({
                  ...log,
                  platform: log.platform as (typeof ALL_PLATFORMS)[number],
                }))
              : prev.manualOutcomeLogs,
        }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // Runs once per signed-in user; `state` is the hydrated initial snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Persist onboarding changes for signed-in users (debounced best effort).
  useEffect(() => {
    if (!userId || !state.onboarding.countryCode) return;
    const timer = window.setTimeout(() => {
      void persistOnboarding(state.onboarding).catch(() => undefined);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [state.onboarding, userId]);

  const showToast = (text: string) => {
    const id = `${Date.now()}`;
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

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
      void setActivePlatformRemote(platform).catch(() => undefined);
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
      void setActivePlatformRemote(platform).catch(() => undefined);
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
      void saveAssignmentRemote(assignmentId, response).catch(() => undefined);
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
      void logOutcomeRemote({
        platform: entry.platform,
        note: entry.note,
        linkClicks: entry.linkClicks,
        inquiries: entry.inquiries,
        leads: entry.leads,
        sales: entry.sales,
      }).catch(() => undefined);
      const created: ManualOutcomeLog = {
        ...entry,
        id: `mo-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        manualOutcomeLogs: [created, ...prev.manualOutcomeLogs],
      }));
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
        ownerId: 'prof-kato',
        ownerName: state.onboarding.displayName || 'WUKUZA Member',
        ownerLocation: state.onboarding.countryCode,
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
        applications: [],
      };
      setState((prev) => ({
        ...prev,
        opportunities: [created, ...prev.opportunities],
      }));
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
      const willComplete = !state.completedLessonIds.includes(lessonId);
      void setLessonCompletedRemote(lessonId, willComplete).catch(() => undefined);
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
      const willComplete = !state.completedChecklistIds.includes(checklistId);
      void setChecklistCompletedRemote(checklistId, willComplete).catch(() => undefined);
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
      if (!state.completedActivityIds.includes(activityId)) {
        void completeActivityRemote(activityId).catch(() => undefined);
      }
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
      void clearLearningProgressRemote().catch(() => undefined);
      setState(createInitialKuzavaneState({ onboardingCompleted: false }));
      try {
        window.localStorage.removeItem(getStorageKey(userId));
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
