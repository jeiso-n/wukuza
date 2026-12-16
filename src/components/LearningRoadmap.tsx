import type { ReactNode } from 'react';
import { Award, Check, ChevronDown, ChevronUp, Lock, Play, Sparkles, Unlock } from 'lucide-react';
import type { LearningLevelModule } from '../types/kuzavane';

export type RoadmapNodeState = 'completed' | 'current' | 'available' | 'locked';

export interface RoadmapStageItem {
  level: LearningLevelModule;
  state: RoadmapNodeState;
  completedLessons: number;
  totalLessons: number;
  activityDone: boolean;
  assignmentDone: boolean;
}

interface LearningRoadmapProps {
  stages: RoadmapStageItem[];
  selectedLevelId: string | null;
  freeExplore: boolean;
  onToggleFreeExplore: () => void;
  onSelectStage: (levelId: string, state: RoadmapNodeState) => void;
  renderStageContent: (stage: RoadmapStageItem) => ReactNode;
}

export function LearningRoadmap({
  stages,
  selectedLevelId,
  freeExplore,
  onToggleFreeExplore,
  onSelectStage,
  renderStageContent,
}: LearningRoadmapProps) {
  return (
    <section aria-label="Learning roadmap" className="space-y-4">
      {/* Roadmap Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <span className="kz-section-label" style={{ color: 'var(--accent)' }}>
            Structured Learning Roadmap
          </span>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
            Select any unlocked stage to open its lessons, challenge, and reflection directly inside.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleFreeExplore}
          title="Unlock all stages for self-directed browsing"
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors"
          style={{
            borderColor: freeExplore ? 'var(--accent)' : 'var(--line-strong)',
            background: freeExplore ? 'var(--primary-soft)' : 'var(--surface)',
            color: freeExplore ? 'var(--accent)' : 'var(--muted)',
          }}
        >
          {freeExplore ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          <span>{freeExplore ? 'All stages open' : 'Guided progression'}</span>
        </button>
      </div>

      {/* Single Unified Vertical Learning Roadmap with Inline Stage Workspaces */}
      <div className="relative space-y-3.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[28px] top-8 bottom-8 w-[2px]"
          style={{ background: 'var(--line)' }}
        />

        {stages.map((item, idx) => {
          const { level, state, completedLessons, totalLessons, activityDone, assignmentDone } = item;
          const isSelected = level.id === selectedLevelId;
          const isLocked = state === 'locked' && !freeExplore;

          const stageProgressPct = Math.round(
            (((activityDone ? 1 : 0) + (assignmentDone ? 1 : 0) + completedLessons) /
              Math.max(1, totalLessons + 2)) *
              100
          );

          const showMidMilestone = stages.length >= 6 && idx === 3;
          const showFinalMilestone = idx === stages.length - 1;

          return (
            <div key={level.id} id={`roadmap-stage-${level.id}`} className="space-y-3.5 scroll-mt-24">
              <div
                className="relative z-10 rounded-2xl border transition-all overflow-hidden"
                style={{
                  borderColor: isSelected
                    ? 'var(--accent)'
                    : state === 'current'
                      ? 'var(--line-strong)'
                      : 'var(--line)',
                  background: isSelected ? 'var(--surface)' : 'var(--hero-dark)',
                  boxShadow: isSelected ? 'var(--shadow)' : 'none',
                }}
              >
                {/* Stage Header Trigger */}
                <button
                  type="button"
                  onClick={() => onSelectStage(level.id, isLocked ? 'locked' : state)}
                  aria-expanded={isSelected}
                  aria-current={isSelected ? 'step' : undefined}
                  className={`w-full flex items-center gap-4 p-4 sm:p-5 text-left transition-colors ${
                    isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-white/[0.02]'
                  }`}
                >
                  {/* Connected Stage Node Circle */}
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-all"
                    style={{
                      background:
                        state === 'completed'
                          ? 'var(--accent)'
                          : isSelected || state === 'current'
                            ? 'var(--surface-2)'
                            : 'var(--bg)',
                      borderColor:
                        state === 'completed' || isSelected || state === 'current'
                          ? 'var(--accent)'
                          : !isLocked
                            ? 'var(--line-strong)'
                            : 'var(--line)',
                      color:
                        state === 'completed'
                          ? 'var(--lime-ink)'
                          : isSelected || state === 'current'
                            ? 'var(--accent)'
                            : 'var(--muted)',
                      boxShadow: isSelected ? '0 0 0 5px var(--primary-soft)' : 'none',
                    }}
                  >
                    {state === 'completed' ? (
                      <Check className="h-4 w-4 stroke-[2.5]" />
                    ) : state === 'current' ? (
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    ) : isLocked ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <span>{level.levelNumber}</span>
                    )}
                  </div>

                  {/* Stage Metadata & Progress */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-mono text-[10px] font-bold uppercase tracking-[0.12em]"
                        style={{ color: isSelected ? 'var(--accent)' : 'var(--muted)' }}
                      >
                        Stage {level.levelNumber} of {stages.length}
                      </span>

                      {state === 'current' && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{ background: 'var(--lime)', color: 'var(--lime-ink)' }}
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          Current stage
                        </span>
                      )}
                      {state === 'completed' && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
                        >
                          Completed
                        </span>
                      )}
                      {isLocked && (
                        <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
                          Locked
                        </span>
                      )}
                    </div>

                    <h2 className="mt-1 font-display text-base sm:text-lg font-semibold leading-snug">
                      {level.title}
                    </h2>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: 'var(--muted)' }}>
                      {isLocked ? (
                        <span>Complete Stage {level.levelNumber - 1} to unlock</span>
                      ) : (
                        <>
                          <span>{activityDone ? 'Challenge completed' : 'Challenge ready'}</span>
                          <span>·</span>
                          <span>{assignmentDone ? 'Reflection saved' : 'Reflection open'}</span>
                          <span>·</span>
                          <span>
                            {completedLessons}/{totalLessons} lessons
                          </span>
                        </>
                      )}
                    </div>

                    {!isLocked && (
                      <div
                        className="mt-2.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full"
                        style={{ background: 'var(--surface-2)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.max(4, stageProgressPct)}%`,
                            background: state === 'completed' ? 'var(--success)' : 'var(--accent)',
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Expand/Collapse Indicator */}
                  {!isLocked && (
                    <span
                      className="inline-grid h-8 w-8 shrink-0 place-items-center rounded-full border"
                      style={{
                        borderColor: isSelected ? 'var(--accent)' : 'var(--line)',
                        color: isSelected ? 'var(--accent)' : 'var(--muted)',
                        background: isSelected ? 'var(--primary-soft)' : 'transparent',
                      }}
                    >
                      {isSelected ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  )}
                </button>

                {/* Inline Stage Learning Environment (Rendered INSIDE the selected stage) */}
                {isSelected && !isLocked && (
                  <div
                    className="border-t p-4 sm:p-6 space-y-5"
                    style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                  >
                    {renderStageContent(item)}
                  </div>
                )}
              </div>

              {showMidMilestone && (
                <div
                  className="relative z-10 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs"
                  style={{
                    borderColor: 'var(--line-strong)',
                    background: 'var(--primary-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  <Award className="h-4 w-4 shrink-0" />
                  <span className="font-bold">Milestone 1:</span>
                  <span style={{ color: 'var(--ink)' }}>Platform &amp; Visibility Foundation</span>
                </div>
              )}

              {showFinalMilestone && (
                <div
                  className="relative z-10 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs"
                  style={{
                    borderColor: 'var(--success)',
                    background: 'var(--success-soft)',
                    color: 'var(--success)',
                  }}
                >
                  <Award className="h-4 w-4 shrink-0" />
                  <span className="font-bold">Final Milestone:</span>
                  <span>Opportunity &amp; Income Ready</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
