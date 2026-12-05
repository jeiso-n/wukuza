import { ArrowRight, Check, Shield } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { PROGRESSION_TIERS } from '../lib/carbonEngine';
import type { NavSection } from '../types/carbon';

interface ProgressionViewProps {
  onNavigate: (section: NavSection) => void;
}

export function ProgressionView({ onNavigate }: ProgressionViewProps) {
  const { progression } = useCarbon();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F1F5F9]">Levels &amp; Progression</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Measurable development toward marketing skills, products, and services independently—never a popularity contest.
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-[#22D399]">
          Current standing: Level {progression.currentTier.level} · {progression.currentTier.name}
        </div>
      </div>

      {/* Anti-Vanity Principle Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-[#232B36] bg-[#12161C] px-4 py-3.5 text-xs text-[#CBD5E1]">
        <Shield className="h-4 w-4 shrink-0 text-[#22D399] mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#F1F5F9]">Followers alone never determine your level: </span>
          Progression evaluates completed practical lessons, collaboration delivery reliability, publishing consistency, meaningful engagement quality, and verified business outcomes (Demo).
        </p>
      </div>

      {/* Current Tier Progress Summary */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between pb-5 border-b border-[#232B36]">
          <div>
            <div className="text-xs text-[#94A3B8]">
              Active Demo Profile · Kato Ssemwogerere
            </div>
            <h2 className="mt-1 text-2xl font-bold text-[#F1F5F9]">
              Level {progression.currentTier.level}: {progression.currentTier.name}
            </h2>
            <p className="mt-1 text-sm text-[#CBD5E1] max-w-2xl">
              {progression.currentTier.focus}
            </p>
          </div>

          <div className="min-w-[220px]">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-[#94A3B8]">
                {progression.nextTier
                  ? `Progress to ${progression.nextTier.name}`
                  : 'Highest tier reached'}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#22D399]">
                {progression.points} / {progression.nextTier?.minPoints ?? 100} pts
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1C232D]">
              <div
                className="h-full rounded-full bg-[#22D399] transition-all duration-200"
                style={{ width: `${progression.progressToNextPct}%` }}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              <button
                type="button"
                onClick={() => onNavigate('learning')}
                className="inline-flex items-center gap-1 text-[#38BDF8] hover:underline"
              >
                <span>Complete a lesson</span>
                <ArrowRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('workspace')}
                className="inline-flex items-center gap-1 text-[#22D399] hover:underline"
              >
                <span>Update deliverables</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Criteria Breakdown */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {progression.criteria.map((c) => {
            const pct = Math.min(100, Math.round((c.current / Math.max(1, c.target)) * 100));
            return (
              <div
                key={c.id}
                className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-[#F1F5F9]">{c.label}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#22D399]">
                    {c.current}/{c.target} {c.unit}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1C232D]">
                  <div
                    className="h-full rounded-full bg-[#38BDF8]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-[#94A3B8]">{c.note}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Five Progression Levels Roadmap */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
        <div className="pb-4 border-b border-[#232B36]">
          <h2 className="text-base font-semibold text-[#F1F5F9]">Five-stage growth pathway</h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Designed to help beginners advance steadily toward sustainable business marketing and leadership.
          </p>
        </div>

        <div className="mt-4 divide-y divide-[#232B36]">
          {PROGRESSION_TIERS.map((tier) => {
            const isCurrent = tier.level === progression.currentTier.level;
            const isReached = progression.points >= tier.minPoints;
            return (
              <div
                key={tier.level}
                className={`py-4 first:pt-2 last:pb-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start ${
                  isCurrent ? 'bg-[#10241E]/30 -mx-5 px-5' : ''
                }`}
              >
                <div className="lg:col-span-3">
                  <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                    <span className={isReached ? 'text-[#22D399] font-semibold' : 'text-[#64748B]'}>
                      Level 0{tier.level}
                    </span>
                    <span className="text-[#475569]" aria-hidden="true">·</span>
                    <span className="text-[#94A3B8]">{tier.minPoints}+ pts</span>
                    {isCurrent && (
                      <span className="text-[#22D399] font-sans font-semibold">Current</span>
                    )}
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-[#F1F5F9]">{tier.name}</h3>
                  <div className="mt-1 text-xs text-[#38BDF8]">{tier.outcomeUnlocked}</div>
                </div>

                <div className="lg:col-span-4 text-xs leading-relaxed text-[#CBD5E1]">
                  {tier.focus}
                </div>

                <ul className="lg:col-span-5 space-y-1.5 text-xs text-[#94A3B8]">
                  {tier.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2">
                      {isReached ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#22D399] mt-0.5" />
                      ) : (
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#475569]" />
                      )}
                      <span className={isReached ? 'text-[#E2E8F0]' : ''}>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
