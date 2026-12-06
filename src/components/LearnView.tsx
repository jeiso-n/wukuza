import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileCheck2,
  Globe,
  Info,
  Save,
  ShieldCheck,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { PLATFORM_CURRICULA, PLATFORM_GUIDES } from '../data/curriculumData';
import { ALL_PLATFORMS, getCountryByCode, getCountryPlatformMonetization } from '../data/monetizationData';
import { recommendBeginnerTools } from '../lib/carbonEngine';
import type { ContentProductionPreference, NavSection } from '../types/carbon';
import { PlatformIcon } from './PlatformIcon';

interface LearnViewProps {
  initialLevelId?: string;
  initialLessonId?: string;
  onNavigate: (section: NavSection) => void;
}

export function LearnView({ initialLevelId, initialLessonId, onNavigate }: LearnViewProps) {
  const {
    state,
    learningProgress,
    setActivePlatform,
    toggleLessonComplete,
    toggleChecklistItem,
    saveAssignmentResponse,
  } = useCarbon();

  const levels = PLATFORM_CURRICULA[state.activePlatform] ?? PLATFORM_CURRICULA.YouTube;
  const guide = PLATFORM_GUIDES[state.activePlatform];
  const country = getCountryByCode(state.onboarding.countryCode);
  const monetization = getCountryPlatformMonetization(
    state.onboarding.countryCode,
    state.activePlatform
  );

  const [selectedLevelId, setSelectedLevelId] = useState<string>(
    initialLevelId && levels.some((l) => l.id === initialLevelId)
      ? initialLevelId
      : learningProgress.currentLevel.id
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialLessonId || learningProgress.nextLesson?.lesson.id || levels[0].lessons[0].id
  );
  const [productionFilter, setProductionFilter] = useState<'all' | 'face' | 'faceless'>(
    state.onboarding.contentPreference === 'face'
      ? 'face'
      : state.onboarding.contentPreference === 'faceless'
        ? 'faceless'
        : 'all'
  );
  const [draftAssignment, setDraftAssignment] = useState<string>('');

  // Sync level/lesson whenever platform or explicit jump target changes
  useEffect(() => {
    const targetLevel =
      (initialLevelId && levels.find((l) => l.id === initialLevelId)) ||
      levels.find((l) => l.id === learningProgress.currentLevel.id) ||
      levels[0];
    setSelectedLevelId(targetLevel.id);

    const targetLesson =
      (initialLessonId && targetLevel.lessons.find((ls) => ls.id === initialLessonId)) ||
      targetLevel.lessons.find((ls) => !state.completedLessonIds.includes(ls.id)) ||
      targetLevel.lessons[0];
    setSelectedLessonId(targetLesson.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.activePlatform, initialLevelId, initialLessonId]);

  const activeLevel = useMemo(
    () => levels.find((l) => l.id === selectedLevelId) ?? levels[0],
    [levels, selectedLevelId]
  );

  const visibleLessons = useMemo(() => {
    if (activeLevel.id !== 'yt-l6' || productionFilter === 'all') {
      return activeLevel.lessons;
    }
    return activeLevel.lessons.filter(
      (lesson) => !lesson.track || lesson.track === 'all' || lesson.track === productionFilter
    );
  }, [activeLevel, productionFilter]);

  const activeLesson = useMemo(
    () =>
      visibleLessons.find((ls) => ls.id === selectedLessonId) ??
      visibleLessons[0] ??
      activeLevel.lessons[0],
    [visibleLessons, selectedLessonId, activeLevel]
  );

  useEffect(() => {
    setDraftAssignment(state.assignmentResponses[activeLevel.practicalAssignment.id] ?? '');
  }, [activeLevel.practicalAssignment.id, state.assignmentResponses]);

  const recommendedTools = useMemo(() => {
    const pref: ContentProductionPreference =
      productionFilter === 'all' ? state.onboarding.contentPreference : productionFilter;
    return recommendBeginnerTools(state.onboarding.equipment, pref);
  }, [state.onboarding.equipment, state.onboarding.contentPreference, productionFilter]);

  const handleSelectLevel = (levelId: string) => {
    setSelectedLevelId(levelId);
    const lvl = levels.find((l) => l.id === levelId);
    if (lvl) {
      const next =
        lvl.lessons.find((ls) => !state.completedLessonIds.includes(ls.id)) ?? lvl.lessons[0];
      setSelectedLessonId(next.id);
    }
  };

  const handleAdvanceLesson = () => {
    const idx = visibleLessons.findIndex((l) => l.id === activeLesson.id);
    if (idx >= 0 && idx < visibleLessons.length - 1) {
      setSelectedLessonId(visibleLessons[idx + 1].id);
      return;
    }
    const levelIdx = levels.findIndex((l) => l.id === activeLevel.id);
    if (levelIdx >= 0 && levelIdx < levels.length - 1) {
      handleSelectLevel(levels[levelIdx + 1].id);
    }
  };

  const isLessonDone = state.completedLessonIds.includes(activeLesson.id);
  const savedAssignmentText = state.assignmentResponses[activeLevel.practicalAssignment.id] ?? '';

  return (
    <div className="space-y-6">
      {/* Platform Switcher & Active Curriculum Progress Header */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#22D399]">
              Guided Learning Center · {country.name}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F3F4F6]">
              {state.activePlatform} Growth Curriculum
            </h1>
            <p className="mt-1 text-sm text-[#9CA3AF]">{guide.tagline}</p>
          </div>

          <div className="min-w-[220px] space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#9CA3AF]">Path completion</span>
              <span className="font-mono font-semibold tabular-nums text-[#22D399]">
                {learningProgress.completionPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#232B36]">
              <div
                className="h-full rounded-full bg-[#22D399] transition-all"
                style={{ width: `${learningProgress.completionPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#6B7280]">
              {learningProgress.completedLessons}/{learningProgress.totalLessons} lessons ·{' '}
              {learningProgress.completedAssignments}/{learningProgress.levels.length} assignments
              saved
            </p>
          </div>
        </div>

        {/* Switch across all 7 platforms without losing progress */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#232B36] pt-4">
          {ALL_PLATFORMS.map((platform) => {
            const isActive = platform === state.activePlatform;
            const isAdded = state.onboarding.addedPlatforms.includes(platform);
            return (
              <button
                key={platform}
                type="button"
                onClick={() => setActivePlatform(platform)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#22D399] bg-[#22D399]/10 text-[#22D399]'
                    : isAdded
                      ? 'border-[#232B36] bg-[#171C23] text-[#F3F4F6] hover:border-[#374151]'
                      : 'border-[#232B36] bg-[#0B0E11] text-[#9CA3AF] hover:border-[#374151] hover:text-[#F3F4F6]'
                }`}
              >
                <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
                {platform}
                {platform === 'YouTube' && <span className="text-[10px] opacity-75">· 8 Levels</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* Country Monetization Callout for Active Platform */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#232B36] bg-[#12161C] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
          <div className="text-xs leading-relaxed text-[#9CA3AF]">
            <span className="font-semibold text-[#F3F4F6]">
              {country.name} · {state.activePlatform} Direct Monetization:{' '}
              <span
                className={
                  monetization.directAvailability === 'Officially available'
                    ? 'text-[#22D399]'
                    : monetization.directAvailability === 'Indirect business model' ||
                        monetization.directAvailability === 'Limited features'
                      ? 'text-[#38BDF8]'
                      : 'text-[#F59E0B]'
                }
              >
                {monetization.directAvailability}
              </span>
              .
            </span>{' '}
            {monetization.directSummary}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('platforms')}
          className="shrink-0 text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
        >
          Full rules →
        </button>
      </section>

      {/* Non-YouTube Comprehensive 11-Dimension Platform Guide Overview */}
      {state.activePlatform !== 'YouTube' && (
        <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#38BDF8]">
                Complete Platform Orientation
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#F3F4F6]">
                How {guide.platform} Works &amp; When It Fits Your Goals
              </h2>
            </div>
            <a
              href={guide.policyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF] hover:text-[#F3F4F6]"
            >
              Official {guide.platform} guidelines
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-5 border-t border-[#232B36] pt-4 md:grid-cols-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                What it is useful for
              </p>
              <p className="text-xs leading-relaxed text-[#D1D5DB]">{guide.usefulFor}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                Who benefits most
              </p>
              <p className="text-xs leading-relaxed text-[#D1D5DB]">{guide.whoBenefits}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                How the platform works
              </p>
              <p className="text-xs leading-relaxed text-[#D1D5DB]">{guide.howItWorks}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 border-t border-[#232B36] pt-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#22D399]">
                Skills Needed
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#D1D5DB]">
                {guide.skillsNeeded.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#38BDF8]">
                How to Start
              </p>
              <ol className="mt-2 space-y-1.5 text-xs text-[#D1D5DB]">
                {guide.howToStart.map((item, idx) => (
                  <li key={item}>
                    {idx + 1}. {item}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#F3F4F6]">
                What Content Works
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#D1D5DB]">
                {guide.whatContentWorks.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#F59E0B]">
                Common Mistakes &amp; Rules
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#D1D5DB]">
                {guide.commonMistakes.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-[#9CA3AF]">{guide.policySummary}</p>
            </div>
          </div>

          <div className="border-t border-[#232B36] pt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-[#9CA3AF]">
              <span className="font-semibold text-[#F3F4F6]">Alternative business paths: </span>
              {guide.alternativeBusinessOpportunities.join(' · ')}
            </div>
          </div>
        </section>
      )}

      {/* Interactive Level Rail + Active Lesson & Assignment Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Level Rail (4 cols) */}
        <aside className="rounded-xl border border-[#232B36] bg-[#12161C] p-4 lg:col-span-4 h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-[#232B36]">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-[#9CA3AF]">
              {state.activePlatform} Levels
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#6B7280]">
              {levels.length} {levels.length === 1 ? 'stage' : 'levels'}
            </span>
          </div>

          <nav className="mt-3 space-y-1.5" aria-label="Curriculum levels">
            {levels.map((level) => {
              const completedInLevel = level.lessons.filter((ls) =>
                state.completedLessonIds.includes(ls.id)
              ).length;
              const allDone = completedInLevel === level.lessons.length;
              const assignmentDone =
                (state.assignmentResponses[level.practicalAssignment.id] ?? '').trim().length >= 10;
              const isSelected = level.id === activeLevel.id;

              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => handleSelectLevel(level.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#22D399] bg-[#171C23]'
                      : 'border-transparent hover:border-[#232B36] hover:bg-[#171C23]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold text-[#22D399]">
                        LEVEL {level.levelNumber}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#F3F4F6] leading-snug">
                        {level.title}
                      </p>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        {completedInLevel}/{level.lessons.length} lessons ·{' '}
                        {assignmentDone ? 'Assignment saved' : 'Assignment pending'}
                      </p>
                    </div>
                    {allDone ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22D399]" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#374151]" />
                    )}
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Active Level Content Workspace (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Active Level Header & Lesson Selector */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-[#22D399]">
                  LEVEL {activeLevel.levelNumber} · {activeLevel.subtitle}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#F3F4F6]">
                  {activeLevel.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9CA3AF]">
                  {activeLevel.focusSummary}
                </p>
              </div>
            </div>

            {/* Level 6 Face vs. Faceless Track Toggle */}
            {activeLevel.id === 'yt-l6' && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#232B36] pt-4">
                <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                  <Video className="h-4 w-4 text-[#38BDF8]" />
                  <span>Production Track Filter:</span>
                </div>
                <div className="inline-flex rounded-lg border border-[#232B36] bg-[#0B0E11] p-1">
                  {(
                    [
                      { id: 'all', label: 'All Tracks' },
                      { id: 'face', label: 'On-Camera (Face)' },
                      { id: 'faceless', label: 'Faceless Track' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setProductionFilter(tab.id)}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        productionFilter === tab.id
                          ? 'bg-[#22D399] text-[#0B0E11]'
                          : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Lesson Tabs inside Level */}
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#232B36] pt-4">
              {visibleLessons.map((lesson, idx) => {
                const done = state.completedLessonIds.includes(lesson.id);
                const selected = lesson.id === activeLesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#F3F4F6]'
                        : 'border-[#232B36] bg-[#171C23] text-[#9CA3AF] hover:text-[#F3F4F6]'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#22D399]" />
                    ) : (
                      <span className="font-mono text-[11px] text-[#6B7280]">{idx + 1}.</span>
                    )}
                    <span>{lesson.title}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Active Lesson Reader */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
                  <BookOpen className="h-3.5 w-3.5 text-[#22D399]" />
                  <span>{activeLesson.durationMinutes} min read</span>
                  {activeLesson.track && activeLesson.track !== 'all' && (
                    <span>
                      · {activeLesson.track === 'faceless' ? 'Faceless Track' : 'On-Camera Track'}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[#F3F4F6]">
                  {activeLesson.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D1D5DB]">{activeLesson.summary}</p>
              </div>

              <button
                type="button"
                onClick={() => toggleLessonComplete(activeLesson.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isLessonDone
                    ? 'border border-[#22D399]/50 bg-[#22D399]/10 text-[#22D399]'
                    : 'bg-[#22D399] text-[#0B0E11] hover:bg-[#1EC18B]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isLessonDone ? 'Completed' : 'Mark lesson complete'}
              </button>
            </div>

            {/* Key Takeaways */}
            <div className="border-t border-[#232B36] pt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">
                Key Concepts &amp; Practical Reality
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#D1D5DB]">
                {activeLesson.keyPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22D399]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actionable Checklist */}
            <div className="border-t border-[#232B36] pt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">
                Action Checklist
              </p>
              <div className="mt-3 space-y-2">
                {activeLesson.checklist.map((item) => {
                  const checked = state.completedChecklistIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className="flex items-start gap-3 rounded-lg border border-[#232B36] bg-[#0B0E11] p-3 cursor-pointer hover:border-[#374151]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleChecklistItem(item.id)}
                        className="mt-0.5 h-4 w-4 rounded border-[#374151] accent-[#22D399]"
                      />
                      <span
                        className={`text-sm ${
                          checked ? 'text-[#6B7280] line-through' : 'text-[#F3F4F6]'
                        }`}
                      >
                        {item.text}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Official Reference Link & Next Lesson Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#232B36] pt-4">
              {activeLesson.officialReference ? (
                <a
                  href={activeLesson.officialReference.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:underline"
                >
                  <Info className="h-3.5 w-3.5" />
                  Official Reference: {activeLesson.officialReference.label}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-xs text-[#6B7280]">
                  Progress is tracked by real learning &amp; skills — not vanity metrics.
                </span>
              )}

              <button
                type="button"
                onClick={handleAdvanceLesson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#232B36] bg-[#171C23] px-3.5 py-2 text-xs font-semibold text-[#F3F4F6] hover:border-[#22D399] hover:text-[#22D399] cursor-pointer"
              >
                Next lesson
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          {/* Level 5: Policy Green Flags vs Red Flags */}
          {activeLevel.greenFlags && activeLevel.redFlags && (
            <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#22D399]" />
                <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Policy Safety Guide: Green Flags vs. Red Flags
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-[#22D399]/30 bg-[#0B0E11] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#22D399]">
                    Green Flags (Safe &amp; Monetizable)
                  </p>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#D1D5DB]">
                    {activeLevel.greenFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22D399]" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[#F87171]/30 bg-[#0B0E11] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#F87171]">
                    Red Flags (Policy Violations &amp; Risk)
                  </p>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#D1D5DB]">
                    {activeLevel.redFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F87171]" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {activeLevel.policyLinks && activeLevel.policyLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-4 border-t border-[#232B36] pt-3 text-xs">
                  <span className="text-[#9CA3AF]">Official policy docs:</span>
                  {activeLevel.policyLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#38BDF8] hover:underline"
                    >
                      {link.label}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Level 6: Equipment-Matched Beginner Tools (Free / Freemium / Paid clearly labeled) */}
          {activeLevel.id === 'yt-l6' && (
            <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-[#38BDF8]" />
                  <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                    Beginner Tools Matched to Your Equipment
                  </h3>
                </div>
                <span className="text-xs text-[#9CA3AF]">
                  {state.onboarding.equipment.computer
                    ? 'Smartphone + Computer setup'
                    : 'Smartphone-first setup (no computer required)'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#232B36] text-[11px] uppercase tracking-[0.08em] text-[#6B7280]">
                      <th className="py-2 pr-4 font-medium">Tool</th>
                      <th className="py-2 pr-4 font-medium">Category</th>
                      <th className="py-2 pr-4 font-medium">Pricing</th>
                      <th className="py-2 font-medium">Best For</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#232B36] text-[#D1D5DB]">
                    {recommendedTools.map((tool) => (
                      <tr key={tool.name}>
                        <td className="py-2.5 pr-4 font-semibold text-[#F3F4F6]">{tool.name}</td>
                        <td className="py-2.5 pr-4 text-[#9CA3AF]">{tool.category}</td>
                        <td
                          className={`py-2.5 pr-4 font-medium ${
                            tool.pricing === 'Free'
                              ? 'text-[#22D399]'
                              : tool.pricing === 'Freemium'
                                ? 'text-[#38BDF8]'
                                : 'text-[#F59E0B]'
                          }`}
                        >
                          {tool.pricing}
                        </td>
                        <td className="py-2.5 text-[#9CA3AF]">{tool.bestFor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#232B36] pt-3 text-xs text-[#9CA3AF]">
                <span>
                  Start free with what you already own. You can also update your equipment anytime
                  in Settings.
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('experts')}
                  className="inline-flex items-center gap-1.5 font-medium text-[#38BDF8] hover:underline cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5" />
                  Optional: Hire an editor or designer
                </button>
              </div>
            </section>
          )}

          {/* Level Practical Assignment */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#22D399]" />
                <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Level {activeLevel.levelNumber} Practical Assignment:{' '}
                  {activeLevel.practicalAssignment.title}
                </h3>
              </div>
              {savedAssignmentText.trim().length >= 10 && (
                <span className="text-xs font-medium text-[#22D399]">Saved to your progress</span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#9CA3AF]">
              {activeLevel.practicalAssignment.prompt}
            </p>

            <textarea
              rows={4}
              value={draftAssignment}
              onChange={(e) => setDraftAssignment(e.target.value)}
              placeholder={activeLevel.practicalAssignment.placeholder}
              className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] p-3 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#6B7280]">
                Write at least 10 characters and save to mark this level’s assignment complete.
              </span>
              <button
                type="button"
                onClick={() =>
                  saveAssignmentResponse(activeLevel.practicalAssignment.id, draftAssignment)
                }
                disabled={draftAssignment.trim().length < 10}
                className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] transition-colors hover:bg-[#1EC18B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                Save assignment
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
