import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FileCheck2,
  Globe,
  Info,
  Save,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { PLATFORM_CURRICULA, PLATFORM_GUIDES } from '../data/curriculumData';
import { getFieldById } from '../data/fieldsData';
import { getInteractiveActivityForLevel } from '../data/interactiveActivitiesData';
import {
  ALL_PLATFORMS,
  getCountryByCode,
  getCountryPlatformMonetization,
} from '../data/monetizationData';
import { recommendBeginnerTools } from '../lib/kuzavaneEngine';
import type { ContentProductionPreference, DiscoverSubTab, NavSection } from '../types/kuzavane';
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
  onNavigate: (section: NavSection, entityId?: string, discoverTab?: DiscoverSubTab) => void;
  onAskAiAboutLesson: (lessonCtx: {
    stageTitle: string;
    lessonTitle: string;
    lessonSummary: string;
  }) => void;
}

export function LearnView({
  initialLevelId,
  initialLessonId,
  onNavigate,
  onAskAiAboutLesson,
}: LearnViewProps) {
  const {
    state,
    learningProgress,
    totalXp,
    setActivePlatform,
    toggleLessonComplete,
    toggleChecklistItem,
    markActivityComplete,
    saveAssignmentResponse,
  } = useKuzavane();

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

  const currentRecommendedStage =
    roadmapStages.find((s) => s.state === 'current') ?? roadmapStages[roadmapStages.length - 1];

  const handleSelectStage = (levelId: string, nodeState: RoadmapNodeState) => {
    if (nodeState === 'locked' && !freeExplore) {
      const target = levels.find((l) => l.id === levelId);
      setLockedNotice(
        `Complete Stage ${(target?.levelNumber ?? 2) - 1}'s challenge first—or toggle "All open" to preview.`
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
    if (!state.completedLessonIds.includes(activeLesson.id)) {
      toggleLessonComplete(activeLesson.id);
    }
  };

  const isLessonDone = state.completedLessonIds.includes(activeLesson.id);
  const isActivityDone = state.completedActivityIds.includes(activeActivity.id);
  const savedAssignmentText = state.assignmentResponses[activeLevel.practicalAssignment.id] ?? '';
  const completedStagesCount = roadmapStages.filter((s) => s.state === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Figma Editorial Page Intro */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="kz-section-label">
            LEARNING ROADMAP · {country.name} · {field.shortLabel}
          </span>
          <h1
            className="mt-2 font-display font-medium tracking-[-0.045em]"
            style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1.08 }}
          >
            Your path to{' '}
            <em className="not-italic" style={{ color: 'var(--primary)' }}>
              {state.activePlatform}
            </em>
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
            Interactive challenges personalized for{' '}
            <strong style={{ color: 'var(--ink)' }}>
              {state.onboarding.selectedSubfield || field.label}
            </strong>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            handleSelectStage(currentRecommendedStage.level.id, currentRecommendedStage.state)
          }
          className="kz-btn kz-btn-sm self-start sm:self-auto"
        >
          <span>Play Stage {currentRecommendedStage.level.levelNumber}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* FIGMA DARK ROADMAP SUMMARY BAR */}
      <section className="kz-dark-card p-5 sm:p-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div
            className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-4 font-display text-lg font-bold text-white"
            style={{
              borderColor: 'var(--lime)',
              borderRightColor: 'rgba(255,255,255,0.2)',
            }}
          >
            {learningProgress.completionPct}%
          </div>
          <div>
            <strong className="block text-sm font-semibold text-white">
              {learningProgress.completedLessons} of {learningProgress.totalLessons} lessons complete
            </strong>
            <small className="mt-1 block text-xs text-white/60">
              Keep going — {completedStagesCount} of {levels.length} stages cleared.
            </small>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5" style={{ color: 'var(--lime)' }} />
            <div>
              <strong className="block font-mono text-sm text-white">{totalXp} XP</strong>
              <small className="block text-[11px] text-white/55">Earned momentum</small>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="h-5 w-5" style={{ color: 'var(--lime)' }} />
            <div>
              <strong className="block text-sm text-white">
                {levels.length} {levels.length === 1 ? 'stage' : 'stages'}
              </strong>
              <small className="block text-[11px] text-white/55">Phone-first pace</small>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Switcher Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {ALL_PLATFORMS.map((platform) => {
          const isActive = platform === state.activePlatform;
          return (
            <button
              key={platform}
              type="button"
              onClick={() => setActivePlatform(platform)}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer"
              style={{
                borderColor: isActive ? 'var(--ink)' : 'var(--line)',
                background: isActive ? 'var(--ink)' : 'var(--surface)',
                color: isActive ? 'var(--bg)' : 'var(--muted)',
              }}
            >
              <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
              <span>{platform}</span>
              {platform === 'YouTube' && <span className="text-[10px] opacity-75">· 8 Stages</span>}
            </button>
          );
        })}
      </div>

      {/* Compact Country Monetization Strip */}
      <section className="kz-card px-4 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs">
        <div className="flex items-center gap-2.5">
          <Globe className="h-4 w-4 shrink-0" style={{ color: 'var(--primary)' }} />
          <span>
            <strong>
              {country.name} · {state.activePlatform}:
            </strong>{' '}
            <strong style={{ color: 'var(--primary)' }}>{monetization.directAvailability}</strong>{' '}
            <span style={{ color: 'var(--muted)' }}>(indirect income works everywhere).</span>
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {state.activePlatform !== 'YouTube' && (
            <button
              type="button"
              onClick={() => setShowPlatformGuide((v) => !v)}
              className="font-semibold cursor-pointer"
              style={{ color: 'var(--ink)' }}
            >
              {showPlatformGuide ? 'Hide cheat sheet' : 'Platform cheat sheet'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('discover', undefined, 'platforms')}
            className="font-bold hover:underline cursor-pointer"
            style={{ color: 'var(--primary)' }}
          >
            Full rules →
          </button>
        </div>
      </section>

      {state.activePlatform !== 'YouTube' && showPlatformGuide && (
        <section className="kz-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold">
              {guide.platform} Quick Reference
            </h2>
            <a
              href={guide.policyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              style={{ color: 'var(--primary)' }}
            >
              <span>Official guidelines</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
            <div>
              <p className="font-bold" style={{ color: 'var(--primary)' }}>Best for</p>
              <p className="mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>{guide.usefulFor}</p>
            </div>
            <div>
              <p className="font-bold" style={{ color: 'var(--success)' }}>What works</p>
              <ul className="mt-1 space-y-1" style={{ color: 'var(--muted)' }}>
                {guide.whatContentWorks.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-bold" style={{ color: 'var(--warning)' }}>Avoid</p>
              <ul className="mt-1 space-y-1" style={{ color: 'var(--muted)' }}>
                {guide.commonMistakes.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {lockedNotice && (
        <div
          className="rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3"
          style={{
            borderColor: 'var(--warning)',
            background: 'var(--warning-soft)',
            color: 'var(--warning)',
          }}
        >
          <span className="font-medium">{lockedNotice}</span>
          <button
            type="button"
            onClick={() => {
              setFreeExplore(true);
              setLockedNotice(null);
            }}
            className="shrink-0 font-bold underline cursor-pointer"
          >
            Unlock all stages
          </button>
        </div>
      )}

      {/* Main Split: Connected Roadmap (Left) + Interactive Stage Workspace (Right) */}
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

        <div ref={workspaceRef} className="space-y-5 lg:col-span-8">
          {/* Active Stage Header + Contextual AI Help Button */}
          <section className="kz-card p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <span className="kz-section-label" style={{ color: 'var(--primary)' }}>
                  STAGE {activeLevel.levelNumber} OF {levels.length}
                </span>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold">
                  {activeLevel.title}
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
                  {activeLevel.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onAskAiAboutLesson({
                      stageTitle: `Stage ${activeLevel.levelNumber}: ${activeLevel.title}`,
                      lessonTitle: activeLesson.title,
                      lessonSummary: activeLesson.summary,
                    })
                  }
                  className="kz-btn kz-btn-ghost kz-btn-sm"
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--primary)' }} />
                  <span>Ask AI Tutor</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLessonComplete(activeLesson.id)}
                  className="kz-btn kz-btn-sm"
                  style={
                    isLessonDone
                      ? {
                          background: 'var(--success-soft)',
                          borderColor: 'var(--success)',
                          color: 'var(--success)',
                        }
                      : undefined
                  }
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{isLessonDone ? 'Done' : 'Mark complete'}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 1. Personalized Interactive Challenge */}
          <InteractiveActivityCard
            activity={activeActivity}
            isCompleted={isActivityDone}
            onComplete={handleActivityComplete}
            onContinueNext={
              activeLevel.levelNumber < levels.length ? handleAdvanceStage : undefined
            }
          />

          {/* 2. Figma Lavender Quick Reflection / Practical Assignment */}
          <section
            className="rounded-2xl border p-5 sm:p-6 space-y-3.5"
            style={{
              background: 'var(--primary-soft)',
              borderColor: 'var(--line)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em]" style={{ color: 'var(--primary)' }}>
                <FileCheck2 className="h-4 w-4" />
                <span>Practical Reflection · +25 XP</span>
              </div>
              {savedAssignmentText.trim().length >= 10 && (
                <span className="text-xs font-bold" style={{ color: 'var(--success)' }}>
                  Saved to progress
                </span>
              )}
            </div>

            <div>
              <h3 className="font-display text-base sm:text-lg font-semibold">
                {activeLevel.practicalAssignment.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                {activeLevel.practicalAssignment.prompt}
              </p>
            </div>

            <textarea
              rows={3}
              value={draftAssignment}
              onChange={(e) => setDraftAssignment(e.target.value)}
              placeholder={activeLevel.practicalAssignment.placeholder}
              className="w-full rounded-xl border p-3.5 text-sm resize-none"
              style={{
                background: 'var(--surface)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                {draftAssignment.trim().length} characters (min 10 to save)
              </span>
              <button
                type="button"
                onClick={() =>
                  saveAssignmentResponse(activeLevel.practicalAssignment.id, draftAssignment)
                }
                disabled={draftAssignment.trim().length < 10}
                className="kz-btn kz-btn-sm"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save reflection</span>
              </button>
            </div>
          </section>

          {/* 3. Expandable Deeper Lesson Notes & Checklist */}
          <section className="kz-card overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDeeperGuide((v) => !v)}
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                <div>
                  <p className="text-sm font-semibold">Lesson notes &amp; action checklist</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {visibleLessons.length} concise lesson{visibleLessons.length > 1 ? 's' : ''} ·
                    Optional deeper reading
                  </p>
                </div>
              </div>
              {showDeeperGuide ? (
                <ChevronUp className="h-4 w-4" style={{ color: 'var(--muted)' }} />
              ) : (
                <ChevronDown className="h-4 w-4" style={{ color: 'var(--muted)' }} />
              )}
            </button>

            {showDeeperGuide && (
              <div className="border-t p-5 space-y-5" style={{ borderColor: 'var(--line)' }}>
                {activeLevel.id === 'yt-lvl-6' && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
                      <Video className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                      <span>Production Track:</span>
                    </div>
                    <div
                      className="inline-flex rounded-full border p-1"
                      style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                    >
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
                          className="rounded-full px-3 py-1 text-xs font-semibold cursor-pointer"
                          style={{
                            background: productionFilter === tab.id ? 'var(--primary)' : 'transparent',
                            color: productionFilter === tab.id ? '#fff' : 'var(--muted)',
                          }}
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
                          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer"
                          style={{
                            borderColor: selected ? 'var(--primary)' : 'var(--line)',
                            background: selected ? 'var(--primary-soft)' : 'var(--bg)',
                            color: selected ? 'var(--primary)' : 'var(--muted)',
                          }}
                        >
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--success)' }} />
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
                  <p className="text-sm leading-relaxed">{activeLesson.summary}</p>
                  <ul className="space-y-2 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                    {activeLesson.keyPoints.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: 'var(--primary)' }}
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                  <p className="kz-section-label">Action Checklist</p>
                  {activeLesson.checklist.map((item) => {
                    const checked = state.completedChecklistIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className="flex items-start gap-2.5 rounded-xl border p-3 cursor-pointer"
                        style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChecklistItem(item.id)}
                          className="mt-0.5 h-4 w-4 rounded accent-[#5664cb]"
                        />
                        <span
                          className={`text-xs ${checked ? 'line-through opacity-55' : ''}`}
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
                    className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                    style={{ color: 'var(--primary)' }}
                  >
                    <Info className="h-3.5 w-3.5" />
                    <span>Official Reference: {activeLesson.officialReference.label}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </section>

          {/* Stage 5: Green Flags vs Red Flags */}
          {activeLevel.greenFlags && activeLevel.redFlags && (
            <section className="kz-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" style={{ color: 'var(--success)' }} />
                <h3 className="font-display text-base font-semibold">Green Flags vs. Red Flags</h3>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--success)', background: 'var(--success-soft)' }}
                >
                  <p className="kz-section-label" style={{ color: 'var(--success)' }}>
                    Green Flags (Safe)
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs">
                    {activeLevel.greenFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--success)' }} />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--danger)', background: 'var(--danger-soft)' }}
                >
                  <p className="kz-section-label" style={{ color: 'var(--danger)' }}>
                    Red Flags (Avoid)
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs">
                    {activeLevel.redFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--danger)' }} />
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
            <section className="kz-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                  <h3 className="font-display text-base font-semibold">
                    Starter Tools Matched to Your Gear
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('connections')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline cursor-pointer"
                  style={{ color: 'var(--primary)' }}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Or collaborate with an editor</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {recommendedTools.slice(0, 6).map((tool) => (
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
                    <p className="mt-1" style={{ color: 'var(--muted)' }}>
                      {tool.bestFor}
                    </p>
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
