import { Award, Check, Lock, Play, Sparkles, Unlock } from 'lucide-react';
import type { LearningLevelModule } from '../types/carbon';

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

// Gentle horizontal offset pattern to create an organic winding S-curve progression path
const OFFSET_CLASSES = [
  'translate-x-0',
  'sm:translate-x-7',
  'sm:translate-x-10',
  'sm:translate-x-4',
  'sm:-translate-x-4',
  'sm:-translate-x-9',
  'sm:-translate-x-4',
  'translate-x-0',
];

export function LearningRoadmap({
  stages,
  selectedLevelId,
  freeExplore,
  onToggleFreeExplore,
  onSelectStage,
}: LearningRoadmapProps) {
  return (
    <aside className="rounded-xl border border-[#232B36] bg-[#12161C] p-4 sm:p-5 h-fit">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#232B36]">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#22D399]">
            Learning Roadmap
          </p>
          <p className="text-xs text-[#94A3B8] mt-0.5">Tap any unlocked node to play</p>
        </div>

        <button
          type="button"
          onClick={onToggleFreeExplore}
          title="Unlock all stages for previewing"
          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
            freeExplore
              ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#38BDF8]'
              : 'border-[#232B36] bg-[#0B0E11] text-[#94A3B8] hover:text-[#F1F5F9]'
          }`}
        >
          {freeExplore ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
          <span>{freeExplore ? 'All open' : 'Guided'}</span>
        </button>
      </div>

      {/* Connected winding vertical path */}
      <div className="relative mt-5 space-y-3">
        {/* Subtle vertical backbone connector */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-7 top-6 bottom-6 w-0.5 bg-gradient-to-b from-[#22D399]/70 via-[#38BDF8]/40 to-[#232B36]"
        />

        {stages.map((item, idx) => {
          const { level, state, completedLessons, totalLessons, activityDone } = item;
          const isSelected = level.id === selectedLevelId;
          const isLocked = state === 'locked' && !freeExplore;
          const offsetClass = OFFSET_CLASSES[idx % OFFSET_CLASSES.length];

          const nodeCircleClass =
            state === 'completed'
              ? 'bg-[#22D399] text-[#0B0E11] border-[#22D399] shadow-[0_0_16px_rgba(34,211,153,0.35)]'
              : state === 'current'
                ? 'bg-[#10241E] text-[#22D399] border-[#22D399] ring-4 ring-[#22D399]/20'
                : !isLocked
                  ? 'bg-[#171D25] text-[#38BDF8] border-[#38BDF8]/60'
                  : 'bg-[#0B0E11] text-[#475569] border-[#232B36]';

          const cardClass = isSelected
            ? 'border-[#22D399] bg-[#171D25]'
            : state === 'current'
              ? 'border-[#22D399]/50 bg-[#10241E]/40 hover:border-[#22D399]'
              : isLocked
                ? 'border-[#1E2530] bg-[#0E1217] opacity-65'
                : 'border-[#232B36] bg-[#0B0E11] hover:border-[#38BDF8]/60';

          const showMidMilestone = stages.length >= 6 && idx === 3;
          const showFinalMilestone = idx === stages.length - 1;

          return (
            <div key={level.id} className="space-y-3">
              <button
                type="button"
                onClick={() => onSelectStage(level.id, isLocked ? 'locked' : state)}
                aria-current={isSelected ? 'step' : undefined}
                className={`relative z-10 w-full flex items-center gap-3.5 rounded-xl border p-3 text-left transition-all ${cardClass} ${
                  isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                {/* Numbered tactile node */}
                <div
                  className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-bold transition-transform ${nodeCircleClass} ${offsetClass}`}
                >
                  {state === 'completed' ? (
                    <Check className="h-5 w-5 stroke-[2.5]" />
                  ) : state === 'current' ? (
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  ) : isLocked ? (
                    <Lock className="h-4 w-4" />
                  ) : (
                    <span>{level.levelNumber}</span>
                  )}
                </div>

                {/* Stage metadata */}
                <div className="min-w-0 flex-1 sm:pl-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#94A3B8]">
                      Stage {level.levelNumber}
                    </span>
                    {state === 'current' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#22D399]/15 px-2 py-0.5 text-[10px] font-semibold text-[#22D399]">
                        <Sparkles className="h-2.5 w-2.5" />
                        Next up
                      </span>
                    )}
                    {state === 'completed' && (
                      <span className="text-[10px] font-semibold text-[#22D399]">Done</span>
                    )}
                    {isLocked && (
                      <span className="text-[10px] text-[#64748B]">Locked</span>
                    )}
                  </div>

                  <p className="mt-0.5 text-sm font-semibold text-[#F3F4F6] leading-snug truncate">
                    {level.title}
                  </p>

                  <p className="mt-0.5 text-[11px] text-[#6B7280]">
                    {isLocked
                      ? `Complete Stage ${level.levelNumber - 1} to unlock`
                      : `${activityDone ? 'Challenge cleared' : 'Challenge ready'} · ${completedLessons}/${totalLessons} lessons`}
                  </p>
                </div>
              </button>

              {showMidMilestone && (
                <div className="relative z-10 flex items-center gap-2 rounded-lg border border-[#38BDF8]/30 bg-[#0B0E11] px-3 py-2 text-[11px] text-[#38BDF8]">
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-semibold">Milestone 1:</span>
                  <span className="text-[#94A3B8]">Platform &amp; Visibility Foundation</span>
                </div>
              )}

              {showFinalMilestone && (
                <div className="relative z-10 flex items-center gap-2 rounded-lg border border-[#22D399]/35 bg-[#10241E]/50 px-3 py-2 text-[11px] text-[#22D399]">
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-semibold">Final Milestone:</span>
                  <span className="text-[#CBD5E1]">Opportunity &amp; Income Ready</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
