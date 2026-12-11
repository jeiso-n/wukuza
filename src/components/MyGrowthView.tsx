import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  Briefcase,
  Check,
  Compass,
  ExternalLink,
  Globe,
  Play,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { getFieldById } from '../data/fieldsData';
import {
  ALL_PLATFORMS,
  getCountryByCode,
  getCountryPlatformMonetization,
} from '../data/monetizationData';
import { getRecommendedSuccessStories } from '../lib/kuzavaneEngine';
import type { DiscoverSubTab, NavSection } from '../types/kuzavane';
import { Avatar } from './Avatar';
import { PlatformIcon } from './PlatformIcon';

interface MyGrowthViewProps {
  onNavigate: (section: NavSection, entityId?: string, discoverTab?: DiscoverSubTab) => void;
  onContinueLearning: (levelId?: string, lessonId?: string) => void;
  onOpenAiCoach: (prompt?: string) => void;
}

export function MyGrowthView({
  onNavigate,
  onContinueLearning,
  onOpenAiCoach,
}: MyGrowthViewProps) {
  const {
    state,
    learningProgress,
    totalXp,
    setActivePlatform,
    addSecondaryPlatform,
    toggleConnectProfile,
  } = useKuzavane();
  const [showAddPlatform, setShowAddPlatform] = useState(false);

  const country = getCountryByCode(state.onboarding.countryCode);
  const field = getFieldById(state.onboarding.selectedField);
  const monetization = getCountryPlatformMonetization(
    state.onboarding.countryCode,
    state.activePlatform
  );
  const recommendedStories = getRecommendedSuccessStories(
    state.onboarding.countryCode,
    state.activePlatform,
    state.onboarding.selectedField
  ).slice(0, 2);

  const remainingPlatforms = ALL_PLATFORMS.filter(
    (p) => !state.onboarding.addedPlatforms.includes(p)
  );

  const nextLessonTarget = learningProgress.nextLesson;
  const currentLevel = learningProgress.currentLevel;

  const trimmedName = state.onboarding.displayName.trim();
  const firstName = trimmedName ? trimmedName.split(' ')[0] : '';
  const pathwayLabel =
    state.onboarding.participationPathway === 'commission'
      ? 'Work with a creator'
      : state.onboarding.participationPathway === 'coordinate'
        ? 'Manage & coordinate creators'
        : 'Create yourself';
  const recommendedPeople = state.profiles.filter((p) => !p.isCurrentUser).slice(0, 3);
  const journeyDots = learningProgress.levels.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Figma Editorial Page Intro */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="kz-section-label">
            {country.name} · {state.activePlatform} · {field.shortLabel} · {pathwayLabel}
          </span>
          <h1
            className="mt-2 font-display font-medium tracking-[-0.045em]"
            style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1.08 }}
          >
            {firstName ? `Welcome back, ${firstName}` : 'Welcome back'}{' '}
            <span style={{ color: 'var(--primary)' }}>—</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm sm:text-[15px] leading-relaxed" style={{ color: 'var(--muted)' }}>
            Goal: <strong style={{ color: 'var(--ink)' }}>{state.onboarding.mainObjective}</strong>.
            Learn, connect, grow, and turn your real skills into sustainable opportunity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenAiCoach()}
            className="kz-btn kz-btn-ghost kz-btn-sm"
          >
            <Sparkles className="h-4 w-4" style={{ color: 'var(--primary)' }} />
            <span>Ask Viany</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="kz-btn kz-btn-sm"
          >
            <span>Open roadmap</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* FIGMA SIGNATURE DARK FOCUS CARD */}
      <section className="kz-dark-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="kz-focus-art lg:col-span-4 min-h-[190px] flex flex-col items-center justify-center p-8 text-white">
          <div className="kz-focus-rings" aria-hidden="true" />
          <span
            className="relative z-10 inline-grid h-16 w-16 place-items-center rounded-full"
            style={{ background: 'var(--lime)', color: 'var(--lime-ink)' }}
          >
            <Compass className="h-7 w-7" />
          </span>
          <small className="relative z-10 mt-4 font-mono text-[10px] tracking-[0.18em] uppercase text-white/90">
            STAGE {currentLevel.levelNumber} OF {learningProgress.levels.length}
          </small>
        </div>

        <div className="lg:col-span-8 p-7 sm:p-10 flex flex-col justify-center">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/65">
            CONTINUE LEARNING · {nextLessonTarget?.lesson.durationMinutes ?? 8} MIN · {totalXp} XP
          </span>
          <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-white max-w-xl">
            {nextLessonTarget?.lesson.title ?? currentLevel.title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-white/65 max-w-xl">
            {nextLessonTarget?.lesson.summary ?? currentLevel.focusSummary}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                onContinueLearning(
                  nextLessonTarget?.level.id ?? currentLevel.id,
                  nextLessonTarget?.lesson.id
                )
              }
              className="kz-btn kz-btn-light"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Continue stage</span>
            </button>
            <span className="text-xs font-mono text-white/55">
              {learningProgress.completedLessons} of {learningProgress.totalLessons} lessons ·{' '}
              {learningProgress.completionPct}% complete
            </span>
          </div>
        </div>
      </section>

      {/* Multi-Platform Switcher Strip */}
      <section className="kz-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="kz-section-label mr-1">Your platforms:</span>
            {state.onboarding.addedPlatforms.map((platform) => {
              const isActive = platform === state.activePlatform;
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => setActivePlatform(platform)}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer"
                  style={{
                    borderColor: isActive ? 'var(--primary)' : 'var(--line)',
                    background: isActive ? 'var(--primary-soft)' : 'var(--bg)',
                    color: isActive ? 'var(--primary)' : 'var(--muted)',
                  }}
                >
                  <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
                  <span>{platform}</span>
                </button>
              );
            })}

            {remainingPlatforms.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAddPlatform((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full border border-dashed px-3 py-1.5 text-xs font-medium cursor-pointer"
                style={{ borderColor: 'var(--line-strong)', color: 'var(--muted)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add platform</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('discover', undefined, 'platforms')}
            className="text-xs font-semibold hover:underline cursor-pointer"
            style={{ color: 'var(--primary)' }}
          >
            Compare {country.name} rules →
          </button>
        </div>

        {showAddPlatform && remainingPlatforms.length > 0 && (
          <div
            className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border p-3"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)' }}
          >
            <span className="text-xs mr-1" style={{ color: 'var(--muted)' }}>
              Add platform (progress preserved):
            </span>
            {remainingPlatforms.map((platform) => (
              <button
                key={platform}
                type="button"
                onClick={() => {
                  addSecondaryPlatform(platform);
                  setShowAddPlatform(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium cursor-pointer"
                style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
              >
                <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
                <span>{platform}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* FIGMA DASHBOARD GRID: JOURNEY LINE + NEXT BEST ACTION */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Current Journey Stepper */}
        <section className="kz-card p-6 lg:col-span-7 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="kz-section-label">CURRENT JOURNEY</span>
              <h3 className="mt-1.5 font-display text-xl font-semibold">
                {state.activePlatform} Growth Path
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="inline-flex items-center gap-1 text-xs font-bold cursor-pointer"
              style={{ color: 'var(--primary)' }}
            >
              <span>Open roadmap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="my-6">
            <div className="flex items-center">
              {journeyDots.map((lvl, idx) => {
                const done = lvl.lessons.every((l) => state.completedLessonIds.includes(l.id));
                const isNow = lvl.id === currentLevel.id && !done;
                return (
                  <div key={lvl.id} className="flex flex-1 items-center last:flex-none">
                    <button
                      type="button"
                      onClick={() => onContinueLearning(lvl.id)}
                      title={`Stage ${lvl.levelNumber}: ${lvl.title}`}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-bold transition-all cursor-pointer"
                      style={{
                        background: done ? 'var(--primary)' : 'var(--surface)',
                        borderColor: done || isNow ? 'var(--primary)' : 'var(--line-strong)',
                        color: done ? 'var(--primary-ink)' : isNow ? 'var(--primary)' : 'var(--muted)',
                        boxShadow: isNow ? '0 0 0 5px var(--primary-soft)' : 'none',
                      }}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : lvl.levelNumber}
                    </button>
                    {idx < journeyDots.length - 1 && (
                      <div
                        className="h-[2px] flex-1"
                        style={{ background: done ? 'var(--primary)' : 'var(--line)' }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-2.5 hidden sm:flex justify-between text-[10px]" style={{ color: 'var(--muted)' }}>
              {journeyDots.map((lvl) => (
                <span
                  key={lvl.id}
                  className="w-1/5 truncate text-center font-medium"
                  style={{
                    color: lvl.id === currentLevel.id ? 'var(--primary)' : 'var(--muted)',
                  }}
                >
                  {lvl.title.split(' ').slice(0, 2).join(' ')}
                </span>
              ))}
            </div>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs"
            style={{ borderColor: 'var(--line)' }}
          >
            <div>
              <strong style={{ color: 'var(--primary)' }}>{learningProgress.completionPct}%</strong>{' '}
              complete ·{' '}
              <span style={{ color: 'var(--muted)' }}>
                {learningProgress.completedLessons}/{learningProgress.totalLessons} lessons ·{' '}
                {learningProgress.completedAssignments}/{learningProgress.levels.length} tasks saved
              </span>
            </div>
            <span className="font-mono text-[11px]" style={{ color: 'var(--success)' }}>
              {monetization.directAvailability} ({country.code})
            </span>
          </div>
        </section>

        {/* Next Best Action + Niche / AI Shortcut */}
        <section className="kz-card p-6 lg:col-span-5 flex flex-col justify-between relative">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="kz-section-label">YOUR NICHE &amp; NEXT STEP</span>
              <h3 className="mt-2 font-display text-lg font-semibold leading-snug">
                {state.onboarding.selectedNiche?.title || 'Define your niche direction'}
              </h3>
            </div>
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
              style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <Sparkles className="h-5 w-5" />
            </span>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
            {state.onboarding.selectedNiche?.angle ||
              'Turn your real skills, trade, or passion into a focused topic people search for and trust.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 pt-4 border-t" style={{ borderColor: 'var(--line)' }}>
            <button
              type="button"
              onClick={() => onNavigate('discover', undefined, 'niche')}
              className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              style={{ color: 'var(--primary)' }}
            >
              <span>{state.onboarding.selectedNiche ? 'Refine niche' : 'Start niche workshop'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <span style={{ color: 'var(--line-strong)' }}>·</span>
            <button
              type="button"
              onClick={() =>
                onOpenAiCoach(
                  `Suggest 2 realistic content ideas for ${field.label} on ${state.activePlatform} in ${country.name}.`
                )
              }
              className="inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
              style={{ color: 'var(--muted)' }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--primary)' }} />
              <span>Brainstorm with AI</span>
            </button>
          </div>
        </section>
      </div>

      {/* REAL VERIFIED EXAMPLES & COUNTRY MONETIZATION ROW */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="kz-section-label">REAL PROOF IN {country.name.toUpperCase()}</span>
            <h2 className="mt-1 font-display text-2xl font-medium tracking-tight">
              Verified examples matched to your path
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover', undefined, 'stories')}
            className="inline-flex items-center gap-1 text-xs font-bold cursor-pointer"
            style={{ color: 'var(--primary)' }}
          >
            <span>Browse all stories</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recommendedStories.map((story) => (
            <article key={story.id} className="kz-card p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <Award className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                    <span>{story.name}</span>
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      background:
                        story.verificationStatus === 'Verified Public Example'
                          ? 'var(--success-soft)'
                          : 'var(--warning-soft)',
                      color:
                        story.verificationStatus === 'Verified Public Example'
                          ? 'var(--success)'
                          : 'var(--warning)',
                    }}
                  >
                    {story.verificationStatus}
                  </span>
                </div>
                <p className="mt-1 text-[11px]" style={{ color: 'var(--muted)' }}>
                  {story.countryName} · {story.platform} · {story.niche}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed">{story.beginnerLesson}</p>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t text-[11px]" style={{ borderColor: 'var(--line)' }}>
                <span style={{ color: 'var(--muted)' }}>{story.sourceLabel}</span>
                <a
                  href={story.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold hover:underline"
                  style={{ color: 'var(--primary)' }}
                >
                  <span>Inspect</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FIGMA OPPORTUNITIES WORTH EXPLORING */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="kz-section-label">MATCHED TO YOUR GOALS</span>
            <h2 className="mt-1 font-display text-2xl font-medium tracking-tight">
              Opportunities &amp; people to grow with
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('connections')}
            className="inline-flex items-center gap-1 text-xs font-bold cursor-pointer"
            style={{ color: 'var(--primary)' }}
          >
            <span>Explore network</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {state.opportunities.slice(0, 2).map((opp, idx) => (
            <button
              key={opp.id}
              type="button"
              onClick={() => onNavigate('connections', opp.id)}
              className="kz-card flex items-center gap-4 p-4 text-left transition-all hover:translate-x-0.5 cursor-pointer"
            >
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
                style={{
                  background: idx === 0 ? 'var(--coral-soft)' : 'var(--primary-soft)',
                  color: idx === 0 ? 'var(--coral)' : 'var(--primary)',
                }}
              >
                {idx === 0 ? <Users className="h-5 w-5" /> : <Briefcase className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <small className="font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                  {opp.compensationType} · {opp.ownerLocation}
                </small>
                <h3 className="mt-0.5 font-display text-sm font-semibold truncate">{opp.title}</h3>
                <p className="mt-0.5 text-xs truncate" style={{ color: 'var(--muted)' }}>
                  {opp.productOrService}
                </p>
              </div>
              <Bookmark className="h-4 w-4 shrink-0" style={{ color: 'var(--muted)' }} />
            </button>
          ))}
        </div>

        {/* Figma 3-Card People Preview */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {recommendedPeople.map((person) => (
            <article key={person.id} className="kz-card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Avatar
                    name={person.name}
                    initials={person.initials}
                    avatarUrl={person.avatarUrl}
                    size="md"
                  />
                  <span className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
                    {person.location}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-sm font-semibold">{person.name}</h3>
                <p className="text-xs font-medium" style={{ color: 'var(--primary)' }}>
                  {person.roleLabel}
                </p>
                <p className="mt-2 text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--muted)' }}>
                  {person.bio}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {person.skills.slice(0, 2).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border px-2.5 py-0.5 text-[10px]"
                      style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleConnectProfile(person.id)}
                className="mt-4 flex w-full items-center justify-center gap-1.5 border-t pt-3 text-xs font-bold cursor-pointer"
                style={{
                  borderColor: 'var(--line)',
                  color: person.connected ? 'var(--success)' : 'var(--primary)',
                }}
              >
                {person.connected ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Connected</span>
                  </>
                ) : (
                  <>
                    <span>Connect</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Honest Country Monetization Footer Banner */}
      <section className="kz-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3 text-xs">
          <Globe className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />
          <div>
            <strong>
              {country.name} · {state.activePlatform} Direct Monetization:{' '}
              <span style={{ color: 'var(--primary)' }}>{monetization.directAvailability}</span>.
            </strong>{' '}
            <span style={{ color: 'var(--muted)' }}>{monetization.directSummary}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('progress')}
          className="shrink-0 text-xs font-bold hover:underline cursor-pointer"
          style={{ color: 'var(--primary)' }}
        >
          Log business outcomes →
        </button>
      </section>
    </div>
  );
}
