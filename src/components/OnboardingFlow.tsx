import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Compass,
  ExternalLink,
  Globe,
  Search,
  Sparkles,
  Users,
  Video,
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
} from '../lib/kuzavaneEngine';
import type {
  ContentProductionPreference,
  OnboardingProfile,
  ParticipationPathway,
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

const PATHWAY_OPTIONS: {
  id: ParticipationPathway;
  title: string;
  desc: string;
  example: string;
  icon: typeof Video;
}[] = [
  {
    id: 'create',
    title: 'Create yourself',
    desc: 'Learn how the platform works and produce your own content—on camera or faceless.',
    example: 'Best if you want to film, write, record, or publish directly.',
    icon: Video,
  },
  {
    id: 'commission',
    title: 'Work with a creator',
    desc: 'Learn platform strategy and audience growth so you can brief and commission creators for your brand or business.',
    example: 'Example: A business owner defines what content they need and pays a creator to produce it.',
    icon: Briefcase,
  },
  {
    id: 'coordinate',
    title: 'Manage & coordinate creators',
    desc: 'Learn platform operations to organize creators, content production, and social media growth for businesses or individuals.',
    example: 'Best if you want to operate accounts, manage deliverables, or build a coordination service.',
    icon: Users,
  },
];

const CONTENT_PREFS: {
  id: ContentProductionPreference;
  label: string;
}[] = [
  { id: 'face', label: 'On camera' },
  { id: 'faceless', label: 'Faceless' },
  { id: 'both', label: 'Both' },
  { id: 'unsure', label: 'Not sure yet' },
];

const ASIDE_QUOTES: Record<number, { quote: string; caption: string }> = {
  1: {
    quote: '“Start where you are. Kuzavane adapts to your country, platform, and goals.”',
    caption: 'Country-aware guidance built for real-world opportunities.',
  },
  2: {
    quote: '“One focused platform beats spreading yourself thin across seven feeds.”',
    caption: 'You can add more platforms anytime without losing progress.',
  },
  3: {
    quote: '“Direction comes first. Pick your field and what you want social media to do for you.”',
    caption: 'Shapes your roadmap, examples, and Viany coaching context.',
  },
  4: {
    quote: '“Clear facts first—know how monetization actually works in your country.”',
    caption: 'Linked directly to official platform policies.',
  },
  5: {
    quote: '“There is no single creator mold. Study different models, then build your own.”',
    caption: 'Verified public channels paired with clearly labeled educational patterns.',
  },
  6: {
    quote: '“Understanding social media does not mean you have to film everything yourself.”',
    caption: 'Create directly, commission creators, or coordinate social operations.',
  },
  7: {
    quote: '“Grow with direction. Learn. Connect. Grow. Earn.”',
    caption: 'Your personalized Kuzavane roadmap and Viany AI coach are ready.',
  },
};

function getPathwayLabel(pathway: ParticipationPathway): string {
  if (pathway === 'commission') return 'Work with a creator';
  if (pathway === 'coordinate') return 'Manage & coordinate creators';
  return 'Create yourself';
}

export function OnboardingFlow({ onBackToIntro }: OnboardingFlowProps) {
  const { state, completeOnboarding, skipToDemoProfile } = useKuzavane();
  const [step, setStep] = useState<number>(1);
  const [countrySearch, setCountrySearch] = useState('');
  const [fieldPicked, setFieldPicked] = useState<boolean>(Boolean(state.onboarding.selectedSubfield));
  const countryListRef = useRef<HTMLDivElement | null>(null);

  const [draft, setDraft] = useState<OnboardingProfile>({
    ...state.onboarding,
    displayName: state.onboarding.completed ? state.onboarding.displayName : '',
    countryCode: state.onboarding.completed ? state.onboarding.countryCode : '',
    primaryPlatform: state.onboarding.primaryPlatform || 'YouTube',
    selectedField: state.onboarding.selectedField || 'business',
    participationPathway: state.onboarding.participationPathway || 'create',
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

  const hasSelectedCountry = draft.countryCode.trim().length > 0;
  const selectedCountry = hasSelectedCountry
    ? getCountryByCode(draft.countryCode)
    : { code: '', name: 'your country', region: 'Global', hasVerifiedData: false };

  const activeField = getFieldById(draft.selectedField);

  const matchedStories = useMemo(
    () =>
      getMatchedSuccessStories(
        draft.countryCode || 'UG',
        selectedCountry.name,
        draft.primaryPlatform,
        3
      ),
    [draft.countryCode, selectedCountry.name, draft.primaryPlatform]
  );

  const monetization = useMemo(
    () =>
      getCountryPlatformMonetization(
        draft.countryCode || 'UG',
        draft.primaryPlatform
      ),
    [draft.countryCode, draft.primaryPlatform]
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
  const primaryOfficialSource = monetization.officialSources[0];
  const canContinue = step === 1 ? hasSelectedCountry : true;
  const asideCopy = ASIDE_QUOTES[step] ?? ASIDE_QUOTES[1];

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
      displayName: draft.displayName.trim(),
      countryCode: draft.countryCode || 'UG',
      selectedSubfield: draft.selectedSubfield || activeField.subfields[0],
      selectedNiche: chosenNiche,
      addedPlatforms: [draft.primaryPlatform],
      completed: true,
    });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--surface)', color: 'var(--ink)' }}>
      {/* Editorial Onboarding Header */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-md"
        style={{
          borderColor: 'var(--line)',
          background: 'color-mix(in srgb, var(--surface) 92%, transparent)',
        }}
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
              background: 'var(--accent)',
            }}
          />
        </div>
      </header>

      {/* 2-Column Split Onboarding Grid */}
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
        <main className="lg:col-span-8 flex flex-col justify-between px-5 py-8 sm:px-10 lg:px-14 lg:py-12 max-w-[840px] w-full">
          <div>
            {/* STEP 1 — COUNTRY & OPTIONAL NAME */}
            {step === 1 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>Step 1 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    Where in the world are you based?
                  </h1>
                  <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                    We tailor platform monetization rules and relevant examples to your country.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="country-search"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--muted)' }}
                    >
                      Search your country <span style={{ color: 'var(--ink)' }}>(required)</span>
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
                        placeholder="Search country..."
                        className="w-full bg-transparent text-sm"
                        style={{ color: 'var(--ink)' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="learner-name"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--muted)' }}
                    >
                      Your name (optional)
                    </label>
                    <input
                      id="learner-name"
                      type="text"
                      value={draft.displayName}
                      onChange={(e) => setDraft((d) => ({ ...d, displayName: e.target.value }))}
                      placeholder="Leave blank if you prefer"
                      className="w-full h-12 rounded-xl border px-3.5 text-sm"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
                    />
                  </div>
                </div>

                <div
                  ref={countryListRef}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto no-scrollbar pt-1"
                >
                  {filteredCountries.map((country) => {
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
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold truncate">{country.name}</div>
                          <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                            {country.region}
                          </div>
                        </div>
                        <span
                          className="grid h-5 w-5 shrink-0 place-items-center rounded-full border"
                          style={{
                            borderColor: selected ? 'var(--primary)' : 'var(--line-strong)',
                            background: selected ? 'var(--primary)' : 'transparent',
                            color: 'var(--primary-ink)',
                          }}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {!hasSelectedCountry && (
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    Select your country above to unlock country-specific guidance.
                  </p>
                )}
              </section>
            )}

            {/* STEP 2 — STARTING PLATFORM */}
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
                    Focus on one platform first. You can add others anytime.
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
                              color: 'var(--primary-ink)',
                            }}
                          >
                            {selected && <Check className="h-3 w-3" />}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                          {guide.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* STEP 3 — FIELD & PRIMARY GOAL */}
            {step === 3 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>{selectedCountry.name} · {draft.primaryPlatform} · Step 3 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    Choose your field and main goal
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    This tailors your roadmap and examples without a long setup form.
                  </p>
                </div>

                {/* Field Selection */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                    1. Your field
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {KUZAVANE_FIELDS.map((field) => {
                      const active = draft.selectedField === field.id;
                      return (
                        <button
                          key={field.id}
                          type="button"
                          onClick={() => {
                            setFieldPicked(true);
                            setDraft((d) => ({
                              ...d,
                              selectedField: field.id,
                              selectedSubfield: field.subfields[0],
                            }));
                          }}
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
                        </button>
                      );
                    })}
                  </div>

                  {/* Progressive Disclosure for Subfields */}
                  {fieldPicked && (
                    <div
                      className="rounded-xl border p-3.5 space-y-2"
                      style={{ background: 'var(--bg)', borderColor: 'var(--line)' }}
                    >
                      <div className="text-[11px] font-semibold" style={{ color: 'var(--muted)' }}>
                        Optional focus inside <span style={{ color: 'var(--ink)' }}>{activeField.shortLabel}</span>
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
                                color: activeSub ? 'var(--primary-ink)' : 'var(--muted)',
                              }}
                            >
                              {sub}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Primary Goal Selection */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                    2. Primary goal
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
              </section>
            )}

            {/* STEP 4 — PLATFORM MONETIZATION REALITY (CONCISE SINGLE CARD) */}
            {step === 4 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>{selectedCountry.name} · {draft.primaryPlatform} · Step 4 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    {draft.primaryPlatform} monetization in {selectedCountry.name}
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    Clear country facts before you plan your next steps.
                  </p>
                </div>

                <div className="kz-card p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <PlatformIcon platform={draft.primaryPlatform} className="h-5 w-5" />
                      <span className="kz-section-label">Direct Platform Monetization</span>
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

                  <div className="space-y-2.5">
                    <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight">
                      {monetization.directAvailability} in {selectedCountry.name}
                    </h2>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {monetization.directSummary}
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                      Detailed revenue mechanics and business income strategies are covered inside
                      your lessons.
                    </p>
                  </div>

                  {primaryOfficialSource && (
                    <div className="border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                      <a
                        href={primaryOfficialSource.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold underline underline-offset-4 hover:opacity-80"
                        style={{ color: 'var(--primary)' }}
                      >
                        <span>{primaryOfficialSource.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* STEP 5 — DIFFERENT WAYS PEOPLE USE THE PLATFORM */}
            {step === 5 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>{selectedCountry.name} · {draft.primaryPlatform} · Step 5 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    Different ways people use {draft.primaryPlatform}
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    There is no single formula—on camera, faceless, or practical skill-based.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchedStories.stories.map((story) => {
                    const who = story.shortWho || story.niche;
                    const diff = story.shortDiff || story.contentType;
                    const lesson = story.shortLesson || story.beginnerLesson;
                    return (
                      <article
                        key={story.id}
                        className="kz-card flex flex-col justify-between overflow-hidden"
                      >
                        <div>
                          <StoryMediaHeader story={story} compact />
                          <div className="p-4 space-y-2 text-xs leading-relaxed">
                            <p style={{ color: 'var(--ink)' }}>{who}</p>
                            <p style={{ color: 'var(--muted)' }}>
                              <strong style={{ color: 'var(--ink)' }}>Approach: </strong>
                              {diff}
                            </p>
                            <p className="border-t pt-2" style={{ borderColor: 'var(--line)' }}>
                              <strong style={{ color: 'var(--ink)' }}>Lesson: </strong>
                              {lesson}
                            </p>
                          </div>
                        </div>
                        <div
                          className="flex items-center justify-between gap-2 border-t px-4 py-2.5 text-[11px]"
                          style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                        >
                          <span className="truncate">{story.verificationStatus}</span>
                          <a
                            href={story.publicUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 font-semibold underline underline-offset-4 hover:opacity-80"
                            style={{ color: 'var(--primary)' }}
                          >
                            <span>{story.verificationStatus === 'Verified Public Example' ? 'Channel' : 'Info'}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="kz-dark-card p-5 space-y-1">
                  <h2 className="font-display text-base font-semibold text-white">
                    You don&apos;t have to host a podcast, appear on camera, or copy anyone&apos;s
                    style.
                  </h2>
                  <p className="text-xs text-white/70">
                    Use {draft.primaryPlatform} in a way that fits your strengths and goals.
                  </p>
                </div>
              </section>
            )}

            {/* STEP 6 — PARTICIPATION PATHWAYS */}
            {step === 6 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>Your pathway · Step 6 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    How do you want to participate?
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    Understanding social media doesn&apos;t mean you have to film everything
                    yourself. You can change this anytime.
                  </p>
                </div>

                <div className="space-y-3">
                  {PATHWAY_OPTIONS.map((pathway) => {
                    const Icon = pathway.icon;
                    const selected = draft.participationPathway === pathway.id;
                    return (
                      <button
                        key={pathway.id}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({ ...d, participationPathway: pathway.id }))
                        }
                        className="w-full rounded-xl border p-4 sm:p-5 text-left transition-all cursor-pointer"
                        style={{
                          borderColor: selected ? 'var(--primary)' : 'var(--line)',
                          background: selected ? 'var(--primary-soft)' : 'var(--bg)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <span
                              className="mt-0.5 inline-grid h-9 w-9 shrink-0 place-items-center rounded-xl border"
                              style={{
                                borderColor: selected ? 'var(--primary)' : 'var(--line)',
                                background: selected ? 'var(--primary)' : 'var(--surface)',
                                color: selected ? 'var(--primary-ink)' : 'var(--ink)',
                              }}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="space-y-1">
                              <div className="font-display text-base font-semibold">
                                {pathway.title}
                              </div>
                              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                                {pathway.desc}
                              </p>
                              <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                                {pathway.example}
                              </p>
                            </div>
                          </div>

                          <span
                            className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border"
                            style={{
                              borderColor: selected ? 'var(--primary)' : 'var(--line-strong)',
                              background: selected ? 'var(--primary)' : 'transparent',
                              color: 'var(--primary-ink)',
                            }}
                          >
                            {selected && <Check className="h-3 w-3" />}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Camera / Face / Faceless preference ONLY when Create Yourself is selected */}
                {draft.participationPathway === 'create' && (
                  <div
                    className="rounded-xl border p-4 space-y-3"
                    style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                  >
                    <div>
                      <div className="text-xs font-semibold">
                        How do you prefer to appear? (optional)
                      </div>
                      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--muted)' }}>
                        A smartphone is enough to start—upgrade equipment only when it makes sense.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {CONTENT_PREFS.map((pref) => {
                        const active = draft.contentPreference === pref.id;
                        return (
                          <button
                            key={pref.id}
                            type="button"
                            onClick={() => setDraft((d) => ({ ...d, contentPreference: pref.id }))}
                            className="rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer"
                            style={{
                              borderColor: active ? 'var(--primary)' : 'var(--line)',
                              background: active ? 'var(--primary)' : 'var(--surface)',
                              color: active ? 'var(--primary-ink)' : 'var(--muted)',
                            }}
                          >
                            {pref.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* STEP 7 — PERSONALIZED ROADMAP READY */}
            {step === 7 && (
              <section className="space-y-6">
                <div>
                  <div className="kz-eyebrow">
                    <span className="kz-eyebrow-line" />
                    <span>Ready to begin · Step 7 of {TOTAL_STEPS}</span>
                  </div>
                  <h1 className="mt-4 font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em]">
                    Your {draft.primaryPlatform} roadmap is ready
                  </h1>
                  <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                    Tailored for {selectedCountry.name}, {activeField.shortLabel}, and your{' '}
                    <strong style={{ color: 'var(--ink)' }}>
                      {getPathwayLabel(draft.participationPathway).toLowerCase()}
                    </strong>{' '}
                    pathway.
                  </p>
                </div>

                <div className="kz-dark-card p-6 space-y-4">
                  <div
                    className="flex flex-wrap items-center gap-2 text-xs font-mono"
                    style={{ color: 'var(--lime)' }}
                  >
                    <Globe className="h-4 w-4" />
                    <span>
                      {selectedCountry.name} · {draft.primaryPlatform} ·{' '}
                      {getPathwayLabel(draft.participationPathway)}
                    </span>
                  </div>

                  <div>
                    <div className="text-xs text-white/60">Starting stage</div>
                    <h2 className="mt-1 font-display text-xl font-semibold text-white">
                      Stage {firstLevel.levelNumber}: {firstLevel.title}
                    </h2>
                    <p className="mt-1 text-sm text-white/75">{firstLevel.focusSummary}</p>
                  </div>

                  <div className="rounded-xl border border-white/15 bg-white/5 p-4 text-xs text-white/80 space-y-1.5">
                    <div>
                      <strong className="text-white">Goal: </strong>
                      {draft.mainObjective}
                    </div>
                    <div>
                      <strong className="text-white">First practical task: </strong>
                      {firstLevel.practicalAssignment.title}
                    </div>
                  </div>
                </div>

                <div
                  className="kz-card p-5 flex items-start gap-3.5"
                  style={{ borderColor: 'var(--line)' }}
                >
                  <span
                    className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                    style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
                  >
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-sm font-semibold">
                      Meet Viany, your Kuzavane AI coach
                    </h3>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                      Viany is available inside your workspace whenever you want help understanding
                      a lesson, choosing a niche, or planning your next step.
                    </p>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Footer Controls */}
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
                disabled={!canContinue}
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                className="kz-btn"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={handleFinish} className="kz-btn">
                <span>Start my roadmap</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
