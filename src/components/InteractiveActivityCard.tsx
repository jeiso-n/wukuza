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
import type { InteractiveActivity, InteractiveOrderItem } from '../types/kuzavane';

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
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [orderedItems, setOrderedItems] = useState<InteractiveOrderItem[]>(
    activity.orderItems ?? []
  );
  const [orderChecked, setOrderChecked] = useState<boolean>(false);
  const [orderCorrect, setOrderCorrect] = useState<boolean>(false);

  const [activeFeatureId, setActiveFeatureId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchErrorId, setMatchErrorId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedOptionId(null);
    setOrderedItems(activity.orderItems ?? []);
    setOrderChecked(false);
    setOrderCorrect(false);
    setActiveFeatureId(activity.matchPairs?.[0]?.id ?? null);
    setMatchedIds([]);
    setMatchErrorId(null);
  }, [activity.id, activity.orderItems, activity.matchPairs]);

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
    <section
      className="rounded-2xl border p-5 sm:p-6 space-y-5"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--primary)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div className="space-y-1">
        <div
          className="inline-flex flex-wrap items-center gap-2 text-xs font-bold"
          style={{ color: 'var(--primary)' }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{activity.badge}</span>
          {isCompleted && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold"
              style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
            >
              <CheckCircle2 className="h-3 w-3" />
              Completed
            </span>
          )}
        </div>
        <h3 className="font-display text-lg sm:text-xl font-semibold">{activity.title}</h3>
      </div>

      {/* Scenario box */}
      <div
        className="rounded-xl border px-4 py-3 text-sm leading-relaxed"
        style={{ background: 'var(--bg)', borderColor: 'var(--line)' }}
      >
        {activity.scenario}
      </div>

      <p className="kz-section-label">{activity.prompt}</p>

      {/* TYPE 1: Multiple Choice / Scenario */}
      {activity.options && (
        <div className="space-y-2.5">
          {activity.options.map((opt, idx) => {
            const picked = selectedOptionId === opt.id;
            const borderColor = picked
              ? opt.isCorrect
                ? 'var(--success)'
                : 'var(--warning)'
              : 'var(--line)';
            const bgColor = picked
              ? opt.isCorrect
                ? 'var(--success-soft)'
                : 'var(--warning-soft)'
              : 'var(--bg)';

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOption(opt.id)}
                className="w-full rounded-xl border p-4 text-left transition-all cursor-pointer"
                style={{ borderColor, background: bgColor }}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold"
                    style={{ borderColor: 'var(--line-strong)', background: 'var(--surface)' }}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <div className="flex-1 text-sm leading-snug">{opt.label}</div>
                  {picked &&
                    (opt.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--success)' }} />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0" style={{ color: 'var(--warning)' }} />
                    ))}
                </div>
              </button>
            );
          })}

          {selectedOption && (
            <div
              className="rounded-xl border p-4 text-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              style={{
                borderColor: selectedOption.isCorrect ? 'var(--success)' : 'var(--warning)',
                background: selectedOption.isCorrect ? 'var(--success-soft)' : 'var(--warning-soft)',
              }}
            >
              <div className="space-y-1">
                <p
                  className="font-semibold"
                  style={{ color: selectedOption.isCorrect ? 'var(--success)' : 'var(--warning)' }}
                >
                  {selectedOption.isCorrect
                    ? `Nice work! +${activity.xpReward} XP earned`
                    : 'Not quite — try another choice'}
                </p>
                <p className="text-xs leading-relaxed">{selectedOption.feedback}</p>
              </div>
              {selectedOption.isCorrect ? (
                onContinueNext && (
                  <button
                    type="button"
                    onClick={onContinueNext}
                    className="kz-btn kz-btn-sm shrink-0"
                  >
                    Next stage →
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedOptionId(null)}
                  className="kz-btn kz-btn-ghost kz-btn-sm shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Try again</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* TYPE 2: Feature-to-Purpose Matcher */}
      {activity.kind === 'feature_match' && activity.matchPairs && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <p className="kz-section-label" style={{ color: 'var(--primary)' }}>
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
                    className="w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all cursor-pointer disabled:cursor-default"
                    style={{
                      borderColor: done
                        ? 'var(--success)'
                        : selected
                          ? 'var(--primary)'
                          : 'var(--line)',
                      background: done
                        ? 'var(--success-soft)'
                        : selected
                          ? 'var(--primary-soft)'
                          : 'var(--bg)',
                      color: done ? 'var(--success)' : 'var(--ink)',
                    }}
                  >
                    <span>{pair.feature}</span>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <Link2 className="h-3.5 w-3.5 shrink-0 opacity-65" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <p className="kz-section-label" style={{ color: 'var(--success)' }}>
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
                    className="w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-xs transition-all cursor-pointer disabled:cursor-default"
                    style={{
                      borderColor: done
                        ? 'var(--success)'
                        : wrong
                          ? 'var(--warning)'
                          : 'var(--line)',
                      background: done
                        ? 'var(--success-soft)'
                        : wrong
                          ? 'var(--warning-soft)'
                          : 'var(--bg)',
                    }}
                  >
                    <span className="leading-snug">{pair.purpose}</span>
                    {done && <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--success)' }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {matchErrorId && !allMatched && (
            <p className="text-xs font-medium" style={{ color: 'var(--warning)' }}>
              That purpose belongs to a different feature—try pairing again.
            </p>
          )}

          {allMatched && (
            <div
              className="rounded-xl border p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              style={{ borderColor: 'var(--success)', background: 'var(--success-soft)' }}
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold" style={{ color: 'var(--success)' }}>
                  All matched! +{activity.xpReward} XP earned
                </p>
                <p className="text-xs">{activity.matchSuccessFeedback}</p>
              </div>
              {onContinueNext && (
                <button type="button" onClick={onContinueNext} className="kz-btn kz-btn-sm shrink-0">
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
              const isRight = orderChecked && item.correctPosition === idx;
              const isWrong = orderChecked && item.correctPosition !== idx;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3"
                  style={{
                    borderColor: isRight ? 'var(--success)' : isWrong ? 'var(--warning)' : 'var(--line)',
                    background: isRight
                      ? 'var(--success-soft)'
                      : isWrong
                        ? 'var(--warning-soft)'
                        : 'var(--bg)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold"
                      style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={`Move step ${idx + 1} up`}
                      disabled={idx === 0}
                      onClick={() => moveOrderItem(idx, -1)}
                      className="kz-icon-btn h-8 w-8 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move step ${idx + 1} down`}
                      disabled={idx === orderedItems.length - 1}
                      onClick={() => moveOrderItem(idx, 1)}
                      className="kz-icon-btn h-8 w-8 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button type="button" onClick={handleCheckOrder} className="kz-btn kz-btn-sm">
              Check strategy order
            </button>
            {orderChecked && (
              <span
                className="text-xs font-semibold"
                style={{ color: orderCorrect ? 'var(--success)' : 'var(--warning)' }}
              >
                {orderCorrect ? activity.orderSuccessFeedback : activity.orderHintFeedback}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Key Takeaway */}
      <div className="border-t pt-3 text-xs" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
        <strong style={{ color: 'var(--primary)' }}>Key takeaway: </strong>
        {activity.takeaway}
      </div>
    </section>
  );
}
