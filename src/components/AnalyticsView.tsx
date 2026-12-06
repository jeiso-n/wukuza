import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ClipboardPlus,
  Info,
  Link2,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { ALL_PLATFORMS } from '../data/monetizationData';
import type { GrowthIndexWeights, SocialPlatform } from '../types/carbon';

export function AnalyticsView() {
  const {
    state,
    growthIndex,
    learningProgress,
    addManualOutcomeLog,
    toggleDemoChannelConnection,
    updateGrowthWeight,
    resetGrowthWeights,
    setSimulateInsufficientData,
  } = useCarbon();

  const connectedChannels = useMemo(
    () => state.channels.filter((c) => c.connectionState === 'Demo data'),
    [state.channels]
  );

  const [selectedChannelId, setSelectedChannelId] = useState<string>(
    connectedChannels[0]?.id ?? state.channels[0]?.id ?? ''
  );

  // Manual Real-World Outcome Logger state
  const [logPlatform, setLogPlatform] = useState<SocialPlatform>(state.activePlatform);
  const [logNote, setLogNote] = useState('');
  const [logClicks, setLogClicks] = useState('0');
  const [logInquiries, setLogInquiries] = useState('0');
  const [logLeads, setLogLeads] = useState('0');
  const [logSales, setLogSales] = useState('0');

  const activeChannel =
    state.channels.find((c) => c.id === selectedChannelId) ??
    connectedChannels[0] ??
    state.channels[0];

  const maxWeeklyViews = Math.max(
    1,
    ...(activeChannel?.weeklyTrend.map((w) => w.views) ?? [1])
  );
  const maxWeeklyBusiness = Math.max(
    1,
    ...(activeChannel?.weeklyTrend.map((w) => w.businessActions) ?? [1])
  );

  const handleLogOutcome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logNote.trim()) return;
    addManualOutcomeLog({
      platform: logPlatform,
      note: logNote.trim(),
      linkClicks: Math.max(0, Number(logClicks) || 0),
      inquiries: Math.max(0, Number(logInquiries) || 0),
      leads: Math.max(0, Number(logLeads) || 0),
      sales: Math.max(0, Number(logSales) || 0),
    });
    setLogNote('');
    setLogClicks('0');
    setLogInquiries('0');
    setLogLeads('0');
    setLogSales('0');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#22D399]">
            Learning Consistency &amp; Market Outcomes
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#F1F5F9]">
            Progress &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Track your learning consistency, log real-world inquiries and sales manually, and
            inspect separated Attention vs. Business metrics without naively summing followers
            across platforms.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSimulateInsufficientData(!state.simulateInsufficientData)}
          className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap self-start lg:self-auto transition-colors cursor-pointer ${
            state.simulateInsufficientData
              ? 'border-[#F59E0B]/50 bg-[#F59E0B]/10 text-[#FCD34D]'
              : 'border-[#232B36] bg-[#12161C] text-[#CBD5E1] hover:bg-[#171D25]'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5" />
          <span>
            {state.simulateInsufficientData
              ? 'Exit "Not enough data" preview'
              : 'Preview "Not enough data yet" state'}
          </span>
        </button>
      </div>

      {/* Explicit Demonstration Data Disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-[#232B36] bg-[#12161C] px-4 py-3.5 text-xs text-[#CBD5E1]">
        <Info className="h-4 w-4 shrink-0 text-[#38BDF8] mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#F1F5F9]">Honest Analytics Disclosure: </span>
          Your learning progress and manual business outcome logs below reflect your real actions in
          this browser session. Channel metrics marked <span className="text-[#22D399]">Demo data</span>{' '}
          are locally seeded sample metrics—no external social accounts are linked yet. Official
          OAuth integrations are planned for Milestone 3 without scraping.
        </p>
      </div>

      {/* Section 1: Learning Progress & Manual Business Outcome Logger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Learning & Setup Progress */}
        <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#22D399]" />
            <h2 className="font-display text-base font-semibold text-[#F1F5F9]">
              Learning &amp; Setup Consistency
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[#232B36] pt-4">
            <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-3">
              <div className="text-[11px] text-[#94A3B8]">{state.activePlatform} Progress</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#22D399]">
                {learningProgress.completionPct}%
              </div>
              <div className="mt-0.5 text-[11px] text-[#6B7280]">
                Level {learningProgress.currentLevel.levelNumber} of {learningProgress.levels.length}
              </div>
            </div>
            <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-3">
              <div className="text-[11px] text-[#94A3B8]">Assignments Saved</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#38BDF8]">
                {Object.values(state.assignmentResponses).filter((v) => v.trim().length >= 10).length}
              </div>
              <div className="mt-0.5 text-[11px] text-[#6B7280]">
                {state.completedLessonIds.length} total lessons done
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#232B36] pt-4 text-xs text-[#94A3B8]">
            <div className="flex items-center justify-between">
              <span>Checklist items completed</span>
              <span className="font-mono tabular-nums text-[#F1F5F9]">
                {state.completedChecklistIds.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Active niche direction defined</span>
              <span className="font-medium text-[#22D399]">
                {state.onboarding.selectedNiche ? 'Yes' : 'Not yet'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Platforms in learning plan</span>
              <span className="font-mono tabular-nums text-[#F1F5F9]">
                {state.onboarding.addedPlatforms.length}
              </span>
            </div>
          </div>
        </section>

        {/* Manual Real-World Business Outcome Logger */}
        <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardPlus className="h-4 w-4 text-[#38BDF8]" />
              <h2 className="font-display text-base font-semibold text-[#F1F5F9]">
                Log Real-World Business Outcomes (Manual)
              </h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#6B7280]">
              {state.manualOutcomeLogs.length} entries
            </span>
          </div>

          <form onSubmit={handleLogOutcome} className="space-y-3 border-t border-[#232B36] pt-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={logPlatform}
                onChange={(e) => setLogPlatform(e.target.value as SocialPlatform)}
                aria-label="Platform for outcome log"
                className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#22D399] focus:outline-none"
              >
                {ALL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="What content or post drove this result? (e.g. Demo tutorial #1)"
                className="sm:col-span-2 rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F1F5F9] placeholder-[#6B7280] focus:border-[#22D399] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">Link clicks</label>
                <input
                  type="number"
                  min={0}
                  value={logClicks}
                  onChange={(e) => setLogClicks(e.target.value)}
                  className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">Inquiries</label>
                <input
                  type="number"
                  min={0}
                  value={logInquiries}
                  onChange={(e) => setLogInquiries(e.target.value)}
                  className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">Leads</label>
                <input
                  type="number"
                  min={0}
                  value={logLeads}
                  onChange={(e) => setLogLeads(e.target.value)}
                  className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">Sales</label>
                <input
                  type="number"
                  min={0}
                  value={logSales}
                  onChange={(e) => setLogSales(e.target.value)}
                  className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-2.5 py-1.5 font-mono text-xs text-[#F1F5F9]"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={!logNote.trim()}
                  className="w-full rounded-lg bg-[#22D399] px-3 py-1.5 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] disabled:opacity-40 cursor-pointer"
                >
                  Log result
                </button>
              </div>
            </div>
          </form>

          {state.manualOutcomeLogs.length > 0 && (
            <div className="divide-y divide-[#232B36] border-t border-[#232B36]">
              {state.manualOutcomeLogs.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#F1F5F9]">{entry.platform}</span>{' '}
                    <span className="text-[#94A3B8]">· {entry.note}</span>
                  </div>
                  <div className="font-mono text-[11px] tabular-nums text-[#22D399]">
                    {entry.linkClicks} clicks · {entry.inquiries} inquiries · {entry.leads} leads ·{' '}
                    {entry.sales} sales ({entry.date})
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* CARBON Growth Index — Transparent Provisional Calculation */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6 space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between border-b border-[#232B36] pb-5">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#22D399]">
              CARBON Growth Index · Provisional demonstration metric
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#F1F5F9]">
              {growthIndex.hasEnoughData
                ? `${growthIndex.totalScore} / 100 — ${growthIndex.statusLabel}`
                : 'Not enough data yet'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
              Weights are provisional prototype defaults (35% business outcomes, 25% meaningful
              engagement, 20% consistency &amp; delivery reliability, 20% consistent audience growth)
              designed to be reviewed after pilot testing. A high score is never a guarantee of
              income.
            </p>
          </div>

          <button
            type="button"
            onClick={resetGrowthWeights}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#232B36] bg-[#171D25] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-[#F1F5F9] whitespace-nowrap self-start cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore 35/25/20/20 weights</span>
          </button>
        </div>

        {!growthIndex.hasEnoughData ? (
          <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-6 text-center">
            <div className="text-base font-semibold text-[#F1F5F9]">Not enough data yet</div>
            <p className="mt-1.5 text-sm text-[#94A3B8] max-w-lg mx-auto">
              CARBON does not fabricate certainty when channel snapshots or outcome records are
              missing. Enable at least one Demo data channel below—or turn off the insufficient-data
              preview above.
            </p>
            {state.simulateInsufficientData && (
              <button
                type="button"
                onClick={() => setSimulateInsufficientData(false)}
                className="mt-4 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] cursor-pointer"
              >
                Return to seeded demo metrics
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Formula Breakdown Table */}
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-medium text-[#94A3B8]">
                Transparent component calculation
              </div>
              <div className="divide-y divide-[#232B36] rounded-lg border border-[#232B36] bg-[#0B0E11]">
                {growthIndex.components.map((comp) => (
                  <div key={comp.key} className="p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-[#F1F5F9]">{comp.label}</span>
                      <span className="font-mono text-xs tabular-nums text-[#22D399]">
                        {comp.score} × {comp.weight}% = +{comp.weightedContribution} pts
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#1C232D]">
                      <div
                        className="h-full rounded-full bg-[#22D399]"
                        style={{ width: `${comp.score}%` }}
                      />
                    </div>
                    <div className="mt-1.5 text-xs text-[#94A3B8]">{comp.evidence}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Weight Calibration Lab */}
            <div className="lg:col-span-5 rounded-lg border border-[#232B36] bg-[#0B0E11] p-4 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F1F5F9]">
                <SlidersHorizontal className="h-4 w-4 text-[#38BDF8]" />
                <span>Adjust provisional weights (total: 100%)</span>
              </div>
              <p className="text-xs text-[#94A3B8]">
                Test how recalibrating weights changes the index—demonstrating configurability for
                post-pilot research.
              </p>

              {(
                [
                  { key: 'businessOutcomes', label: 'Business outcomes' },
                  { key: 'meaningfulEngagement', label: 'Meaningful engagement' },
                  { key: 'collaborationReliability', label: 'Consistency & delivery reliability' },
                  { key: 'consistentAudienceGrowth', label: 'Consistent audience growth' },
                ] as { key: keyof GrowthIndexWeights; label: string }[]
              ).map((item) => (
                <div key={item.key}>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`weight-${item.key}`} className="text-[#CBD5E1]">
                      {item.label}
                    </label>
                    <span className="font-mono tabular-nums text-[#38BDF8]">
                      {state.growthWeights[item.key]}%
                    </span>
                  </div>
                  <input
                    id={`weight-${item.key}`}
                    type="range"
                    min={0}
                    max={70}
                    value={state.growthWeights[item.key]}
                    onChange={(e) => updateGrowthWeight(item.key, Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#22D399]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Channel Connections & Per-Platform Attention vs Business Split */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#232B36] pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F1F5F9]">
              Social channel connections (Demo data vs. planned OAuth)
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Each platform uses distinct measurement mechanics. Select a channel below to inspect
              its Attention vs. Business metrics separately.
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-[#94A3B8]">
            {connectedChannels.length} of {state.channels.length} previewing Demo data
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {state.channels.map((ch) => {
            const isSelected = activeChannel?.id === ch.id;
            const isConnected = ch.connectionState === 'Demo data';
            const isPlanned = ch.connectionState === 'Connection planned';

            return (
              <div
                key={ch.id}
                className={`rounded-lg border p-4 transition-colors ${
                  isSelected
                    ? 'border-[#22D399]/60 bg-[#171D25]'
                    : 'border-[#232B36] bg-[#0B0E11]/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedChannelId(ch.id)}
                    className="text-left cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-[#F1F5F9]">{ch.platform}</div>
                    <div className="text-xs text-[#94A3B8]">{ch.handle}</div>
                  </button>
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      isConnected
                        ? 'text-[#22D399]'
                        : isPlanned
                          ? 'text-[#94A3B8]'
                          : 'text-[#F59E0B]'
                    }`}
                  >
                    {ch.connectionState}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono tabular-nums text-[#CBD5E1]">
                    {isConnected
                      ? `${ch.attention.followers.toLocaleString()} followers · ${ch.business.linkClicks} clicks`
                      : isPlanned
                        ? 'OAuth API planned (M3)'
                        : 'No demo metrics active'}
                  </span>
                  {!isPlanned && (
                    <button
                      type="button"
                      onClick={() => toggleDemoChannelConnection(ch.id)}
                      className="inline-flex items-center gap-1 font-medium text-[#38BDF8] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      <Link2 className="h-3 w-3" />
                      <span>{isConnected ? 'Disconnect' : 'Preview Demo'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Channel Detailed Split: Attention vs Business Metrics */}
        {activeChannel && (
          <div className="border-t border-[#232B36] pt-5 space-y-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#F1F5F9]">
                  {activeChannel.platform} — Attention vs. Business Outcomes (Demo)
                </h3>
                <p className="text-xs text-[#94A3B8]">{activeChannel.platformMeasurementNote}</p>
              </div>
              <span className="text-xs font-mono text-[#38BDF8] shrink-0">
                {activeChannel.connectionState}
              </span>
            </div>

            {activeChannel.connectionState !== 'Demo data' || state.simulateInsufficientData ? (
              <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-6 text-center text-sm text-[#94A3B8]">
                {activeChannel.connectionState === 'Connection planned'
                  ? `${activeChannel.platform} official API integration is scheduled for Milestone 3. No metrics are fabricated.`
                  : 'Not enough data yet — enable Demo data on this channel to inspect sample Attention vs. Business metrics.'}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Attention Metrics */}
                  <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-4">
                    <div className="flex items-center justify-between border-b border-[#232B36] pb-3">
                      <span className="text-xs font-semibold text-[#38BDF8]">
                        Attention metrics (Top-of-funnel visibility)
                      </span>
                      <span className="text-xs text-[#94A3B8]">Sample 30-day data</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <div className="text-xs text-[#94A3B8]">Followers</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#F1F5F9]">
                          {activeChannel.attention.followers.toLocaleString()}
                        </div>
                        <div className="text-[11px] font-mono text-[#22D399]">
                          +{activeChannel.attention.followerDeltaPct}%
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Views</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#F1F5F9]">
                          {activeChannel.attention.views.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Reach</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#F1F5F9]">
                          {activeChannel.attention.reach.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Engagement</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#38BDF8]">
                          {activeChannel.attention.engagementRatePct}%
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Likes</div>
                        <div className="mt-1 font-mono text-sm tabular-nums text-[#CBD5E1]">
                          {activeChannel.attention.likes.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Comments</div>
                        <div className="mt-1 font-mono text-sm tabular-nums text-[#CBD5E1]">
                          {activeChannel.attention.comments.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Shares</div>
                        <div className="mt-1 font-mono text-sm tabular-nums text-[#CBD5E1]">
                          {activeChannel.attention.shares.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Saves</div>
                        <div className="mt-1 font-mono text-sm tabular-nums text-[#CBD5E1]">
                          {activeChannel.attention.saves.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Business Outcomes */}
                  <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-4">
                    <div className="flex items-center justify-between border-b border-[#232B36] pb-3">
                      <span className="text-xs font-semibold text-[#22D399]">
                        Business outcomes (Real market impact)
                      </span>
                      <span className="text-xs text-[#94A3B8]">Sample 30-day data</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <div className="text-xs text-[#94A3B8]">Link clicks</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#F1F5F9]">
                          {activeChannel.business.linkClicks.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Inquiries</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#F1F5F9]">
                          {activeChannel.business.inquiries.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Qualified leads</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#22D399]">
                          {activeChannel.business.qualifiedLeads.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Registrations</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#F1F5F9]">
                          {activeChannel.business.registrations.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">App downloads</div>
                        <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#22D399]">
                          {activeChannel.business.appDownloads.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#94A3B8]">Sales</div>
                        <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#F1F5F9]">
                          {activeChannel.business.sales.toLocaleString()}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-xs text-[#94A3B8]">Attributed revenue (Demo)</div>
                        <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#22D399]">
                          ${activeChannel.business.revenueUsd.toLocaleString()} USD
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Weekly Dual-Bar Comparison Chart */}
                <div className="rounded-lg border border-[#232B36] bg-[#0B0E11] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-4">
                    <span className="font-medium text-[#F1F5F9]">
                      4-Week Trend: Views (Attention) vs. Business Actions (Clicks + Inquiries + Conversions)
                    </span>
                    <div className="flex items-center gap-4">
                      <span className="text-[#38BDF8]">Cyan: Weekly Views</span>
                      <span className="text-[#22D399]">Mint: Weekly Business Actions</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4 items-end h-40 pt-4">
                    {activeChannel.weeklyTrend.map((point) => {
                      const viewHeight = Math.max(8, Math.round((point.views / maxWeeklyViews) * 100));
                      const bizHeight = Math.max(
                        8,
                        Math.round((point.businessActions / maxWeeklyBusiness) * 100)
                      );
                      return (
                        <div key={point.week} className="flex flex-col items-center h-full justify-end">
                          <div className="flex items-end gap-2 h-28 w-full justify-center">
                            <div className="flex flex-col items-center justify-end h-full w-7">
                              <span className="font-mono text-[10px] tabular-nums text-[#94A3B8] mb-1">
                                {(point.views / 1000).toFixed(1)}k
                              </span>
                              <div
                                className="w-full rounded-t bg-[#38BDF8]/80"
                                style={{ height: `${viewHeight}%` }}
                                title={`${point.week} views: ${point.views.toLocaleString()}`}
                              />
                            </div>
                            <div className="flex flex-col items-center justify-end h-full w-7">
                              <span className="font-mono text-[10px] tabular-nums text-[#22D399] mb-1">
                                {point.businessActions}
                              </span>
                              <div
                                className="w-full rounded-t bg-[#22D399]"
                                style={{ height: `${bizHeight}%` }}
                                title={`${point.week} business actions: ${point.businessActions}`}
                              />
                            </div>
                          </div>
                          <div className="mt-2 font-mono text-xs text-[#94A3B8]">{point.week}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* Per-Platform Comparison Matrix (Never sums raw followers across platforms) */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
        <div className="pb-4 border-b border-[#232B36]">
          <h2 className="font-display text-base font-semibold text-[#F1F5F9]">
            Channel-by-channel breakdown (No naive follower summing)
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Each platform is evaluated independently because 1,000 LinkedIn connections and 1,000
            TikTok followers represent completely different discovery models.
          </p>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#232B36] text-[#94A3B8]">
                <th className="py-2.5 font-medium">Platform</th>
                <th className="py-2.5 font-medium">State</th>
                <th className="py-2.5 text-right font-medium">Followers (Local)</th>
                <th className="py-2.5 text-right font-medium">Engagement</th>
                <th className="py-2.5 text-right font-medium">Link Clicks</th>
                <th className="py-2.5 text-right font-medium">Qualified Leads</th>
                <th className="py-2.5 text-right font-medium">Downloads / Sales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E2530]">
              {state.channels.map((ch) => {
                const active = ch.connectionState === 'Demo data' && !state.simulateInsufficientData;
                return (
                  <tr key={ch.id} className="hover:bg-[#171D25]/60">
                    <td className="py-3 font-semibold text-[#F1F5F9]">{ch.platform}</td>
                    <td className="py-3 text-[#94A3B8]">{ch.connectionState}</td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#CBD5E1]">
                      {active ? ch.attention.followers.toLocaleString() : '—'}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#38BDF8]">
                      {active ? `${ch.attention.engagementRatePct}%` : '—'}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#F1F5F9]">
                      {active ? ch.business.linkClicks.toLocaleString() : '—'}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#22D399]">
                      {active ? ch.business.qualifiedLeads.toLocaleString() : '—'}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#22D399]">
                      {active
                        ? `${ch.business.appDownloads} dl · ${ch.business.sales} sales`
                        : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
