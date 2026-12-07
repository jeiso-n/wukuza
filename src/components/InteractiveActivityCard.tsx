import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Link2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { InteractiveActivity, InteractiveOrderItem } from '../types/carbon';

interface InteractiveActivityCardProps {
  activity: InteractiveActivity;
  isCompleted: boolean;
  onComplete: (activityId: string) => void;
  onContinueNext?: () => void;
}

export function InteractiveActivityCard({
  activity,
  isCompleted,
  onComplete,
  onContinueNext,
}: InteractiveActivityCardProps) {
  // Multiple choice state
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  // Order strategy state
  const [orderedItems, setOrderedItems] = useState<InteractiveOrderItem[]>(
    activity.orderItems ?? []
  );
  const [orderChecked, setOrderChecked] = useState<boolean>(false);
  const [orderCorrect, setOrderCorrect] = useState<boolean>(false);

  // Feature match state
  const [activeFeatureId, setActiveFeatureId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchErrorId, setMatchErrorId] = useState<string | null>(null);

  // Reset interactive state whenever activity changes
  useEffect(() => {
    setSelectedOptionId(null);
    setOrderedItems(activity.orderItems ?? []);
    setOrderChecked(false);
    setOrderCorrect(false);
    setActiveFeatureId(activity.matchPairs?.[0]?.id ?? null);
    setMatchedIds([]);
    setMatchErrorId(null);
  }, [activity.id, activity.orderItems, activity.matchPairs]);

  // Deterministic shuffled display order for right-hand purposes in feature_match
  const shuffledPurposes = activity.matchPairs
    ? [...activity.matchPairs].sort((a, b) => a.purpose.localeCompare(b.purpose))
    : [];

  const selectedOption = activity.options?.find((o) => o.id === selectedOptionId) ?? null;

  const handleSelectOption = (optionId: string) => {
    setSelectedOptionId(optionId);
    const found = activity.options?.find((o) => o.id === optionId);
    if (found?.isCorrect) {
      onComplete(activity.id);
    }
  };

  const moveOrderItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= orderedItems.length) return;
    const copy = [...orderedItems];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setOrderedItems(copy);
    setOrderChecked(false);
  };

  const handleCheckOrder = () => {
    const allRight = orderedItems.every((item, idx) => item.correctPosition === idx);
    setOrderChecked(true);
    setOrderCorrect(allRight);
    if (allRight) {
      onComplete(activity.id);
    }
  };

  const handleMatchPurpose = (purposePairId: string) => {
    if (!activeFeatureId || matchedIds.includes(purposePairId)) return;
    if (activeFeatureId === purposePairId) {
      const nextMatched = [...matchedIds, purposePairId];
      setMatchedIds(nextMatched);
      setMatchErrorId(null);
      const remaining = (activity.matchPairs ?? []).find((p) => !nextMatched.includes(p.id));
      setActiveFeatureId(remaining?.id ?? null);
      if (nextMatched.length === (activity.matchPairs?.length ?? 0)) {
        onComplete(activity.id);
      }
    } else {
      setMatchErrorId(purposePairId);
    }
  };

  const allMatched =
    activity.kind === 'feature_match' &&
    (activity.matchPairs?.length ?? 0) > 0 &&
    matchedIds.length === (activity.matchPairs?.length ?? 0);

  return (
    <section className="rounded-xl border border-[#22D399]/35 bg-[#12161C] p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#22D399]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{activity.badge}</span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#22D399]/15 px-2 py-0.5 text-[11px] text-[#22D399]">
                <CheckCircle2 className="h-3 w-3" />
                Completed
              </span>
            )}
          </div>
          <h3 className="font-display text-lg font-bold text-[#F3F4F6]">{activity.title}</h3>
        </div>
      </div>

      {/* Concise scenario box */}
      <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-4 py-3 text-sm leading-relaxed text-[#CBD5E1]">
        {activity.scenario}
      </div>

      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
        {activity.prompt}
      </p>

      {/* TYPE 1: Multiple Choice / Scenario / Create-or-Collaborate / Spot-Improvement */}
      {activity.options && (
        <div className="space-y-2.5">
          {activity.options.map((opt, idx) => {
            const picked = selectedOptionId === opt.id;
            const stateClass = picked
              ? opt.isCorrect
                ? 'border-[#22D399] bg-[#10241E] text-[#F3F4F6]'
                : 'border-[#F59E0B] bg-[#261B0D] text-[#F3F4F6]'
              : 'border-[#232B36] bg-[#0B0E11] text-[#E2E8F0] hover:border-[#38BDF8]/60';

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOption(opt.id)}
                className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${stateClass}`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#323D4C] bg-[#171D25] font-mono text-xs font-semibold text-[#CBD5E1]">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <div className="flex-1 text-sm leading-snug">{opt.label}</div>
                  {picked &&
                    (opt.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#22D399]" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-[#F59E0B]" />
                    ))}
                </div>
              </button>
            );
          })}

          {selectedOption && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                selectedOption.isCorrect
                  ? 'border-[#22D399]/50 bg-[#10241E]/80 text-[#E2E8F0]'
                  : 'border-[#F59E0B]/50 bg-[#261B0D]/80 text-[#FDE68A]'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="font-semibold">
                    {selectedOption.isCorrect
                      ? `Nice work! +${activity.xpReward} XP earned`
                      : 'Not quite — try another choice'}
                  </p>
                  <p className="text-xs leading-relaxed opacity-90">{selectedOption.feedback}</p>
                </div>
                {selectedOption.isCorrect ? (
                  onContinueNext && (
                    <button
                      type="button"
                      onClick={onContinueNext}
                      className="shrink-0 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] cursor-pointer"
                    >
                      Next stage →
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedOptionId(null)}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/50 px-3 py-1.5 text-xs font-semibold text-[#FDE68A] hover:bg-[#F59E0B]/10 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Try again
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TYPE 2: Feature-to-Purpose Matcher */}
      {activity.kind === 'feature_match' && activity.matchPairs && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Left: Features */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#38BDF8]">
                1. Pick a platform feature
              </p>
              {activity.matchPairs.map((pair) => {
                const done = matchedIds.includes(pair.id);
                const selected = activeFeatureId === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      setActiveFeatureId(pair.id);
                      setMatchErrorId(null);
                    }}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3.5 py-3 text-left text-xs font-semibold transition-all ${
                      done
                        ? 'border-[#22D399]/50 bg-[#10241E]/70 text-[#22D399] cursor-default'
                        : selected
                          ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#F3F4F6] cursor-pointer'
                          : 'border-[#232B36] bg-[#0B0E11] text-[#CBD5E1] hover:border-[#38BDF8]/50 cursor-pointer'
                    }`}
                  >
                    <span>{pair.feature}</span>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22D399]" />
                    ) : (
                      <Link2 className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right: Purposes */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#22D399]">
                2. Tap its matching purpose
              </p>
              {shuffledPurposes.map((pair) => {
                const done = matchedIds.includes(pair.id);
                const wrong = matchErrorId === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={done || !activeFeatureId}
                    onClick={() => handleMatchPurpose(pair.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3.5 py-3 text-left text-xs transition-all ${
                      done
                        ? 'border-[#22D399]/50 bg-[#10241E]/70 text-[#A7F3D0] cursor-default'
                        : wrong
                          ? 'border-[#F59E0B] bg-[#261B0D] text-[#FDE68A] cursor-pointer'
                          : 'border-[#232B36] bg-[#0B0E11] text-[#E2E8F0] hover:border-[#22D399]/60 cursor-pointer'
                    }`}
                  >
                    <span className="leading-snug">{pair.purpose}</span>
                    {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22D399]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {matchErrorId && !allMatched && (
            <p className="text-xs text-[#F59E0B]">
              That purpose belongs to a different feature—try pairing again.
            </p>
          )}

          {allMatched && (
            <div className="rounded-xl border border-[#22D399]/50 bg-[#10241E]/80 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#F3F4F6]">
                  All matched! +{activity.xpReward} XP earned
                </p>
                <p className="text-xs text-[#CBD5E1]">{activity.matchSuccessFeedback}</p>
              </div>
              {onContinueNext && (
                <button
                  type="button"
                  onClick={onContinueNext}
                  className="shrink-0 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] cursor-pointer"
                >
                  Next stage →
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* TYPE 3: Order the Strategy */}
      {activity.kind === 'order_strategy' && orderedItems.length > 0 && (
        <div className="space-y-3">
          <div className="space-y-2">
            {orderedItems.map((item, idx) => {
              const isInRightSpot = orderChecked && item.correctPosition === idx;
              const isWrongSpot = orderChecked && item.correctPosition !== idx;
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                    isInRightSpot
                      ? 'border-[#22D399] bg-[#10241E]/70'
                      : isWrongSpot
                        ? 'border-[#F59E0B] bg-[#261B0D]/70'
                        : 'border-[#232B36] bg-[#0B0E11]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#171D25] font-mono text-xs font-bold text-[#22D399]">
                      {idx + 1}
                    </span>
                    <span className="text-sm text-[#F3F4F6]">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={`Move step ${idx + 1} up`}
                      disabled={idx === 0}
                      onClick={() => moveOrderItem(idx, -1)}
                      className="rounded-md border border-[#232B36] bg-[#171D25] p-1.5 text-[#CBD5E1] hover:border-[#38BDF8] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move step ${idx + 1} down`}
                      disabled={idx === orderedItems.length - 1}
                      onClick={() => moveOrderItem(idx, 1)}
                      className="rounded-md border border-[#232B36] bg-[#171D25] p-1.5 text-[#CBD5E1] hover:border-[#38BDF8] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleCheckOrder}
              className="rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] cursor-pointer"
            >
              Check strategy order
            </button>
            {orderChecked && (
              <span className={`text-xs font-medium ${orderCorrect ? 'text-[#22D399]' : 'text-[#F59E0B]'}`}>
                {orderCorrect ? activity.orderSuccessFeedback : activity.orderHintFeedback}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Key Takeaway Pill */}
      <div className="border-t border-[#232B36] pt-3 text-xs text-[#94A3B8]">
        <span className="font-semibold text-[#22D399]">Key takeaway: </span>
        {activity.takeaway}
      </div>
    </section>
  );
}
