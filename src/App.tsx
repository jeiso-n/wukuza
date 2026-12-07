import { useLayoutEffect, useState } from 'react';
import { BookOpen, Menu, X } from 'lucide-react';
import { CarbonProvider, useCarbon } from './context/CarbonContext';
import { AnalyticsView } from './components/AnalyticsView';
import { FindExpertsView } from './components/FindExpertsView';
import { LearnView } from './components/LearnView';
import { MyGrowthView } from './components/MyGrowthView';
import { MyPlatformsView } from './components/MyPlatformsView';
import { NicheDiscoveryView } from './components/NicheDiscoveryView';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { Sidebar } from './components/Sidebar';
import { SuccessStoriesView } from './components/SuccessStoriesView';
import { WelcomeIntroView } from './components/WelcomeIntroView';
import { CarbonLogo } from './components/CarbonLogo';
import { getCountryByCode } from './data/monetizationData';
import type { NavSection } from './types/carbon';

const SECTION_LABELS: Record<NavSection, string> = {
  my_growth: 'My Growth',
  learn: 'Learn',
  niche: 'Discover Your Niche',
  stories: 'Success Stories',
  platforms: 'My Platforms',
  analytics: 'Progress & Analytics',
  experts: 'Find Experts',
  settings: 'Profile & Settings',
};

function CarbonShell() {
  const {
    state,
    learningProgress,
    toast,
    dismissToast,
    skipToDemoProfile,
    restartOnboarding,
  } = useCarbon();
  const [entryScreen, setEntryScreen] = useState<'intro' | 'onboarding'>('intro');
  const [revisitingIntro, setRevisitingIntro] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSection>('my_growth');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [learnJumpTarget, setLearnJumpTarget] = useState<{
    levelId?: string;
    lessonId?: string;
  }>({});
  const [expertEntityId, setExpertEntityId] = useState<string | undefined>(undefined);

  useLayoutEffect(() => {
    const resetTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    resetTop();
    const rafId = window.requestAnimationFrame(resetTop);
    return () => window.cancelAnimationFrame(rafId);
  }, [entryScreen, revisitingIntro, state.onboarding.completed, activeSection]);

  const renderToast = () =>
    toast ? (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg border border-[#22D399]/40 bg-[#12161C] px-4 py-3 text-xs font-medium text-[#F1F5F9] shadow-lg"
      >
        <span>{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    ) : null;

  // Returning user revisiting the Introduction screen from Settings
  if (state.onboarding.completed && revisitingIntro) {
    return (
      <>
        <WelcomeIntroView
          isReturningUser={true}
          onStartJourney={() => {
            setRevisitingIntro(false);
            setEntryScreen('onboarding');
            restartOnboarding();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSkipToDemo={() => setRevisitingIntro(false)}
          onReturnToDashboard={() => {
            setRevisitingIntro(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
        {renderToast()}
      </>
    );
  }

  // First-time visitor experience: Introduction Start Screen -> Onboarding Flow
  if (!state.onboarding.completed) {
    return (
      <>
        {entryScreen === 'intro' ? (
          <WelcomeIntroView
            isReturningUser={false}
            onStartJourney={() => {
              setEntryScreen('onboarding');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSkipToDemo={skipToDemoProfile}
            onReturnToDashboard={skipToDemoProfile}
          />
        ) : (
          <OnboardingFlow
            onBackToIntro={() => {
              setEntryScreen('intro');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
        {renderToast()}
      </>
    );
  }

  const country = getCountryByCode(state.onboarding.countryCode);

  const handleNavigate = (section: NavSection, entityId?: string) => {
    setActiveSection(section);
    if (section === 'experts') {
      setExpertEntityId(entityId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueLearning = (levelId?: string, lessonId?: string) => {
    setLearnJumpTarget({
      levelId: levelId ?? learningProgress.nextLesson?.level.id ?? learningProgress.currentLevel.id,
      lessonId: lessonId ?? learningProgress.nextLesson?.lesson.id,
    });
    setActiveSection('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-[#0B0E11] text-[#F1F5F9]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => handleNavigate(sec)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenOnboarding={() => {
          setEntryScreen('onboarding');
          restartOnboarding();
        }}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Single-row Top Bar with Continue learning primary action */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#232B36] bg-[#0B0E11]/95 backdrop-blur px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#94A3B8] hover:bg-[#171D25] hover:text-[#F1F5F9] lg:hidden shrink-0 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <CarbonLogo size={22} className="lg:hidden" />
              <span className="font-display font-semibold text-[#94A3B8] hidden sm:inline whitespace-nowrap">
                CARBON
              </span>
              <span className="text-[#475569] hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-[#F1F5F9] truncate">
                {SECTION_LABELS[activeSection]}
              </span>
              <span className="hidden md:inline text-xs text-[#6B7280] whitespace-nowrap">
                · {country.name} · {state.activePlatform}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleContinueLearning()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#22D399] px-3.5 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Continue learning</span>
          </button>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'my_growth' && (
            <MyGrowthView
              onNavigate={handleNavigate}
              onContinueLearning={handleContinueLearning}
            />
          )}
          {activeSection === 'learn' && (
            <LearnView
              initialLevelId={learnJumpTarget.levelId}
              initialLessonId={learnJumpTarget.lessonId}
              onNavigate={handleNavigate}
            />
          )}
          {activeSection === 'niche' && <NicheDiscoveryView onNavigate={handleNavigate} />}
          {activeSection === 'stories' && <SuccessStoriesView />}
          {activeSection === 'platforms' && <MyPlatformsView onNavigate={handleNavigate} />}
          {activeSection === 'analytics' && <AnalyticsView />}
          {activeSection === 'experts' && (
            <FindExpertsView onNavigate={handleNavigate} initialEntityId={expertEntityId} />
          )}
          {activeSection === 'settings' && (
            <ProfileSettingsView
              onRevisitIntro={() => {
                setRevisitingIntro(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onRestartOnboarding={() => {
                setEntryScreen('onboarding');
                restartOnboarding();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </main>

        <footer className="border-t border-[#232B36] px-4 sm:px-6 lg:px-8 py-4 text-xs text-[#64748B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>CARBON — Build it. Show it. Grow it. · Social Media &amp; Digital Business Education</span>
          <span>Browser-local demo · Huawei openGauss SQL schema (001 + 002) ready</span>
        </footer>
      </div>

      {renderToast()}
    </div>
  );
}

export default function App() {
  return (
    <CarbonProvider>
      <CarbonShell />
    </CarbonProvider>
  );
}
