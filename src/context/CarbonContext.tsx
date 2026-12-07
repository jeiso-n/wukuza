import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ActiveRolePerspective,
  CampaignResultEntry,
  CarbonState,
  GrowthIndexWeights,
  ManualOutcomeLog,
  OnboardingProfile,
  Opportunity,
  OpportunityApplication,
  SocialPlatform,
} from '../types/carbon';
import { createInitialCarbonState } from '../data/seedData';
import {
  calculateGrowthIndex,
  computeLearningPathProgress,
  DEFAULT_GROWTH_WEIGHTS,
  normalizeWeights,
} from '../lib/carbonEngine';

const STORAGE_KEY = 'carbon_prototype_state_v2';

interface ToastMessage {
  id: string;
  text: string;
}

interface CarbonContextValue {
  state: CarbonState;
  growthIndex: ReturnType<typeof calculateGrowthIndex>;
  learningProgress: ReturnType<typeof computeLearningPathProgress>;
  toast: ToastMessage | null;
  dismissToast: () => void;
  completeOnboarding: (profile: OnboardingProfile) => void;
  skipToDemoProfile: () => void;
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
  toggleDemoChannelConnection: (channelId: string) => void;
  updateGrowthWeight: (key: keyof GrowthIndexWeights, value: number) => void;
  resetGrowthWeights: () => void;
  setSimulateInsufficientData: (val: boolean) => void;
  resetDemoData: () => void;
}

const CarbonContext = createContext<CarbonContextValue | null>(null);

function loadInitialState(): CarbonState {
  if (typeof window === 'undefined') return createInitialCarbonState({ onboardingCompleted: false });
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialCarbonState({ onboardingCompleted: false });
    const parsed = JSON.parse(raw) as Partial<CarbonState>;
    const fallback = createInitialCarbonState({ onboardingCompleted: false });
    return {
      ...fallback,
      ...parsed,
      onboarding: {
        ...fallback.onboarding,
        ...(parsed.onboarding ?? {}),
        equipment: {
          ...fallback.onboarding.equipment,
          ...(parsed.onboarding?.equipment ?? {}),
        },
      },
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : fallback.profiles,
      opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : fallback.opportunities,
      collaborations: Array.isArray(parsed.collaborations) ? parsed.collaborations : fallback.collaborations,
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
    return createInitialCarbonState({ onboardingCompleted: false });
  }
}

export function CarbonProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CarbonState>(loadInitialState);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in sandboxed iframes
    }
  }, [state]);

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

  const value: CarbonContextValue = {
    state,
    growthIndex,
    learningProgress,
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
      showToast(`Personalized ${profile.primaryPlatform} learning path ready!`);
    },
    skipToDemoProfile: () => {
      const demo = createInitialCarbonState({ onboardingCompleted: true });
      setState(demo);
      showToast('Loaded Uganda YouTube learner demo profile');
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
      showToast('Saved practical assignment response');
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
            ? `Saved ${targetName} to your expert contacts (Demo)`
            : `Removed ${targetName} from contacts`
        );
      }
    },
    publishOpportunity: (opp) => {
      const created: Opportunity = {
        ...opp,
        id: `opp-${Date.now()}`,
        ownerId: 'prof-kato',
        ownerName: state.onboarding.displayName || 'CARBON Learner',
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
      showToast('Proposal submitted (Demo)');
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
                    return { ...step, status: 'completed', completedDate: step.completedDate ?? 'Dec 06' };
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
        date: 'Dec 06',
      };
      setState((prev) => ({
        ...prev,
        collaborations: prev.collaborations.map((collab) =>
          collab.id === collaborationId
            ? { ...collab, results: [entry, ...collab.results] }
            : collab
        ),
      }));
      showToast('Campaign result logged (Demo)');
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
    toggleDemoChannelConnection: (channelId) => {
      let msg = '';
      setState((prev) => ({
        ...prev,
        channels: prev.channels.map((ch) => {
          if (ch.id !== channelId) return ch;
          if (ch.connectionState === 'Connection planned') {
            msg = `${ch.platform} official OAuth integration is planned (Milestone 3).`;
            return ch;
          }
          const nextState = ch.connectionState === 'Demo data' ? 'Not connected' : 'Demo data';
          msg =
            nextState === 'Demo data'
              ? `${ch.platform} previewing Demo data (no external OAuth connected)`
              : `${ch.platform} disconnected from demo preview`;
          return { ...ch, connectionState: nextState };
        }),
      }));
      if (msg) showToast(msg);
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
    resetDemoData: () => {
      const fresh = createInitialCarbonState({ onboardingCompleted: true });
      setState(fresh);
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
      showToast('Reset to seeded Uganda demo profile');
    },
  };

  return <CarbonContext.Provider value={value}>{children}</CarbonContext.Provider>;
}

export function useCarbon() {
  const ctx = useContext(CarbonContext);
  if (!ctx) throw new Error('useCarbon must be used within CarbonProvider');
  return ctx;
}
