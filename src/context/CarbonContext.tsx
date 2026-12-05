import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ActiveRolePerspective,
  CampaignResultEntry,
  CarbonState,
  GrowthIndexWeights,
  Opportunity,
  OpportunityApplication,
} from '../types/carbon';
import { createInitialCarbonState, SEED_LESSONS } from '../data/seedData';
import {
  calculateGrowthIndex,
  computeProgression,
  DEFAULT_GROWTH_WEIGHTS,
  normalizeWeights,
} from '../lib/carbonEngine';

const STORAGE_KEY = 'carbon_prototype_state_v1';

interface ToastMessage {
  id: string;
  text: string;
}

interface CarbonContextValue {
  state: CarbonState;
  lessons: typeof SEED_LESSONS;
  growthIndex: ReturnType<typeof calculateGrowthIndex>;
  progression: ReturnType<typeof computeProgression>;
  toast: ToastMessage | null;
  dismissToast: () => void;
  setActivePerspective: (perspective: ActiveRolePerspective) => void;
  toggleConnectProfile: (profileId: string) => void;
  publishOpportunity: (
    opp: Omit<Opportunity, 'id' | 'ownerId' | 'ownerName' | 'ownerLocation' | 'status' | 'createdAt' | 'applications'>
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
  toggleDemoChannelConnection: (channelId: string) => void;
  updateGrowthWeight: (key: keyof GrowthIndexWeights, value: number) => void;
  resetGrowthWeights: () => void;
  setSimulateInsufficientData: (val: boolean) => void;
  resetDemoData: () => void;
}

const CarbonContext = createContext<CarbonContextValue | null>(null);

function loadInitialState(): CarbonState {
  if (typeof window === 'undefined') return createInitialCarbonState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialCarbonState();
    const parsed = JSON.parse(raw) as Partial<CarbonState>;
    const fallback = createInitialCarbonState();
    return {
      activePerspective: parsed.activePerspective ?? fallback.activePerspective,
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : fallback.profiles,
      opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : fallback.opportunities,
      collaborations: Array.isArray(parsed.collaborations) ? parsed.collaborations : fallback.collaborations,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : fallback.completedLessonIds,
      completedChecklistIds: Array.isArray(parsed.completedChecklistIds)
        ? parsed.completedChecklistIds
        : fallback.completedChecklistIds,
      channels: Array.isArray(parsed.channels) ? parsed.channels : fallback.channels,
      growthWeights: parsed.growthWeights ?? fallback.growthWeights,
      simulateInsufficientData: Boolean(parsed.simulateInsufficientData),
    };
  } catch {
    return createInitialCarbonState();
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

  const progression = useMemo(
    () => computeProgression(state, SEED_LESSONS.length),
    [state]
  );

  const value: CarbonContextValue = {
    state,
    lessons: SEED_LESSONS,
    growthIndex,
    progression,
    toast,
    dismissToast: () => setToast(null),
    setActivePerspective: (activePerspective) => {
      setState((prev) => ({ ...prev, activePerspective }));
      showToast(
        activePerspective === 'owner'
          ? 'Switched to Product Owner perspective'
          : 'Switched to Content Creator perspective'
      );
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
            ? `Connected with ${targetName} (Demo)`
            : `Removed connection with ${targetName}`
        );
      }
    },
    publishOpportunity: (opp) => {
      const created: Opportunity = {
        ...opp,
        id: `opp-${Date.now()}`,
        ownerId: 'prof-kato',
        ownerName: 'Kato Ssemwogerere',
        ownerLocation: 'Kampala, Uganda',
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
        applications: [],
      };
      setState((prev) => ({
        ...prev,
        opportunities: [created, ...prev.opportunities],
      }));
      showToast(`Published opportunity: "${created.title}"`);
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
      showToast('Collaboration interest submitted (Demo)');
    },
    toggleDeliverable: (collaborationId, deliverableId) => {
      setState((prev) => ({
        ...prev,
        collaborations: prev.collaborations.map((collab) => {
          if (collab.id !== collaborationId) return collab;
          return {
            ...collab,
            deliverables: collab.deliverables.map((d) =>
              d.id === deliverableId ? { ...d, completed: !d.completed } : d
            ),
          };
        }),
      }));
    },
    advanceWorkflowStep: (collaborationId, stepNumber) => {
      setState((prev) => ({
        ...prev,
        collaborations: prev.collaborations.map((collab) => {
          if (collab.id !== collaborationId) return collab;
          return {
            ...collab,
            workflow: collab.workflow.map((step) => {
              if (step.stepNumber < stepNumber) {
                return { ...step, status: 'completed', completedDate: step.completedDate ?? 'Dec 05' };
              }
              if (step.stepNumber === stepNumber) {
                return { ...step, status: 'active' };
              }
              return { ...step, status: 'upcoming' };
            }),
          };
        }),
      }));
      showToast(`Updated collaboration workflow to Step ${stepNumber}`);
    },
    addCampaignResult: (collaborationId, result) => {
      const entry: CampaignResultEntry = {
        ...result,
        id: `res-${Date.now()}`,
        date: 'Dec 05',
      };
      setState((prev) => ({
        ...prev,
        collaborations: prev.collaborations.map((collab) =>
          collab.id === collaborationId
            ? { ...collab, results: [entry, ...collab.results] }
            : collab
        ),
      }));
      showToast('Campaign result recorded in workspace (Demo)');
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
    toggleDemoChannelConnection: (channelId) => {
      let msg = '';
      setState((prev) => ({
        ...prev,
        channels: prev.channels.map((ch) => {
          if (ch.id !== channelId) return ch;
          if (ch.connectionState === 'Connection planned') {
            msg = `${ch.platform} official integration is planned for Milestone 2`;
            return ch;
          }
          const nextState =
            ch.connectionState === 'Demo connected' ? 'Not connected' : 'Demo connected';
          msg = `${ch.platform} set to "${nextState}" (sample data only)`;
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
      const fresh = createInitialCarbonState();
      setState(fresh);
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
      showToast('Reset prototype to initial seeded demo dataset');
    },
  };

  return <CarbonContext.Provider value={value}>{children}</CarbonContext.Provider>;
}

export function useCarbon() {
  const ctx = useContext(CarbonContext);
  if (!ctx) throw new Error('useCarbon must be used within CarbonProvider');
  return ctx;
}
