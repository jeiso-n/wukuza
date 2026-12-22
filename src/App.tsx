import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import { AiCoachView } from './components/AiCoachView';
import { AnalyticsView } from './components/AnalyticsView';
import { DiscoverHubView } from './components/DiscoverHubView';
import { FindExpertsView } from './components/FindExpertsView';
import { WukuzaLogo } from './components/WukuzaLogo';
import { ThemeToggle } from './components/ThemeToggle';
import { LearnView } from './components/LearnView';
import { MyGrowthView } from './components/MyGrowthView';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { KUZAVANE_NAV_ITEMS, Sidebar } from './components/Sidebar';
import { WelcomeIntroView } from './components/WelcomeIntroView';
import { KuzavaneProvider, useKuzavane } from './context/KuzavaneContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthView } from './components/AuthView';
import { getCountryByCode } from './data/monetizationData';
import type { AiRequestMode } from './lib/aiClient';
import type { DiscoverSubTab, NavSection } from './types/kuzavane';

const PAGE_TITLES: Record<NavSection, { title: string; subtitle: string }> = {
  home: {
    title: 'Home',
    subtitle: 'Your personalized direction, next milestone, and verified regional examples.',
  },
  learn: {
    title: 'Learn',
    subtitle: 'Interactive 8-stage roadmap with personalized challenges, practical tasks, and real guides.',
  },
  discover: {
    title: 'Discover',
    subtitle: 'Country-aware monetization rules, niche clarity, and verified success stories.',
  },
  connections: {
    title: 'Connections',
    subtitle: 'Collaborate with skilled people, creators, and businesses — plus open opportunities & workspace.',
  },
  progress: {
    title: 'My Progress',
    subtitle: 'XP milestones, real business outcomes, and transparent attention-vs-outcome tracking.',
  },
  ai_coach: {
    title: 'Viany · AI Coach',
    subtitle: 'Contextual platform, pathway, niche, and lesson guidance grounded in your country and goals.',
  },
  profile: {
    title: 'Profile & Settings',
    subtitle: 'Update your country, field, goal, pathway, and available equipment.',
  },
};

function KuzavaneShell() {
  const {
    state,
    toast,
    dismissToast,
  } = useKuzavane();

  const [entryScreen, setEntryScreen] = useState<'welcome' | 'onboarding' | 'app'>(() =>
    state.onboarding.completed ? 'app' : 'welcome'
  );
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Deep-link state between views
  const [learnTarget, setLearnTarget] = useState<{ levelId?: string; lessonId?: string }>({});
  const [discoverTab, setDiscoverTab] = useState<DiscoverSubTab>('platforms');
  const [connectionsEntityId, setConnectionsEntityId] = useState<string | undefined>(undefined);
  const [aiLaunchState, setAiLaunchState] = useState<{
    mode: AiRequestMode;
    prompt?: string;
    lessonContext?: {
      stageTitle: string;
      lessonTitle: string;
      lessonSummary: string;
    } | null;
  }>({ mode: 'coach' });

  // Sync entry screen when onboarding completes or resets
  useEffect(() => {
    if (state.onboarding.completed && entryScreen === 'onboarding') {
      setEntryScreen('app');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (!state.onboarding.completed && entryScreen === 'app') {
      setEntryScreen('onboarding');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [state.onboarding.completed, entryScreen]);

  // Reset scroll position when switching top-level screens or app sections
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [entryScreen, activeSection]);

  const handleNavigate = (
    section: NavSection,
    entityId?: string,
    nextDiscoverTab?: DiscoverSubTab
  ) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    if (section === 'discover' && nextDiscoverTab) {
      setDiscoverTab(nextDiscoverTab);
    }
    if (section === 'connections') {
      setConnectionsEntityId(entityId);
    }
  };

  const handleContinueLearning = (levelId?: string, lessonId?: string) => {
    setLearnTarget({ levelId, lessonId });
    setActiveSection('learn');
    setMobileMenuOpen(false);
  };

  const handleOpenAiCoach = (prompt?: string) => {
    setAiLaunchState({
      mode: 'coach',
      prompt: prompt ?? '',
      lessonContext: null,
    });
    setActiveSection('ai_coach');
    setMobileMenuOpen(false);
  };

  const handleOpenAiNicheGuidance = () => {
    setAiLaunchState({
      mode: 'niche_guidance',
      prompt:
        'Suggest 3 realistic niche angles that match my field, country, equipment, and preferred face/faceless approach.',
      lessonContext: null,
    });
    setActiveSection('ai_coach');
    setMobileMenuOpen(false);
  };

  const handleAskAiAboutLesson = (lessonCtx: {
    stageTitle: string;
    lessonTitle: string;
    lessonSummary: string;
  }) => {
    setAiLaunchState({
      mode: 'lesson_help',
      prompt: `Explain "${lessonCtx.lessonTitle}" simply and give me one practical action I can apply this week.`,
      lessonContext: lessonCtx,
    });
    setActiveSection('ai_coach');
    setMobileMenuOpen(false);
  };

  const country = getCountryByCode(state.onboarding.countryCode);

  if (entryScreen === 'welcome') {
    return (
      <WelcomeIntroView
        isReturningUser={state.onboarding.completed}
        onStartJourney={() => setEntryScreen('onboarding')}
        onReturnToDashboard={() => setEntryScreen('app')}
      />
    );
  }

  if (entryScreen === 'onboarding') {
    return (
      <OnboardingFlow
        onBackToIntro={() => setEntryScreen('welcome')}
      />
    );
  }

  const pageMeta = PAGE_TITLES[activeSection];

  return (
    <div
      className="flex min-h-screen"
      style={{ background: 'var(--bg)', color: 'var(--ink)' }}
    >
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(section) => handleNavigate(section)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Editorial Top Header */}
        <header
          className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b px-4 sm:px-7 backdrop-blur-md"
          style={{
            background: 'color-mix(in srgb, var(--bg) 88%, transparent)',
            borderColor: 'var(--line)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="kz-icon-btn lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="lg:hidden">
              <WukuzaLogo size={28} showWordmark={false} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-display text-[17px] font-bold tracking-tight sm:text-[19px]">
                  {pageMeta.title}
                </h1>
                <span
                  className="hidden sm:inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                  style={{
                    borderColor: 'var(--line)',
                    background: 'var(--surface)',
                    color: 'var(--muted)',
                  }}
                >
                  {country.name} · {state.activePlatform}
                </span>
              </div>
              <p
                className="hidden truncate text-[12px] md:block"
                style={{ color: 'var(--muted)' }}
              >
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            {activeSection !== 'ai_coach' && (
              <button
                type="button"
                onClick={() => handleOpenAiCoach()}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer"
                style={{
                  borderColor: 'var(--line)',
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                Ask Viany
              </button>
            )}
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 pb-24 sm:px-7 sm:py-8 lg:pb-12">
          {activeSection === 'home' && (
            <MyGrowthView
              onNavigate={handleNavigate}
              onContinueLearning={handleContinueLearning}
              onOpenAiCoach={handleOpenAiCoach}
            />
          )}

          {activeSection === 'learn' && (
            <LearnView
              initialLevelId={learnTarget.levelId}
              initialLessonId={learnTarget.lessonId}
              onNavigate={handleNavigate}
              onAskAiAboutLesson={handleAskAiAboutLesson}
            />
          )}

          {activeSection === 'discover' && (
            <DiscoverHubView
              initialTab={discoverTab}
              onNavigate={handleNavigate}
              onOpenAiNicheGuidance={handleOpenAiNicheGuidance}
            />
          )}

          {activeSection === 'connections' && (
            <FindExpertsView
              onNavigate={(section, entityId) => handleNavigate(section, entityId)}
              initialEntityId={connectionsEntityId}
            />
          )}

          {activeSection === 'progress' && <AnalyticsView />}

          {activeSection === 'ai_coach' && (
            <AiCoachView
              key={`${aiLaunchState.mode}-${aiLaunchState.prompt ?? ''}-${aiLaunchState.lessonContext?.lessonTitle ?? ''}`}
              initialMode={aiLaunchState.mode}
              initialPrompt={aiLaunchState.prompt}
              lessonContext={aiLaunchState.lessonContext}
              onClearLessonContext={() =>
                setAiLaunchState((prev) => ({ ...prev, lessonContext: null }))
              }
            />
          )}

          {activeSection === 'profile' && <ProfileSettingsView />}
        </main>
      </div>

      {/* Subtle Floating Viany Assistant Button (Mobile only, above bottom footer) */}
      {activeSection !== 'ai_coach' && (
        <button
          type="button"
          onClick={() => handleOpenAiCoach()}
          aria-label="Ask Viany"
          title="Ask Viany"
          className="fixed bottom-[76px] right-4 z-30 inline-grid h-[46px] w-[46px] place-items-center rounded-full border backdrop-blur-md transition-transform active:scale-95 cursor-pointer lg:hidden"
          style={{
            background: 'color-mix(in srgb, var(--surface) 92%, transparent)',
            borderColor: 'var(--line-strong)',
            color: 'var(--accent)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <Sparkles className="h-[19px] w-[19px]" />
        </button>
      )}

      {/* Mobile Bottom Navigation Bar (5 core tabs — Viany lives in floating FAB above) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t px-2 lg:hidden backdrop-blur-md"
        style={{
          background: 'color-mix(in srgb, var(--surface) 95%, transparent)',
          borderColor: 'var(--line)',
        }}
      >
        {KUZAVANE_NAV_ITEMS.filter(
          (item) => item.id !== 'ai_coach' && item.id !== 'profile'
        ).map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-colors cursor-pointer"
              style={{ color: active ? 'var(--accent)' : 'var(--muted)' }}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[132px] right-4 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg lg:bottom-6 lg:right-6"
          style={{
            background: 'var(--dark-card)',
            borderColor: 'var(--on-dark-line)',
            color: 'var(--on-dark)',
          }}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--lime)' }} />
          <span className="leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="ml-1 rounded-full p-1 text-white/60 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

function AuthGate() {
  const { status, user } = useAuth();

  if (status === 'loading') {
    return (
      <div
        className="flex min-h-screen items-center justify-center gap-2 text-sm"
        style={{ background: 'var(--bg)', color: 'var(--muted)' }}
      >
        <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--accent)' }} />
        Checking your session...
      </div>
    );
  }

  if (status === 'anonymous' || !user) {
    return <AuthView />;
  }

  return (
    <KuzavaneProvider userId={user.id}>
      <KuzavaneShell />
    </KuzavaneProvider>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
