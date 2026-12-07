import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  Info,
  Search,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import {
  ALL_PLATFORMS,
  COUNTRIES,
  getCountryByCode,
  getCountryPlatformMonetization,
} from '../data/monetizationData';
import { CARBON_FIELDS, getFieldById } from '../data/fieldsData';
import { PLATFORM_CURRICULA, PLATFORM_GUIDES } from '../data/curriculumData';
import {
  generateNicheSuggestions,
  getMatchedSuccessStories,
  recommendBeginnerTools,
} from '../lib/carbonEngine';
import type {
  ContentProductionPreference,
  EquipmentInventory,
  OnboardingProfile,
  SocialPlatform,
  UserMainObjective,
} from '../types/carbon';
import { PlatformIcon } from './PlatformIcon';
import { StoryMediaHeader } from './StoryMediaHeader';
import { CarbonLogo } from './CarbonLogo';

interface OnboardingFlowProps {
  onBackToIntro?: () => void;
}

const TOTAL_STEPS = 7;

const OBJECTIVES: UserMainObjective[] = [
  'Earn directly from content',
  'Attract customers to an existing business',
  'Find clients for my skills or services',
  'Build a professional reputation',
  'Teach people what I know',
  'Showcase my products',
  'Build an audience around an interest or passion',
  'Explore opportunities before deciding',
];

const LINKEDIN_GOAL_OPTIONS = [
  'Looking for employment or internships',
  'Finding clients for my skills or services',
  'Building a professional reputation',
  'Promoting a business or product (B2B)',
];

const CONTENT_PREFS: {
  id: ContentProductionPreference;
  title: string;
  desc: string;
}[] = [
  {
    id: 'face',
    title: 'Face content',
    desc: 'Comfortable speaking or appearing on camera.',
  },
  {
    id: 'faceless',
    title: 'Faceless content',
    desc: 'Prefer not to show my face (screen demos, animation, hands-on craft, slides, voiceovers).',
  },
  {
    id: 'both',
    title: 'Both face & faceless',
    desc: 'Open to mixing on-camera explanations with screen or overhead demos.',
  },
  {
    id: 'unsure',
    title: 'Not sure yet',
    desc: 'Help me compare both styles before deciding.',
  },
];

const EQUIPMENT_ITEMS: { key: keyof EquipmentInventory; label: string; hint: string }[] = [
  { key: 'smartphone', label: 'Smartphone', hint: 'Enough to start filming & recording today' },
  { key: 'computer', label: 'Computer / Laptop', hint: 'Helpful for screen demos & desktop editors' },
  { key: 'uploadInternet', label: 'Upload-ready internet', hint: 'Wi-Fi or mobile data for publishing' },
  { key: 'microphone', label: 'External microphone', hint: 'Optional — phone mic works to begin' },
  { key: 'lighting', label: 'Lighting equipment', hint: 'Optional — window daylight works great' },
  { key: 'camera', label: 'Dedicated camera', hint: 'Optional — never required for beginners' },
  { key: 'canEditVideos', label: 'I can already edit videos', hint: 'Unchecked = include beginner editing lessons' },
  { key: 'canDesignGraphics', label: 'I can already design graphics', hint: 'Unchecked = include thumbnail basics' },
];

export function OnboardingFlow({ onBackToIntro }: OnboardingFlowProps) {
  const { state, completeOnboarding, skipToDemoProfile } = useCarbon();
  const [step, setStep] = useState<number>(1);
  const [countrySearch, setCountrySearch] = useState('');
  const countryListRef = useRef<HTMLDivElement | null>(null);

  const [draft, setDraft] = useState<OnboardingProfile>({
    ...state.onboarding,
    displayName: state.onboarding.displayName || '',
    countryCode: state.onboarding.countryCode || 'UG',
    primaryPlatform: state.onboarding.primaryPlatform || 'YouTube',
    selectedField: state.onboarding.selectedField || 'technology',
  });

  // Always reset main window scroll and nested country list scroll on every step transition (Back & Continue)
  useLayoutEffect(() => {
    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      if (step === 1 && countryListRef.current) {
        countryListRef.current.scrollTop = 0;
      }
    };
    scrollToTop();
    const rafId = window.requestAnimationFrame(scrollToTop);
    return () => window.cancelAnimationFrame(rafId);
  }, [step]);

  useLayoutEffect(() => {
    if (countryListRef.current) {
      countryListRef.current.scrollTop = 0;
    }
  }, [countrySearch]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const selectedCountry = getCountryByCode(draft.countryCode);

  const matchedStories = useMemo(
    () => getMatchedSuccessStories(draft.countryCode, selectedCountry.name, draft.primaryPlatform, 3),
    [draft.countryCode, selectedCountry.name, draft.primaryPlatform]
  );

  const monetization = useMemo(
    () => getCountryPlatformMonetization(draft.countryCode, draft.primaryPlatform),
    [draft.countryCode, draft.primaryPlatform]
  );

  const recommendedTools = useMemo(
    () => recommendBeginnerTools(draft.equipment, draft.contentPreference),
    [draft.equipment, draft.contentPreference]
  );

  const suggestedNiches = useMemo(
    () =>
      generateNicheSuggestions({
        selectedField: draft.selectedField,
        selectedSubfield: draft.selectedSubfield,
        skills: draft.skills,
        passions: draft.passions,
        askedForHelpWith: draft.askedForHelpWith,
        canTeach: draft.canTeach,
        objective: draft.mainObjective,
        preference: draft.contentPreference,
      }),
    [draft]
  );

  const activeField = getFieldById(draft.selectedField);

  const firstLevel = PLATFORM_CURRICULA[draft.primaryPlatform][0];

  const toggleEquipment = (key: keyof EquipmentInventory) => {
    setDraft((prev) => ({
      ...prev,
      equipment: {
        ...prev.equipment,
        [key]: !prev.equipment[key],
      },
    }));
  };

  const toggleLinkedinGoal = (goal: string) => {
    setDraft((prev) => ({
      ...prev,
      linkedinGoals: prev.linkedinGoals.includes(goal)
        ? prev.linkedinGoals.filter((g) => g !== goal)
        : [...prev.linkedinGoals, goal],
    }));
  };

  const handleFinish = () => {
    const chosenNiche =
      draft.selectedNiche ??
      (suggestedNiches[0]
        ? {
            title: suggestedNiches[0].title,
            angle: suggestedNiches[0].angle,
            audience: suggestedNiches[0].audience,
          }
        : null);

    completeOnboarding({
      ...draft,
      displayName: draft.displayName.trim() || 'CARBON Learner',
      selectedNiche: chosenNiche,
      addedPlatforms: [draft.primaryPlatform],
      completed: true,
    });
  };

  const isUgandaYouTube = draft.countryCode === 'UG' && draft.primaryPlatform === 'YouTube';

  return (
    <div className="min-h-screen bg-[#0B0E11] text-[#F1F5F9] flex flex-col">
      {/* Top Onboarding Bar */}
      <header className="border-b border-[#232B36] bg-[#0B0E11]/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToIntro}
            className="flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
          >
            <CarbonLogo size={28} />
            <span className="font-display text-lg font-bold tracking-[0.08em] text-[#F1F5F9]">
              CARBON
            </span>
          </button>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs tabular-nums text-[#94A3B8] hidden sm:inline">
              Step {step} of {TOTAL_STEPS}
            </span>
            <button
              type="button"
              onClick={skipToDemoProfile}
              className="rounded-lg border border-[#2A3442] bg-[#12161C] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#171D25] hover:text-[#F1F5F9] whitespace-nowrap transition-colors cursor-pointer"
            >
              Skip to Demo Profile
            </button>
          </div>
        </div>

        {/* Thin step progress track */}
        <div className="h-1 w-full bg-[#171D25]">
          <div
            className="h-full bg-[#22D399] transition-all duration-200"
            style={{ width: `${Math.round((step / TOTAL_STEPS) * 100)}%` }}
          />
        </div>
      </header>

      {/* Main Step Viewport */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* STEP 1 — COUNTRY */}
        {step === 1 && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#22D399]">Step 1 of {TOTAL_STEPS}</p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
                Which country are you creating from?
              </h1>
              <p className="mt-2 text-sm text-[#94A3B8] max-w-xl">
                We use your country to show accurate local examples and honest platform monetization rules.
              </p>
            </div>

            <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="learner-name" className="block text-xs font-medium text-[#94A3B8]">
                    Your name (optional)
                  </label>
                  <input
                    id="learner-name"
                    type="text"
                    value={draft.displayName}
                    onChange={(e) => setDraft((d) => ({ ...d, displayName: e.target.value }))}
                    placeholder="e.g., Kato, Grace, Sarah..."
                    className="mt-1.5 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="country-search" className="block text-xs font-medium text-[#94A3B8]">
                    Search countries
                  </label>
                  <div className="relative mt-1.5">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      id="country-search"
                      type="text"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder="Type a country or region..."
                      className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] py-2 pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div
                ref={countryListRef}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto no-scrollbar pt-1"
              >
                {filteredCountries.map((country) => {
                  const selected = draft.countryCode === country.code;
                  return (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, countryCode: country.code }))}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#22D399] bg-[#10241E]'
                          : 'border-[#232B36] bg-[#0B0E11] hover:border-[#323D4C]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#F1F5F9] truncate">
                          {country.name}
                        </div>
                        <div className="text-xs text-[#94A3B8]">
                          {country.region} ·{' '}
                          <span className={country.hasVerifiedData ? 'text-[#22D399]' : 'text-[#94A3B8]'}>
                            {country.hasVerifiedData ? 'Verified data' : 'Needs verification'}
                          </span>
                        </div>
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0 text-[#22D399]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* STEP 2 — PRIMARY PLATFORM */}
        {step === 2 && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#22D399]">
                {selectedCountry.name} · Step 2 of {TOTAL_STEPS}
              </p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
                Which platform would you like to start with?
              </h1>
              <p className="mt-2 text-sm text-[#94A3B8] max-w-xl">
                Focus on one platform first. You can add others anytime without losing progress.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ALL_PLATFORMS.map((pl) => {
                const guide = PLATFORM_GUIDES[pl];
                const selected = draft.primaryPlatform === pl;
                return (
                  <button
                    key={pl}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, primaryPlatform: pl }))}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#22D399] bg-[#10241E]/80'
                        : 'border-[#232B36] bg-[#12161C] hover:border-[#323D4C]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className={selected ? 'text-[#22D399]' : 'text-[#38BDF8]'}>
                            <PlatformIcon platform={pl} className="h-5 w-5" />
                          </span>
                          <span className="text-base font-semibold text-[#F1F5F9]">{pl}</span>
                        </div>
                        {selected && <Check className="h-4 w-4 text-[#22D399]" />}
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#CBD5E1]">
                        {guide.tagline}
                      </p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-[#232B36] text-[11px] text-[#94A3B8]">
                      {pl === 'YouTube' ? 'Complete 8-level curriculum' : 'Platform guide & starter path'}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* STEP 3 — COUNTRY & PLATFORM MATCHED SUCCESS STORIES */}
        {step === 3 && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#22D399]">
                {selectedCountry.name} · {draft.primaryPlatform} · Step 3 of {TOTAL_STEPS}
              </p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
                See different ways people use {draft.primaryPlatform}
              </h1>
              <p className="mt-2 text-sm text-[#94A3B8] max-w-2xl">
                {matchedStories.contextNote}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {matchedStories.stories.map((story) => (
                <article
                  key={story.id}
                  className="rounded-xl border border-[#232B36] bg-[#12161C] flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <StoryMediaHeader story={story} compact />
                    <div className="p-5 space-y-3">
                      {story.headlinePrompt && (
                        <p className="text-sm font-medium text-[#F3F4F6] leading-snug">
                          &ldquo;{story.headlinePrompt}&rdquo;
                        </p>
                      )}
                      <p className="text-xs leading-relaxed text-[#9CA3AF]">{story.knownFor}</p>

                      <div className="border-t border-[#232B36] pt-3 space-y-1.5 text-xs">
                        <p className="text-[#D1D5DB]">
                          <span className="font-semibold text-[#22D399]">What to learn: </span>
                          {story.beginnerLesson}
                        </p>
                        <p className="text-[#9CA3AF]">
                          <span className="font-semibold text-[#CBD5E1]">Alternative route: </span>
                          {story.alternativeApproach}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-[#232B36] flex items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                    <span className="truncate">
                      {story.sourceLabel} · {story.lastVerifiedDate}
                    </span>
                    <a
                      href={story.publicUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#38BDF8] hover:underline"
                    >
                      <span>{story.verificationStatus === 'Verified Public Example' ? 'Channel' : 'Info'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Core Educational Lesson After Examples */}
            <div className="rounded-xl border border-[#22D399]/35 bg-[#12161C] p-5 space-y-1.5">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#F3F4F6]">
                {isUgandaYouTube
                  ? "You don't have to become the next Kasuku or Rico. You can become the first version of yourself."
                  : `You don't have to copy anyone else's format on ${draft.primaryPlatform}. You can become the first version of yourself.`}
              </h2>
              <p className="text-sm text-[#9CA3AF]">
                Learn from what others are doing, then build a direction around your own skills,
                interests, and ideas. You can continue whenever you are ready.
              </p>
            </div>
          </section>
        )}

        {/* STEP 4 — COUNTRY-SPECIFIC MONETIZATION EXPLAINER */}
        {step === 4 && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#22D399]">
                {selectedCountry.name} · {draft.primaryPlatform} · Step 4 of {TOTAL_STEPS}
              </p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
                How {draft.primaryPlatform} generates income in {selectedCountry.name}
              </h1>
              <p className="mt-2 text-sm text-[#94A3B8] max-w-2xl">
                Honest separation between direct platform payouts and indirect business income.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Direct Platform Monetization */}
              <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-[#232B36] pb-3.5">
                  <div>
                    <div className="text-xs text-[#94A3B8]">1. Direct platform monetization</div>
                    <h2 className="mt-0.5 text-base font-semibold text-[#F1F5F9]">
                      {monetization.directAvailability}
                    </h2>
                  </div>
                  <span
                    className={`text-xs font-mono shrink-0 ${
                      monetization.verificationStatus === 'Verified'
                        ? 'text-[#22D399]'
                        : 'text-[#F59E0B]'
                    }`}
                  >
                    {monetization.verificationStatus}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#CBD5E1]">
                  {monetization.directSummary}
                </p>

                <div>
                  <div className="text-xs font-medium text-[#94A3B8]">
                    Supported features in {selectedCountry.name}
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#E2E8F0]">
                    {monetization.supportedFeatures.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="text-xs font-medium text-[#94A3B8]">
                    Eligibility &amp; policy requirements
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#CBD5E1]">
                    {monetization.eligibilityRequirements.map((req) => (
                      <li key={req} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22D399]" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#232B36] pt-3">
                  <div className="text-xs font-medium text-[#94A3B8]">How revenue works</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    {monetization.adRevenueExplanation}
                  </p>
                </div>
              </div>

              {/* Indirect Monetization */}
              <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div className="border-b border-[#232B36] pb-3.5">
                    <div className="text-xs text-[#94A3B8]">2. Indirect monetization</div>
                    <h2 className="mt-0.5 text-base font-semibold text-[#22D399]">
                      Available anywhere — even with a small audience
                    </h2>
                  </div>

                  <p className="text-sm leading-relaxed text-[#CBD5E1]">
                    Even before direct payout thresholds—or where direct payouts are unavailable—
                    {draft.primaryPlatform} can bring real customers, clients, and partners in{' '}
                    {selectedCountry.name}.
                  </p>

                  <ul className="space-y-2 text-xs text-[#E2E8F0]">
                    {monetization.indirectMethods.map((method) => (
                      <li key={method} className="flex items-start gap-2.5">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#22D399] mt-0.5" />
                        <span>{method}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#232B36] pt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                    <span>Official policy documentation</span>
                    <span className="font-mono tabular-nums">
                      Verified: {monetization.lastVerifiedDate}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {monetization.officialSources.map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-lg bg-[#0B0E11] px-3 py-2 text-xs text-[#38BDF8] hover:bg-[#171D25] transition-colors"
                      >
                        <span className="truncate">{src.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 ml-2" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STEP 5 — UNDERSTAND THE USER */}
        {step === 5 && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#22D399]">
                {draft.primaryPlatform} · Step 5 of {TOTAL_STEPS}
              </p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
                What do you already know and want to achieve?
              </h1>
              <p className="mt-2 text-sm text-[#94A3B8] max-w-xl">
                Share what applies today—you can update these anytime.
              </p>
            </div>

            <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { key: 'hasUsedPlatform', label: `Used ${draft.primaryPlatform} before?` },
                    { key: 'hasExistingAccount', label: 'Already have an account?' },
                    { key: 'hasExistingAudience', label: 'Have an existing audience?' },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.key}
                    className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-3.5"
                  >
                    <div className="text-xs text-[#CBD5E1]">{item.label}</div>
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                      {[true, false].map((val) => (
                        <button
                          key={String(val)}
                          type="button"
                          onClick={() => setDraft((d) => ({ ...d, [item.key]: val }))}
                          className={`rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            draft[item.key] === val
                              ? 'bg-[#171D25] text-[#22D399] border border-[#22D399]/50'
                              : 'bg-[#12161C] text-[#94A3B8] border border-[#232B36]'
                          }`}
                        >
                          {val ? 'Yes' : 'Not yet'}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {draft.primaryPlatform === 'LinkedIn' && (
                <div className="rounded-lg border border-[#38BDF8]/35 bg-[#0B0E11] p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-[#38BDF8]">
                    LinkedIn career &amp; business focus
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {LINKEDIN_GOAL_OPTIONS.map((goal) => {
                      const active = draft.linkedinGoals.includes(goal);
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleLinkedinGoal(goal)}
                          className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'border-[#22D399] bg-[#10241E] text-[#F1F5F9]'
                              : 'border-[#232B36] bg-[#12161C] text-[#94A3B8]'
                          }`}
                        >
                          <span>{goal}</span>
                          {active && <Check className="h-3.5 w-3.5 text-[#22D399]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-xs font-medium text-[#94A3B8]">
                    Your main field or area of work
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    Adapts examples, lessons &amp; collaborators
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CARBON_FIELDS.map((field) => {
                    const active = draft.selectedField === field.id;
                    return (
                      <button
                        key={field.id}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            selectedField: field.id,
                            selectedSubfield: field.subfields[0],
                          }))
                        }
                        className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#22D399] bg-[#10241E]'
                            : 'border-[#232B36] bg-[#0B0E11] hover:border-[#323D4C]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#F1F5F9]">{field.label}</span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#22D399]" />}
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#94A3B8] leading-snug">
                          {field.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Specific focus area inside the chosen field (including Entertainment sub-areas) */}
                <div className="mt-3 rounded-lg border border-[#232B36] bg-[#0B0E11] p-3.5 space-y-2">
                  <div className="text-[11px] font-medium text-[#94A3B8]">
                    Focus inside <span className="text-[#22D399]">{activeField.label}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeField.subfields.map((sub) => {
                      const activeSub = draft.selectedSubfield === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setDraft((d) => ({ ...d, selectedSubfield: sub }))}
                          className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            activeSub
                              ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#F1F5F9]'
                              : 'border-[#232B36] bg-[#12161C] text-[#94A3B8] hover:text-[#F1F5F9]'
                          }`}
                        >
                          {sub}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-[#94A3B8]">Main objective</div>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {OBJECTIVES.map((obj) => {
                    const active = draft.mainObjective === obj;
                    return (
                      <button
                        key={obj}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, mainObjective: obj }))}
                        className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#22D399] bg-[#10241E] text-[#F1F5F9]'
                            : 'border-[#232B36] bg-[#0B0E11] text-[#CBD5E1] hover:border-[#323D4C]'
                        }`}
                      >
                        <span>{obj}</span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#22D399]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#232B36] pt-5">
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">
                    Skills you already have
                  </label>
                  <input
                    type="text"
                    value={draft.skills}
                    onChange={(e) => setDraft((d) => ({ ...d, skills: e.target.value }))}
                    placeholder="e.g., teaching, farming, coding, animation, cooking"
                    className="mt-1.5 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">
                    Interests or topics you enjoy
                  </label>
                  <input
                    type="text"
                    value={draft.passions}
                    onChange={(e) => setDraft((d) => ({ ...d, passions: e.target.value }))}
                    placeholder="e.g., design, photography, agribusiness, tech"
                    className="mt-1.5 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">
                    What people ask you for help with
                  </label>
                  <input
                    type="text"
                    value={draft.askedForHelpWith}
                    onChange={(e) => setDraft((d) => ({ ...d, askedForHelpWith: e.target.value }))}
                    placeholder="e.g., fixing software, recipes, budgeting, study tips"
                    className="mt-1.5 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#94A3B8]">
                    Something you could teach a beginner
                  </label>
                  <input
                    type="text"
                    value={draft.canTeach}
                    onChange={(e) => setDraft((d) => ({ ...d, canTeach: e.target.value }))}
                    placeholder="e.g., running a small shop ledger, beginner Python"
                    className="mt-1.5 w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STEP 6 — CONTENT & PRODUCTION PREFERENCES */}
        {step === 6 && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#22D399]">Step 6 of {TOTAL_STEPS}</p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
                How do you prefer to create?
              </h1>
              <p className="mt-2 text-sm text-[#94A3B8] max-w-xl">
                On camera or faceless—we match free starter tools to what you already own.
              </p>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#22D399]/35 bg-[#10241E]/50 px-4 py-3.5 text-sm text-[#E2E8F0]">
              <Smartphone className="h-5 w-5 shrink-0 text-[#22D399] mt-0.5" />
              <p className="leading-relaxed">
                <strong>Start with your phone.</strong> Focus on creating useful content
                consistently first—you can upgrade equipment as you grow.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CONTENT_PREFS.map((pref) => {
                const selected = draft.contentPreference === pref.id;
                return (
                  <button
                    key={pref.id}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, contentPreference: pref.id }))}
                    className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#22D399] bg-[#10241E]'
                        : 'border-[#232B36] bg-[#12161C] hover:border-[#323D4C]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F1F5F9]">{pref.title}</span>
                      {selected && <Check className="h-4 w-4 text-[#22D399]" />}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">{pref.desc}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
              <h2 className="text-sm font-semibold text-[#F1F5F9]">
                Select what you already have
              </h2>
              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {EQUIPMENT_ITEMS.map((item) => {
                  const checked = draft.equipment[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => toggleEquipment(item.key)}
                      className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        checked
                          ? 'border-[#22D399]/60 bg-[#10241E]/60'
                          : 'border-[#232B36] bg-[#0B0E11] hover:border-[#323D4C]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#F1F5F9]">{item.label}</div>
                        <div className="mt-0.5 text-[11px] text-[#94A3B8]">{item.hint}</div>
                      </div>
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-[#22D399] bg-[#22D399] text-[#0B0E11]'
                            : 'border-[#475569]'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* STEP 7 — PERSONALIZED LEARNING PATH READY */}
        {step === 7 && (
          <section className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#22D399]">Step 7 of {TOTAL_STEPS}</p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#F1F5F9]">
                Your {draft.primaryPlatform} plan for {selectedCountry.name} is ready
              </h1>
              <p className="mt-2 text-sm text-[#94A3B8] max-w-xl">
                Starting level, country monetization focus, and free tools matched to your setup.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-medium text-[#38BDF8]">
                  <Globe className="h-4 w-4" />
                  <span>
                    {selectedCountry.name} · {draft.primaryPlatform} · {activeField.shortLabel} ·{' '}
                    {draft.contentPreference === 'faceless'
                      ? 'Faceless Track'
                      : draft.contentPreference === 'face'
                        ? 'Face-on-Camera Track'
                        : 'Flexible Track'}
                  </span>
                </div>

                <div>
                  <div className="text-xs text-[#94A3B8]">Starting milestone</div>
                  <h2 className="mt-1 text-lg font-bold text-[#F1F5F9]">
                    Level {firstLevel.levelNumber}: {firstLevel.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#CBD5E1]">{firstLevel.focusSummary}</p>
                </div>

                <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-4">
                  <div className="text-xs font-semibold text-[#22D399]">
                    First practical assignment
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#F1F5F9]">
                    {firstLevel.practicalAssignment.title}
                  </div>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {firstLevel.practicalAssignment.prompt}
                  </p>
                </div>

                <div className="border-t border-[#232B36] pt-3 text-xs text-[#94A3B8] space-y-1">
                  <div>
                    <strong className="text-[#F1F5F9]">Monetization focus: </strong>
                    {monetization.directAvailability} (direct) + indirect income ({draft.mainObjective})
                  </div>
                  {!draft.hasExistingAccount && (
                    <div>
                      <strong className="text-[#F1F5F9]">Account setup included: </strong>
                      Channel &amp; security setup checklist queued in your path.
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F1F5F9]">
                    Starter tools matched to your setup
                  </h3>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">No paid software required.</p>
                </div>

                <ul className="divide-y divide-[#232B36]">
                  {recommendedTools.slice(0, 4).map((tool) => (
                    <li key={tool.name} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#F1F5F9]">{tool.name}</span>
                        <span className="font-mono text-[#22D399]">{tool.pricing}</span>
                      </div>
                      <div className="mt-0.5 text-xs text-[#94A3B8]">{tool.bestFor}</div>
                    </li>
                  ))}
                </ul>

                {!draft.equipment.canEditVideos && (
                  <div className="flex items-start gap-2 rounded-lg bg-[#0B0E11] p-3 text-xs text-[#94A3B8]">
                    <Info className="h-4 w-4 shrink-0 text-[#38BDF8] mt-0.5" />
                    <span>
                      Beginner editing lessons are included—and Find Experts remains completely
                      optional if you ever want help later.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Footer Navigation Controls */}
        <div className="mt-8 pt-5 border-t border-[#232B36] flex items-center justify-between gap-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2A3442] bg-[#12161C] px-4 py-2.5 text-sm font-medium text-[#F1F5F9] hover:bg-[#171D25] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          ) : onBackToIntro ? (
            <button
              type="button"
              onClick={onBackToIntro}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2A3442] bg-[#12161C] px-4 py-2.5 text-sm font-medium text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#171D25] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Introduction</span>
            </button>
          ) : (
            <div />
          )}

          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
              className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-5 py-2.5 text-sm font-semibold text-[#0B0E11] hover:bg-[#14B881] transition-colors cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-6 py-2.5 text-sm font-semibold text-[#0B0E11] hover:bg-[#14B881] transition-colors cursor-pointer"
            >
              <span>Enter My Growth &amp; Start Learning</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
