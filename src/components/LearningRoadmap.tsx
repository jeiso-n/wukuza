import { Award, Check, Lock, Play, Sparkles, Unlock } from 'lucide-react';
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
  selectedLevelId: string;
  freeExplore: boolean;
  onToggleFreeExplore: () => void;
  onSelectStage: (levelId: string, state: RoadmapNodeState) => void;
}

export function LearningRoadmap({
  stages,
  selectedLevelId,
  freeExplore,
  onToggleFreeExplore,
  onSelectStage,
}: LearningRoadmapProps) {
  return (
    <aside className="kz-card p-5 h-fit">
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b" style={{ borderColor: 'var(--line)' }}>
        <div>
          <span className="kz-section-label" style={{ color: 'var(--primary)' }}>
            Learning Roadmap
          </span>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
            Select any unlocked stage to learn &amp; play
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleFreeExplore}
          title="Unlock all stages for previewing"
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
          style={{
            borderColor: freeExplore ? 'var(--primary)' : 'var(--line)',
            background: freeExplore ? 'var(--primary-soft)' : 'var(--bg)',
            color: freeExplore ? 'var(--primary)' : 'var(--muted)',
          }}
        >
          {freeExplore ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
          <span>{freeExplore ? 'All open' : 'Guided'}</span>
        </button>
      </div>

      {/* Connected Figma-styled Vertical Roadmap Path */}
      <div className="relative mt-5 space-y-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[22px] top-6 bottom-6 w-[2px]"
          style={{ background: 'var(--line)' }}
        />

        {stages.map((item, idx) => {
          const { level, state, completedLessons, totalLessons, activityDone } = item;
          const isSelected = level.id === selectedLevelId;
          const isLocked = state === 'locked' && !freeExplore;

          const showMidMilestone = stages.length >= 6 && idx === 3;
          const showFinalMilestone = idx === stages.length - 1;

          return (
            <div key={level.id} className="space-y-3">
              <button
                type="button"
                onClick={() => onSelectStage(level.id, isLocked ? 'locked' : state)}
                aria-current={isSelected ? 'step' : undefined}
                className={`relative z-10 w-full flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all ${
                  isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                }`}
                style={{
                  borderColor: isSelected
                    ? 'var(--primary)'
                    : state === 'current'
                      ? 'var(--primary)'
                      : 'var(--line)',
                  background: isSelected ? 'var(--primary-soft)' : 'var(--surface)',
                  boxShadow: state === 'current' || isSelected ? 'var(--shadow-sm)' : 'none',
                }}
              >
                {/* Connected Node Circle */}
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-all"
                  style={{
                    background:
                      state === 'completed'
                        ? 'var(--primary)'
                        : state === 'current'
                          ? 'var(--surface)'
                          : 'var(--bg)',
                    borderColor:
                      state === 'completed' || state === 'current'
                        ? 'var(--primary)'
                        : !isLocked
                          ? 'var(--line-strong)'
                          : 'var(--line)',
                    color:
                      state === 'completed'
                        ? '#ffffff'
                        : state === 'current'
                          ? 'var(--primary)'
                          : 'var(--muted)',
                    boxShadow: state === 'current' ? '0 0 0 5px var(--primary-soft)' : 'none',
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

                {/* Stage Meta */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em]" style={{ color: 'var(--muted)' }}>
                      Stage {level.levelNumber}
                    </span>
                    {state === 'current' && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{ background: 'var(--lime)', color: 'var(--lime-ink)' }}
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        Next up
                      </span>
                    )}
                    {state === 'completed' && (
                      <span className="text-[10px] font-bold" style={{ color: 'var(--success)' }}>
                        Done
                      </span>
                    )}
                    {isLocked && (
                      <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
                        Locked
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 font-display text-sm font-semibold leading-snug truncate">
                    {level.title}
                  </p>

                  <p className="mt-0.5 text-[11px]" style={{ color: 'var(--muted)' }}>
                    {isLocked
                      ? `Complete Stage ${level.levelNumber - 1} to unlock`
                      : `${activityDone ? 'Challenge cleared' : 'Challenge ready'} · ${completedLessons}/${totalLessons} lessons`}
                  </p>
                </div>
              </button>

              {showMidMilestone && (
                <div
                  className="relative z-10 flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px]"
                  style={{
                    borderColor: 'var(--line)',
                    background: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-bold">Milestone 1:</span>
                  <span>Platform &amp; Visibility Foundation</span>
                </div>
              )}

              {showFinalMilestone && (
                <div
                  className="relative z-10 flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px]"
                  style={{
                    borderColor: 'var(--success)',
                    background: 'var(--success-soft)',
                    color: 'var(--success)',
                  }}
                >
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-bold">Final Milestone:</span>
                  <span>Opportunity &amp; Income Ready</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
