import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  ExternalLink,
  Globe,
  Info,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { KUZAVANE_FIELDS, getFieldById } from '../data/fieldsData';
import {
  ALL_PLATFORMS,
  COUNTRIES,
  getCountryByCode,
  getCountryPlatformMonetization,
} from '../data/monetizationData';
import { PLATFORM_CURRICULA, PLATFORM_GUIDES } from '../data/curriculumData';
import {
  generateNicheSuggestions,
  getMatchedSuccessStories,
  recommendBeginnerTools,
} from '../lib/kuzavaneEngine';
import type {
  ContentProductionPreference,
  EquipmentInventory,
  OnboardingProfile,
  UserMainObjective,
} from '../types/kuzavane';
import { KuzavaneLogo } from './KuzavaneLogo';
import { PlatformIcon } from './PlatformIcon';
import { StoryMediaHeader } from './StoryMediaHeader';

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
  { id: 'face', title: 'Face content', desc: 'Comfortable speaking or appearing on camera.' },
  {
    id: 'faceless',
    title: 'Faceless content',
    desc: 'Screen demos, animation, hands-on craft, slides, or voiceovers.',
  },
  {
    id: 'both',
    title: 'Both face & faceless',
    desc: 'Mix direct explanations with overhead or screen walkthroughs.',
  },
  { id: 'unsure', title: 'Not sure yet', desc: 'Compare both styles before deciding.' },
];

const EQUIPMENT_ITEMS: { key: keyof EquipmentInventory; label: string; hint: string }[] = [
  { key: 'smartphone', label: 'Smartphone', hint: 'Enough to start filming & recording today' },
  { key: 'computer', label: 'Computer / Laptop', hint: 'Helpful for screen demos & desktop editors' },
  { key: 'uploadInternet', label: 'Upload-ready internet', hint: 'Wi-Fi or mobile data for publishing' },
  { key: 'microphone', label: 'External microphone', hint: 'Optional — phone mic works to begin' },
  { key: 'lighting', label: 'Lighting equipment', hint: 'Optional — window daylight works great' },
  { key: 'camera', label: 'Dedicated camera', hint: 'Optional — never required for beginners' },
  { key: 'canEditVideos', label: 'I can already edit videos', hint: 'Unchecked = include beginner editing' },
  { key: 'canDesignGraphics', label: 'I can already design graphics', hint: 'Unchecked = include thumbnail basics' },
];

const ASIDE_QUOTES: Record<number, { quote: string; caption: string }> = {
  1: {
    quote: '“You don’t need to start from zero. You already have something worth building on.”',
    caption: 'Country-aware from Step 1 — Uganda default, 20 searchable countries.',
  },
  2: {
    quote: '“One focused platform beats spreading yourself thin across seven feeds.”',
    caption: 'You can add more platforms anytime without losing progress.',
  },
  3: {
    quote: '“Learn the principles from real creators—then build the first version of yourself.”',
    caption: 'Verified public channels paired with clearly labeled illustrative patterns.',
  },
  4: {
    quote: '“Direct payouts are only half the picture. Indirect income works everywhere.”',
    caption: 'Honest country monetization facts linked directly to official policies.',
  },
  5: {
    quote: '“A clear skill and audience turn ordinary content into clients, jobs, and bookings.”',
    caption: 'Adapts lessons, AI Coach context, and collaborators to your field.',
  },
  6: {
    quote: '“Start with the phone in your pocket. Consistency beats expensive studio gear.”',
    caption: 'Matched free and freemium starter tools for on-camera or faceless tracks.',
  },
  7: {
    quote: '“Grow with direction. Learn. Connect. Grow. Earn.”',
    caption: 'Your personalized Kuzavane roadmap is ready.',
  },
};

export function OnboardingFlow({ onBackToIntro }: OnboardingFlowProps) {
  const { state, completeOnboarding, skipToDemoProfile } = useKuzavane();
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

  // Always reset scroll position cleanly on every Back / Continue transition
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
  const activeField = getFieldById(draft.selectedField);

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

  const firstLevel = PLATFORM_CURRICULA[draft.primaryPlatform][0];

  const toggleEquipment = (key: keyof EquipmentInventory) => {
    setDraft((prev) => ({
      ...prev,
      equipment: { ...prev.equipment, [key]: !prev.equipment[key] },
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
      displayName: draft.displayName.trim() || 'Kuzavane Learner',
      selectedNiche: chosenNiche,
      addedPlatforms: [draft.primaryPlatform],
      completed: true,
    });
  };

  const isUgandaYouTube = draft.countryCode === 'UG' && draft.primaryPlatform === 'YouTube';
  const asideCopy = ASIDE_QUOTES[step] ?? ASIDE_QUOTES[1];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--surface)', color: 'var(--ink)' }}>
      {/* Figma Onboarding Header */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-md"
        style={{ borderColor: 'var(--line)', background: 'color-mix(in srgb, var(--surface) 92%, transparent)' }}
      >
        <div className="flex h-20 items-center justify-between gap-4 px-5 sm:px-10">
          <button
            type="button"
            onClick={onBackToIntro}
            className="inline-flex items-center cursor-pointer"
          >
            <KuzavaneLogo size={32} theme={state.theme} showWordmark />
          </button>

          <span className="font-mono text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
            Step {step} of {TOTAL_STEPS}
          </span>

          <button
            type="button"
            onClick={skipToDemoProfile}
            className="text-xs sm:text-sm font-semibold hover:opacity-75 transition-opacity cursor-pointer"
            style={{ color: 'var(--ink)' }}
          >
            Skip to Demo
          </button>
        </div>

        <div className="h-[3px] w-full" style={{ background: 'var(--surface-2)' }}>
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.round((step / TOTAL_STEPS) * 100)}%`,
              background: 'var(--primary)',
            }}
          />
        </div>
      </header>

      {/* Figma 2-Column Split Onboarding Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Dark Editorial Aside */}
        <aside className="kz-onboard-aside hidden lg:flex lg:col-span-4 flex-col justify-between p-12">
          <div
            className="inline-grid h-20 w-20 place-items-center rounded-full border"
            style={{ borderColor: 'rgba(255,255,255,0.16)', color: 'var(--lime)' }}
          >
            {step <= 2 ? (
              <Globe className="h-8 w-8" />
            ) : step <= 5 ? (
              <Sparkles className="h-8 w-8" />
            ) : (
              <Compass className="h-8 w-8" />
            )}
          </div>

          <div className="relative z-10 space-y-5">
            <blockquote className="font-display text-2xl font-medium leading-snug text-white">
              {asideCopy.quote}
            </blockquote>
            <p className="text-xs leading-relaxed text-white/65">{asideCopy.caption}</p>
          </div>
        </aside>

        {/* Right Interactive Step Content */}
        <main className="lg:col-span-8 flex flex-col justify-between px-5 py-8 sm:px-10 lg:px-14 lg:py-12 max-w-[880px] w-full">
          <div>
            {/* STEP 1 — COUNTRY */}
            {step === 1 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>Let&apos;s start with you · Step 1 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    Where in the world are you creating from?
                  </h1>
                  <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                    We tailor local examples and honest platform monetization rules to your country.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="learner-name" className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--muted)' }}>
                      Your name (optional)
                    </label>
                    <input
                      id="learner-name"
                      type="text"
                      value={draft.displayName}
                      onChange={(e) => setDraft((d) => ({ ...d, displayName: e.target.value }))}
                      placeholder="e.g., Kato, Grace, Sarah..."
                      className="w-full h-12 rounded-xl border px-3.5 text-sm"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                    />
                  </div>

                  <div>
                    <label htmlFor="country-search" className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--muted)' }}>
                      Search countries
                    </label>
                    <div
                      className="flex h-12 items-center gap-2.5 rounded-xl border px-3.5"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)' }}
                    >
                      <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--muted)' }} />
                      <input
                        id="country-search"
                        type="text"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder="Type Uganda, Kenya, UK..."
                        className="w-full bg-transparent text-sm"
                        style={{ color: 'var(--ink)' }}
                      />
                    </div>
                  </div>
                </div>

                <div
                  ref={countryListRef}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto no-scrollbar pt-1"
                >
                  {filteredCountries.map((country, idx) => {
                    const selected = draft.countryCode === country.code;
                    return (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, countryCode: country.code }))}
                        className="flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all cursor-pointer"
                        style={{
                          borderColor: selected ? 'var(--primary)' : 'var(--line)',
                          background: selected ? 'var(--primary-soft)' : 'var(--bg)',
                        }}
                      >
                        <span className="font-mono text-[10px] font-bold" style={{ color: 'var(--muted)' }}>
                          {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold truncate">{country.name}</div>
                          <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                            {country.region} ·{' '}
                            <span style={{ color: country.hasVerifiedData ? 'var(--success)' : 'var(--muted)' }}>
                              {country.hasVerifiedData ? 'Verified data' : 'Needs verification'}
                            </span>
                          </div>
                        </div>
                        <span
                          className="grid h-5 w-5 shrink-0 place-items-center rounded-full border"
                          style={{
                            borderColor: selected ? 'var(--primary)' : 'var(--line-strong)',
                            background: selected ? 'var(--primary)' : 'transparent',
                            color: '#fff',
                          }}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* STEP 2 — PRIMARY PLATFORM */}
            {step === 2 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>{selectedCountry.name} · Step 2 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    Which platform do you want to start with?
                  </h1>
                  <p className="mt-2.5 text-sm" style={{ color: 'var(--muted)' }}>
                    Focus on one platform first. You can add others anytime without losing progress.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ALL_PLATFORMS.map((pl) => {
                    const guide = PLATFORM_GUIDES[pl];
                    const selected = draft.primaryPlatform === pl;
                    return (
                      <button
                        key={pl}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, primaryPlatform: pl }))}
                        className="flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer"
                        style={{
                          borderColor: selected ? 'var(--primary)' : 'var(--line)',
                          background: selected ? 'var(--primary-soft)' : 'var(--bg)',
                        }}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <PlatformIcon platform={pl} className="h-5 w-5" />
                              <span className="font-display text-base font-semibold">{pl}</span>
                            </div>
                            <span
                              className="grid h-5 w-5 place-items-center rounded-full border"
                              style={{
                                borderColor: selected ? 'var(--primary)' : 'var(--line-strong)',
                                background: selected ? 'var(--primary)' : 'transparent',
                                color: '#fff',
                              }}
                            >
                              {selected && <Check className="h-3 w-3" />}
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                            {guide.tagline}
                          </p>
                        </div>
                        <div className="mt-3 pt-2 border-t text-[11px] font-medium" style={{ borderColor: 'var(--line)', color: 'var(--primary)' }}>
                          {pl === 'YouTube' ? 'Complete 8-stage interactive roadmap' : 'Platform guide & interactive path'}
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
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>{selectedCountry.name} · {draft.primaryPlatform} · Step 3 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    See different ways people use {draft.primaryPlatform}
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    {matchedStories.contextNote}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchedStories.stories.map((story) => (
                    <article
                      key={story.id}
                      className="kz-card flex flex-col justify-between overflow-hidden"
                    >
                      <div>
                        <StoryMediaHeader story={story} compact />
                        <div className="p-4 space-y-2.5">
                          {story.headlinePrompt && (
                            <p className="text-xs font-semibold leading-snug">
                              &ldquo;{story.headlinePrompt}&rdquo;
                            </p>
                          )}
                          <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                            {story.knownFor}
                          </p>
                          <p className="text-xs border-t pt-2.5" style={{ borderColor: 'var(--line)' }}>
                            <strong style={{ color: 'var(--primary)' }}>Takeaway: </strong>
                            {story.beginnerLesson}
                          </p>
                        </div>
                      </div>
                      <div
                        className="flex items-center justify-between gap-2 border-t px-4 py-2.5 text-[11px]"
                        style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                      >
                        <span className="truncate">{story.sourceLabel}</span>
                        <a
                          href={story.publicUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-semibold hover:underline"
                          style={{ color: 'var(--primary)' }}
                        >
                          <span>{story.verificationStatus === 'Verified Public Example' ? 'Channel' : 'Info'}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="kz-dark-card p-5 space-y-1">
                  <h2 className="font-display text-base font-semibold text-white">
                    {isUgandaYouTube
                      ? "You don't have to become the next Kasuku or Rico. You can become the first version of yourself."
                      : `You don't have to copy anyone else's format on ${draft.primaryPlatform}. Build around your own skill.`}
                  </h2>
                  <p className="text-xs text-white/70">
                    Study what works, then shape a path around your real skills and goals.
                  </p>
                </div>
              </section>
            )}

            {/* STEP 4 — COUNTRY-SPECIFIC MONETIZATION EXPLAINER */}
            {step === 4 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>{selectedCountry.name} · {draft.primaryPlatform} · Step 4 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    How {draft.primaryPlatform} creates income in {selectedCountry.name}
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    Honest separation between direct platform payouts and indirect business income.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="kz-card p-5 space-y-3.5">
                    <div className="flex items-start justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--line)' }}>
                      <div>
                        <span className="kz-section-label">1. Direct Payouts</span>
                        <h2 className="mt-1 font-display text-base font-semibold">
                          {monetization.directAvailability}
                        </h2>
                      </div>
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold"
                        style={{
                          background:
                            monetization.verificationStatus === 'Verified'
                              ? 'var(--success-soft)'
                              : 'var(--warning-soft)',
                          color:
                            monetization.verificationStatus === 'Verified'
                              ? 'var(--success)'
                              : 'var(--warning)',
                        }}
                      >
                        {monetization.verificationStatus}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {monetization.directSummary}
                    </p>

                    <div className="space-y-1.5 text-xs">
                      <div className="font-semibold">Supported features</div>
                      <ul className="space-y-1" style={{ color: 'var(--muted)' }}>
                        {monetization.supportedFeatures.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5 text-xs border-t pt-3" style={{ borderColor: 'var(--line)' }}>
                      <div className="font-semibold">How revenue works</div>
                      <p className="leading-relaxed" style={{ color: 'var(--muted)' }}>
                        {monetization.adRevenueExplanation}
                      </p>
                    </div>
                  </div>

                  <div className="kz-card p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-3.5">
                      <div className="border-b pb-3" style={{ borderColor: 'var(--line)' }}>
                        <span className="kz-section-label">2. Indirect Income</span>
                        <h2 className="mt-1 font-display text-base font-semibold" style={{ color: 'var(--success)' }}>
                          Available anywhere — even with a small audience
                        </h2>
                      </div>
                      <ul className="space-y-2 text-xs">
                        {monetization.indirectMethods.map((method) => (
                          <li key={method} className="flex items-start gap-2">
                            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--success)' }} />
                            <span>{method}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t pt-3 space-y-2" style={{ borderColor: 'var(--line)' }}>
                      <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--muted)' }}>
                        <span>Official policy sources</span>
                        <span className="font-mono">{monetization.lastVerifiedDate}</span>
                      </div>
                      {monetization.officialSources.map((src) => (
                        <a
                          key={src.url}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium hover:underline"
                          style={{ borderColor: 'var(--line)', color: 'var(--primary)', background: 'var(--bg)' }}
                        >
                          <span className="truncate">{src.label}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 ml-2" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* STEP 5 — FIELD (INCL. ENTERTAINMENT), GOAL & SKILLS */}
            {step === 5 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>Shape your direction · Step 5 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    What field, skills, and goal are you building around?
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    Your choices personalize your roadmap challenges, AI Coach, and collaborator matches.
                  </p>
                </div>

                {/* Experience Quick Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { key: 'hasUsedPlatform', label: `Used ${draft.primaryPlatform}?` },
                      { key: 'hasExistingAccount', label: 'Have an account?' },
                      { key: 'hasExistingAudience', label: 'Have an audience?' },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="rounded-xl border p-3"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)' }}
                    >
                      <div className="text-xs font-medium">{item.label}</div>
                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        {[true, false].map((val) => {
                          const active = draft[item.key] === val;
                          return (
                            <button
                              key={String(val)}
                              type="button"
                              onClick={() => setDraft((d) => ({ ...d, [item.key]: val }))}
                              className="rounded-lg border py-1 text-xs font-semibold cursor-pointer"
                              style={{
                                borderColor: active ? 'var(--primary)' : 'var(--line)',
                                background: active ? 'var(--primary)' : 'var(--surface)',
                                color: active ? '#fff' : 'var(--muted)',
                              }}
                            >
                              {val ? 'Yes' : 'Not yet'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Unified 8 Fields incl. Entertainment */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                    Select your field (includes Entertainment, Tech, Business, Agriculture &amp; more)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {KUZAVANE_FIELDS.map((field) => {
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
                          className="rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer"
                          style={{
                            borderColor: active ? 'var(--primary)' : 'var(--line)',
                            background: active ? 'var(--primary-soft)' : 'var(--bg)',
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold">{field.label}</span>
                            {active && <Check className="h-3.5 w-3.5" style={{ color: 'var(--primary)' }} />}
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug" style={{ color: 'var(--muted)' }}>
                            {field.summary}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Subfield Pills */}
                  <div
                    className="rounded-xl border p-3.5 space-y-2"
                    style={{ background: 'var(--bg)', borderColor: 'var(--line)' }}
                  >
                    <div className="text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
                      Focus inside <span style={{ color: 'var(--primary)' }}>{activeField.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeField.subfields.map((sub) => {
                        const activeSub = draft.selectedSubfield === sub;
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => setDraft((d) => ({ ...d, selectedSubfield: sub }))}
                            className="rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer"
                            style={{
                              borderColor: activeSub ? 'var(--primary)' : 'var(--line)',
                              background: activeSub ? 'var(--primary)' : 'var(--surface)',
                              color: activeSub ? '#fff' : 'var(--muted)',
                            }}
                          >
                            {sub}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* LinkedIn Dynamic Professional Goals */}
                {draft.primaryPlatform === 'LinkedIn' && (
                  <div
                    className="rounded-xl border p-4 space-y-2"
                    style={{ borderColor: 'var(--primary)', background: 'var(--primary-soft)' }}
                  >
                    <div className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>
                      LinkedIn career &amp; B2B goals
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {LINKEDIN_GOAL_OPTIONS.map((goal) => {
                        const active = draft.linkedinGoals.includes(goal);
                        return (
                          <button
                            key={goal}
                            type="button"
                            onClick={() => toggleLinkedinGoal(goal)}
                            className="flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium cursor-pointer"
                            style={{
                              borderColor: active ? 'var(--primary)' : 'var(--line)',
                              background: 'var(--surface)',
                            }}
                          >
                            <span>{goal}</span>
                            {active && <Check className="h-3.5 w-3.5" style={{ color: 'var(--primary)' }} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Main Objective */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                    Primary objective
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {OBJECTIVES.map((obj) => {
                      const active = draft.mainObjective === obj;
                      return (
                        <button
                          key={obj}
                          type="button"
                          onClick={() => setDraft((d) => ({ ...d, mainObjective: obj }))}
                          className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium cursor-pointer"
                          style={{
                            borderColor: active ? 'var(--primary)' : 'var(--line)',
                            background: active ? 'var(--primary-soft)' : 'var(--bg)',
                          }}
                        >
                          <span>{obj}</span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--primary)' }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Skills & Passions Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                      Skills you already have
                    </label>
                    <input
                      type="text"
                      value={draft.skills}
                      onChange={(e) => setDraft((d) => ({ ...d, skills: e.target.value }))}
                      placeholder="e.g., music, coding, farming, tailoring..."
                      className="w-full h-11 rounded-xl border px-3 text-sm"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                      Interests or topics you enjoy
                    </label>
                    <input
                      type="text"
                      value={draft.passions}
                      onChange={(e) => setDraft((d) => ({ ...d, passions: e.target.value }))}
                      placeholder="e.g., comedy, tech, agribusiness, design"
                      className="w-full h-11 rounded-xl border px-3 text-sm"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                      What people ask you for help with
                    </label>
                    <input
                      type="text"
                      value={draft.askedForHelpWith}
                      onChange={(e) => setDraft((d) => ({ ...d, askedForHelpWith: e.target.value }))}
                      placeholder="e.g., fixing software, recipes, event hosting"
                      className="w-full h-11 rounded-xl border px-3 text-sm"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--muted)' }}>
                      Something you could teach a beginner
                    </label>
                    <input
                      type="text"
                      value={draft.canTeach}
                      onChange={(e) => setDraft((d) => ({ ...d, canTeach: e.target.value }))}
                      placeholder="e.g., guitar chords, shop bookkeeping, Python"
                      className="w-full h-11 rounded-xl border px-3 text-sm"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* STEP 6 — FACE / FACELESS & EQUIPMENT */}
            {step === 6 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>Your setup · Step 6 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    How do you prefer to create?
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    On camera or faceless—we match free starter tools to what you already own.
                  </p>
                </div>

                <div
                  className="flex items-start gap-3 rounded-xl border px-4 py-3 text-sm"
                  style={{ borderColor: 'var(--success)', background: 'var(--success-soft)' }}
                >
                  <Smartphone className="h-5 w-5 shrink-0 mt-0.5" style={{ color: 'var(--success)' }} />
                  <p className="text-xs sm:text-sm leading-relaxed">
                    <strong>Start with your phone.</strong> Focus on creating useful content or
                    collaborating first—upgrade equipment only when it makes sense.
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
                        className="rounded-xl border p-4 text-left transition-all cursor-pointer"
                        style={{
                          borderColor: selected ? 'var(--primary)' : 'var(--line)',
                          background: selected ? 'var(--primary-soft)' : 'var(--bg)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold">{pref.title}</span>
                          {selected && <Check className="h-4 w-4" style={{ color: 'var(--primary)' }} />}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {pref.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  <h2 className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                    Select what you already have
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {EQUIPMENT_ITEMS.map((item) => {
                      const checked = draft.equipment[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => toggleEquipment(item.key)}
                          className="flex items-start justify-between gap-3 rounded-xl border px-3.5 py-3 text-left cursor-pointer"
                          style={{
                            borderColor: checked ? 'var(--primary)' : 'var(--line)',
                            background: checked ? 'var(--primary-soft)' : 'var(--bg)',
                          }}
                        >
                          <div>
                            <div className="text-xs font-semibold">{item.label}</div>
                            <div className="mt-0.5 text-[11px]" style={{ color: 'var(--muted)' }}>
                              {item.hint}
                            </div>
                          </div>
                          <span
                            className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border"
                            style={{
                              borderColor: checked ? 'var(--primary)' : 'var(--line-strong)',
                              background: checked ? 'var(--primary)' : 'transparent',
                              color: '#fff',
                            }}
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
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>Ready to grow · Step 7 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    Your {draft.primaryPlatform} plan for {selectedCountry.name} is ready
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    Tailored to {activeField.label} ({draft.selectedSubfield || activeField.shortLabel}),
                    your country rules, and your existing gear.
                  </p>
                </div>

                <div className="kz-dark-card p-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono" style={{ color: 'var(--lime)' }}>
                    <Globe className="h-4 w-4" />
                    <span>
                      {selectedCountry.name} · {draft.primaryPlatform} · {activeField.shortLabel}
                    </span>
                  </div>

                  <div>
                    <div className="text-xs text-white/60">Starting stage</div>
                    <h2 className="mt-1 font-display text-xl font-semibold text-white">
                      Stage {firstLevel.levelNumber}: {firstLevel.title}
                    </h2>
                    <p className="mt-1 text-sm text-white/75">{firstLevel.focusSummary}</p>
                  </div>

                  <div className="rounded-xl border border-white/15 bg-white/5 p-4 text-xs text-white/80 space-y-1">
                    <div>
                      <strong className="text-white">Monetization focus: </strong>
                      {monetization.directAvailability} (direct) + indirect income ({draft.mainObjective})
                    </div>
                    <div>
                      <strong className="text-white">First practical task: </strong>
                      {firstLevel.practicalAssignment.title}
                    </div>
                  </div>
                </div>

                <div className="kz-card p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold">Starter tools matched to your setup</h3>
                    <span className="text-xs" style={{ color: 'var(--muted)' }}>No paid software required</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {recommendedTools.slice(0, 4).map((tool) => (
                      <div
                        key={tool.name}
                        className="rounded-xl border p-3 text-xs"
                        style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{tool.name}</span>
                          <span className="font-mono text-[11px]" style={{ color: 'var(--success)' }}>
                            {tool.pricing}
                          </span>
                        </div>
                        <p className="mt-1" style={{ color: 'var(--muted)' }}>{tool.bestFor}</p>
                      </div>
                    ))}
                  </div>
                  {!draft.equipment.canEditVideos && (
                    <div className="flex items-start gap-2 text-xs pt-1" style={{ color: 'var(--muted)' }}>
                      <Info className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />
                      <span>
                        Beginner editing guidance is included—and Connections remains strictly
                        optional if you ever want to team up with an editor.
                      </span>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>

          {/* Sticky-friendly Footer Controls */}
          <div
            className="mt-10 flex items-center justify-between gap-4 border-t pt-6"
            style={{ borderColor: 'var(--line)' }}
          >
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="kz-btn kz-btn-ghost"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            ) : onBackToIntro ? (
              <button type="button" onClick={onBackToIntro} className="kz-btn kz-btn-ghost">
                <ArrowLeft className="h-4 w-4" />
                <span>Welcome</span>
              </button>
            ) : (
              <div />
            )}

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                className="kz-btn"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={handleFinish} className="kz-btn">
                <span>Build my journey</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
