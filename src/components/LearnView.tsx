import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  Globe,
  Info,
  Save,
  ShieldCheck,
  Trophy,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { PLATFORM_CURRICULA, PLATFORM_GUIDES } from '../data/curriculumData';
import { getFieldById } from '../data/fieldsData';
import { getInteractiveActivityForLevel } from '../data/interactiveActivitiesData';
import { ALL_PLATFORMS, getCountryByCode, getCountryPlatformMonetization } from '../data/monetizationData';
import { recommendBeginnerTools } from '../lib/carbonEngine';
import type { ContentProductionPreference, NavSection } from '../types/carbon';
import { InteractiveActivityCard } from './InteractiveActivityCard';
import {
  LearningRoadmap,
  type RoadmapNodeState,
  type RoadmapStageItem,
} from './LearningRoadmap';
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
    markActivityComplete,
    saveAssignmentResponse,
  } = useCarbon();

  const levels = PLATFORM_CURRICULA[state.activePlatform] ?? PLATFORM_CURRICULA.YouTube;
  const guide = PLATFORM_GUIDES[state.activePlatform];
  const country = getCountryByCode(state.onboarding.countryCode);
  const field = getFieldById(state.onboarding.selectedField);
  const monetization = getCountryPlatformMonetization(
    state.onboarding.countryCode,
    state.activePlatform
  );

  const workspaceRef = useRef<HTMLDivElement | null>(null);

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
  const [showDeeperGuide, setShowDeeperGuide] = useState<boolean>(false);
  const [showPlatformGuide, setShowPlatformGuide] = useState<boolean>(false);
  const [freeExplore, setFreeExplore] = useState<boolean>(false);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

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
    setLockedNotice(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.activePlatform, initialLevelId, initialLessonId]);

  // Compute roadmap node states (completed, current, available, locked)
  const roadmapStages: RoadmapStageItem[] = useMemo(() => {
    let foundCurrent = false;
    return levels.map((level, idx) => {
      const completedLessons = level.lessons.filter((ls) =>
        state.completedLessonIds.includes(ls.id)
      ).length;
      const activityDone = state.completedActivityIds.includes(`act-${level.id}`);
      const assignmentDone =
        (state.assignmentResponses[level.practicalAssignment.id] ?? '').trim().length >= 10;

      const isCompleted =
        completedLessons === level.lessons.length || (activityDone && assignmentDone);

      let nodeState: RoadmapNodeState = 'locked';
      if (isCompleted) {
        nodeState = 'completed';
      } else if (!foundCurrent) {
        nodeState = 'current';
        foundCurrent = true;
      } else {
        // Unlock the immediate next stage after current so learners can peek ahead
        const prevLevel = levels[idx - 1];
        const prevActivityDone = prevLevel
          ? state.completedActivityIds.includes(`act-${prevLevel.id}`)
          : false;
        const prevLessonsDone = prevLevel
          ? prevLevel.lessons.every((ls) => state.completedLessonIds.includes(ls.id))
          : false;
        nodeState = prevActivityDone || prevLessonsDone ? 'available' : 'locked';
      }

      return {
        level,
        state: nodeState,
        completedLessons,
        totalLessons: level.lessons.length,
        activityDone,
        assignmentDone,
      };
    });
  }, [levels, state.completedLessonIds, state.completedActivityIds, state.assignmentResponses]);

  const activeLevel = useMemo(
    () => levels.find((l) => l.id === selectedLevelId) ?? levels[0],
    [levels, selectedLevelId]
  );

  const activeActivity = useMemo(
    () =>
      getInteractiveActivityForLevel(
        activeLevel.id,
        activeLevel.levelNumber,
        state.onboarding,
        state.activePlatform
      ),
    [activeLevel.id, activeLevel.levelNumber, state.onboarding, state.activePlatform]
  );

  const visibleLessons = useMemo(() => {
    if (activeLevel.id !== 'yt-lvl-6' || productionFilter === 'all') {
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

  const totalXp = useMemo(() => {
    const activityXp = state.completedActivityIds.length * 30;
    const lessonXp = state.completedLessonIds.length * 15;
    const assignmentXp = Object.values(state.assignmentResponses).filter(
      (v) => v.trim().length >= 10
    ).length * 25;
    return activityXp + lessonXp + assignmentXp;
  }, [state.completedActivityIds, state.completedLessonIds, state.assignmentResponses]);

  const currentRecommendedStage =
    roadmapStages.find((s) => s.state === 'current') ?? roadmapStages[roadmapStages.length - 1];

  const handleSelectStage = (levelId: string, nodeState: RoadmapNodeState) => {
    if (nodeState === 'locked' && !freeExplore) {
      const target = levels.find((l) => l.id === levelId);
      setLockedNotice(
        `Complete Stage ${(target?.levelNumber ?? 2) - 1}'s challenge first—or switch the roadmap toggle to "All open" to preview.`
      );
      return;
    }
    setLockedNotice(null);
    setSelectedLevelId(levelId);
    const lvl = levels.find((l) => l.id === levelId);
    if (lvl) {
      const next =
        lvl.lessons.find((ls) => !state.completedLessonIds.includes(ls.id)) ?? lvl.lessons[0];
      setSelectedLessonId(next.id);
    }
    if (window.innerWidth < 1024) {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAdvanceStage = () => {
    const levelIdx = levels.findIndex((l) => l.id === activeLevel.id);
    if (levelIdx >= 0 && levelIdx < levels.length - 1) {
      const nextLvl = levels[levelIdx + 1];
      setSelectedLevelId(nextLvl.id);
      setSelectedLessonId(nextLvl.lessons[0].id);
      setLockedNotice(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleActivityComplete = (activityId: string) => {
    markActivityComplete(activityId);
    // Automatically credit the stage's primary lesson if not yet completed so progress updates smoothly
    if (!state.completedLessonIds.includes(activeLesson.id)) {
      toggleLessonComplete(activeLesson.id);
    }
  };

  const isLessonDone = state.completedLessonIds.includes(activeLesson.id);
  const isActivityDone = state.completedActivityIds.includes(activeActivity.id);
  const savedAssignmentText = state.assignmentResponses[activeLevel.practicalAssignment.id] ?? '';

  return (
    <div className="space-y-6">
      {/* Compact Gamified Progress Header */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#22D399]">
              Interactive Path · {country.name} · {field.shortLabel}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F3F4F6]">
              {state.activePlatform} Growth Roadmap
            </h1>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Short challenges personalized for{' '}
              <span className="text-[#F3F4F6]">
                {state.onboarding.selectedSubfield || field.label}
              </span>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3.5 py-2 flex items-center gap-2.5">
              <Trophy className="h-4 w-4 text-[#22D399]" />
              <div>
                <div className="font-mono text-sm font-bold tabular-nums text-[#F3F4F6]">
                  {totalXp} XP
                </div>
                <div className="text-[11px] text-[#94A3B8]">
                  {learningProgress.completionPct}% complete
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                handleSelectStage(currentRecommendedStage.level.id, currentRecommendedStage.state)
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#22D399] px-4 py-2.5 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] transition-colors cursor-pointer"
            >
              <span>Play Stage {currentRecommendedStage.level.levelNumber}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Platform Switcher */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#232B36] pt-4">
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
                {platform === 'YouTube' && <span className="text-[10px] opacity-75">· 8 Stages</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Country Monetization Strip */}
      <section className="flex flex-col gap-2.5 rounded-xl border border-[#232B36] bg-[#12161C] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-xs text-[#9CA3AF]">
          <Globe className="h-4 w-4 shrink-0 text-[#38BDF8]" />
          <span>
            <strong className="text-[#F3F4F6]">
              {country.name} · {state.activePlatform}:
            </strong>{' '}
            <span
              className={
                monetization.directAvailability === 'Officially available'
                  ? 'text-[#22D399] font-semibold'
                  : 'text-[#F59E0B] font-semibold'
              }
            >
              {monetization.directAvailability}
            </span>{' '}
            (indirect income works everywhere).
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {state.activePlatform !== 'YouTube' && (
            <button
              type="button"
              onClick={() => setShowPlatformGuide((v) => !v)}
              className="text-xs font-medium text-[#CBD5E1] hover:text-[#F3F4F6] cursor-pointer"
            >
              {showPlatformGuide ? 'Hide platform guide' : 'Platform cheat sheet'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('platforms')}
            className="text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
          >
            Full rules →
          </button>
        </div>
      </section>

      {/* Optional Collapsible Non-YouTube Cheat Sheet (keeps main screen uncluttered) */}
      {state.activePlatform !== 'YouTube' && showPlatformGuide && (
        <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
              {guide.platform} Quick Reference
            </h2>
            <a
              href={guide.policyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[#38BDF8] hover:underline"
            >
              Official guidelines
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
            <div>
              <p className="font-semibold text-[#22D399]">Best for</p>
              <p className="mt-1 text-[#CBD5E1] leading-relaxed">{guide.usefulFor}</p>
            </div>
            <div>
              <p className="font-semibold text-[#38BDF8]">What works</p>
              <ul className="mt-1 space-y-1 text-[#CBD5E1]">
                {guide.whatContentWorks.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-[#F59E0B]">Avoid</p>
              <ul className="mt-1 space-y-1 text-[#CBD5E1]">
                {guide.commonMistakes.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {lockedNotice && (
        <div className="rounded-lg border border-[#F59E0B]/40 bg-[#261B0D]/70 px-4 py-2.5 text-xs text-[#FDE68A] flex items-center justify-between gap-3">
          <span>{lockedNotice}</span>
          <button
            type="button"
            onClick={() => {
              setFreeExplore(true);
              setLockedNotice(null);
            }}
            className="shrink-0 font-semibold text-[#22D399] hover:underline cursor-pointer"
          >
            Unlock all stages
          </button>
        </div>
      )}

      {/* Main Split: Winding Roadmap (Left) + Interactive Stage Workspace (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <LearningRoadmap
            stages={roadmapStages}
            selectedLevelId={activeLevel.id}
            freeExplore={freeExplore}
            onToggleFreeExplore={() => {
              setFreeExplore((v) => !v);
              setLockedNotice(null);
            }}
            onSelectStage={handleSelectStage}
          />
        </div>

        {/* Right Interactive Stage Workspace */}
        <div ref={workspaceRef} className="space-y-5 lg:col-span-8">
          {/* Concise Stage Header */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-[#22D399]">
                  STAGE {activeLevel.levelNumber} OF {levels.length}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#F3F4F6]">
                  {activeLevel.title}
                </h2>
                <p className="mt-1 text-sm text-[#9CA3AF]">{activeLevel.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => toggleLessonComplete(activeLesson.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  isLessonDone
                    ? 'border border-[#22D399]/50 bg-[#22D399]/10 text-[#22D399]'
                    : 'border border-[#232B36] bg-[#171C23] text-[#F3F4F6] hover:border-[#22D399]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isLessonDone ? 'Stage lesson done' : 'Mark lesson done'}
              </button>
            </div>
          </section>

          {/* 1. Primary Interactive Challenge Card */}
          <InteractiveActivityCard
            activity={activeActivity}
            isCompleted={isActivityDone}
            onComplete={handleActivityComplete}
            onContinueNext={
              activeLevel.levelNumber < levels.length ? handleAdvanceStage : undefined
            }
          />

          {/* 2. Practical Mini-Task (Personalized Assignment) */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#22D399]" />
                <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Apply It: {activeLevel.practicalAssignment.title}
                </h3>
              </div>
              {savedAssignmentText.trim().length >= 10 && (
                <span className="text-xs font-medium text-[#22D399]">Saved · +25 XP</span>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#9CA3AF]">
              {activeLevel.practicalAssignment.prompt}
            </p>

            <textarea
              rows={3}
              value={draftAssignment}
              onChange={(e) => setDraftAssignment(e.target.value)}
              placeholder={activeLevel.practicalAssignment.placeholder}
              className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] p-3 text-sm text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-[#6B7280]">
                Write at least 10 characters and save to lock in your progress.
              </span>
              <button
                type="button"
                onClick={() =>
                  saveAssignmentResponse(activeLevel.practicalAssignment.id, draftAssignment)
                }
                disabled={draftAssignment.trim().length < 10}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] transition-colors hover:bg-[#1EC18B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                Save task
              </button>
            </div>
          </section>

          {/* 3. Expandable Deeper Lesson Guide & Action Checklist */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDeeperGuide((v) => !v)}
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[#171D25]/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-[#38BDF8]" />
                <div>
                  <p className="text-sm font-semibold text-[#F3F4F6]">
                    Lesson notes &amp; action checklist
                  </p>
                  <p className="text-xs text-[#94A3B8]">
                    {visibleLessons.length} concise lesson{visibleLessons.length > 1 ? 's' : ''} ·
                    Optional deeper reading
                  </p>
                </div>
              </div>
              {showDeeperGuide ? (
                <ChevronUp className="h-4 w-4 text-[#94A3B8]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#94A3B8]" />
              )}
            </button>

            {showDeeperGuide && (
              <div className="border-t border-[#232B36] p-5 space-y-5">
                {activeLevel.id === 'yt-lvl-6' && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                      <Video className="h-4 w-4 text-[#38BDF8]" />
                      <span>Production Track:</span>
                    </div>
                    <div className="inline-flex rounded-lg border border-[#232B36] bg-[#0B0E11] p-1">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'face', label: 'On-Camera' },
                          { id: 'faceless', label: 'Faceless' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setProductionFilter(tab.id)}
                          className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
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

                {visibleLessons.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {visibleLessons.map((lesson, idx) => {
                      const done = state.completedLessonIds.includes(lesson.id);
                      const selected = lesson.id === activeLesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                            selected
                              ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#F3F4F6]'
                              : 'border-[#232B36] bg-[#0B0E11] text-[#9CA3AF] hover:text-[#F3F4F6]'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#22D399]" />
                          ) : (
                            <span className="font-mono text-[11px]">{idx + 1}.</span>
                          )}
                          <span>{lesson.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-3">
                  <p className="text-sm leading-relaxed text-[#D1D5DB]">{activeLesson.summary}</p>
                  <ul className="space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
                    {activeLesson.keyPoints.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22D399]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 border-t border-[#232B36] pt-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9CA3AF]">
                    Action Checklist
                  </p>
                  {activeLesson.checklist.map((item) => {
                    const checked = state.completedChecklistIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className="flex items-start gap-2.5 rounded-lg border border-[#232B36] bg-[#0B0E11] p-2.5 cursor-pointer hover:border-[#374151]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChecklistItem(item.id)}
                          className="mt-0.5 h-4 w-4 rounded accent-[#22D399]"
                        />
                        <span
                          className={`text-xs ${
                            checked ? 'text-[#6B7280] line-through' : 'text-[#F3F4F6]'
                          }`}
                        >
                          {item.text}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {activeLesson.officialReference && (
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
                )}
              </div>
            )}
          </section>

          {/* Stage 5: Green Flags vs Red Flags */}
          {activeLevel.greenFlags && activeLevel.redFlags && (
            <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#22D399]" />
                <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Green Flags vs. Red Flags
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-[#22D399]/30 bg-[#0B0E11] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#22D399]">
                    Green Flags (Safe)
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#D1D5DB]">
                    {activeLevel.greenFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22D399]" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-[#F87171]/30 bg-[#0B0E11] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#F87171]">
                    Red Flags (Avoid)
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#D1D5DB]">
                    {activeLevel.redFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F87171]" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* Stage 6: Equipment-Matched Beginner Tools */}
          {activeLevel.id === 'yt-lvl-6' && (
            <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-[#38BDF8]" />
                  <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                    Starter Tools Matched to Your Gear
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('experts')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5" />
                  Or collaborate with an editor
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {recommendedTools.slice(0, 6).map((tool) => (
                  <div
                    key={tool.name}
                    className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#F3F4F6]">{tool.name}</span>
                      <span className="font-mono text-[#22D399]">{tool.pricing}</span>
                    </div>
                    <p className="mt-1 text-[#9CA3AF]">{tool.bestFor}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
