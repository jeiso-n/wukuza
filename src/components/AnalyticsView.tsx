import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  ClipboardPlus,
  Compass,
  Globe,
  Info,
  Lock,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { ALL_PLATFORMS } from '../data/monetizationData';
import type { GrowthIndexWeights, SocialPlatform } from '../types/kuzavane';

export function AnalyticsView() {
  const {
    state,
    growthIndex,
    learningProgress,
    totalXp,
    addManualOutcomeLog,
    updateGrowthWeight,
    resetGrowthWeights,
    setSimulateInsufficientData,
  } = useKuzavane();

  const connectedChannels = useMemo(
    () => state.channels.filter((c) => c.connectionState === 'Demo data'),
    [state.channels]
  );

  const [selectedChannelId, setSelectedChannelId] = useState<string>(
    connectedChannels[0]?.id ?? state.channels[0]?.id ?? ''
  );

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

  const manualTotals = useMemo(
    () =>
      state.manualOutcomeLogs.reduce(
        (acc, log) => ({
          clicks: acc.clicks + log.linkClicks,
          inquiries: acc.inquiries + log.inquiries,
          leads: acc.leads + log.leads,
          sales: acc.sales + log.sales,
        }),
        { clicks: 0, inquiries: 0, leads: 0, sales: 0 }
      ),
    [state.manualOutcomeLogs]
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

  const skillMeters = [
    {
      name: 'Platform literacy',
      value: Math.min(100, Math.max(25, learningProgress.completionPct + 20)),
    },
    {
      name: 'Audience & niche strategy',
      value: state.onboarding.selectedNiche ? Math.min(100, 45 + learningProgress.completedAssignments * 12) : 25,
    },
    {
      name: 'Interactive decision practice',
      value: Math.min(100, state.completedActivityIds.length * 18 + 10),
    },
    {
      name: 'Outcome measurement',
      value: Math.min(100, state.manualOutcomeLogs.length * 25 + 20),
    },
  ];

  const milestones = [
    {
      title: 'Platform fluent',
      sub: 'Started country-aware path',
      icon: Globe,
      unlocked: state.onboarding.completed,
    },
    {
      title: 'Audience aware',
      sub: 'Saved niche or Stage 2',
      icon: Compass,
      unlocked: Boolean(state.onboarding.selectedNiche) || state.completedActivityIds.length >= 2,
    },
    {
      title: 'Momentum maker',
      sub: 'Earned 100+ XP',
      icon: Sparkles,
      unlocked: totalXp >= 100,
    },
    {
      title: 'Path builder',
      sub: 'Complete all stages',
      icon: Award,
      unlocked: learningProgress.completionPct >= 100,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Figma Editorial Intro */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="kz-section-label">MY PROGRESS &amp; MARKET OUTCOMES</span>
          <h1
            className="mt-2 font-display font-medium tracking-[-0.045em]"
            style={{ fontSize: 'clamp(30px, 3.8vw, 46px)', lineHeight: 1.08 }}
          >
            Proof of practice, not pressure
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Track your learning consistency, log real-world inquiries and sales manually, and
            separate attention metrics from genuine business outcomes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSimulateInsufficientData(!state.simulateInsufficientData)}
          className="kz-btn kz-btn-ghost kz-btn-sm self-start lg:self-auto"
        >
          <AlertCircle className="h-4 w-4" />
          <span>
            {state.simulateInsufficientData
              ? 'Exit "Not enough data" preview'
              : 'Preview "Not enough data" state'}
          </span>
        </button>
      </div>

      {/* FIGMA DARK PROGRESS HERO */}
      <section className="kz-dark-card p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center">
        <div
          className="grid h-28 w-28 shrink-0 place-items-center rounded-full border p-2.5"
          style={{ borderColor: 'rgba(255,255,255,0.14)' }}
        >
          <div
            className="flex h-full w-full flex-col items-center justify-center rounded-full border-[6px]"
            style={{
              borderColor: 'var(--lime)',
              borderRightColor: 'rgba(255,255,255,0.2)',
            }}
          >
            <strong className="font-display text-2xl font-bold text-white leading-none">
              {learningProgress.currentLevel.levelNumber}
            </strong>
            <small className="mt-0.5 font-mono text-[9px] tracking-[0.14em] text-white/65">
              STAGE
            </small>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white/60">
            {state.activePlatform.toUpperCase()} GROWTH TRACK
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-medium text-white">
            You&apos;re building strong foundations
          </h2>
          <p className="text-xs text-white/65">
            {learningProgress.completedLessons} of {learningProgress.totalLessons} lessons ·{' '}
            {state.completedActivityIds.length} challenges cleared ·{' '}
            {learningProgress.completedAssignments} practical assignments saved.
          </p>
          <div className="mt-3 h-2 max-w-md overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(8, learningProgress.completionPct)}%`,
                background: 'var(--lime)',
              }}
            />
          </div>
        </div>

        <div
          className="md:border-l md:pl-8 flex md:flex-col items-center gap-3 md:gap-1 text-center"
          style={{ borderColor: 'rgba(255,255,255,0.14)' }}
        >
          <Sparkles className="h-6 w-6" style={{ color: 'var(--lime)' }} />
          <strong className="font-display text-2xl font-bold text-white tabular-nums">
            {totalXp} XP
          </strong>
          <small className="text-xs text-white/60">Earned in Kuzavane</small>
        </div>
      </section>

      {/* FIGMA 3-COLUMN METRIC ROW */}
      <section className="kz-card grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: 'var(--line)' }}>
        <div className="p-6 flex items-center gap-4" style={{ borderColor: 'var(--line)' }}>
          <span className="font-display text-3xl font-medium tabular-nums" style={{ color: 'var(--primary)' }}>
            {learningProgress.completedLessons}
          </span>
          <div>
            <strong className="block text-sm font-semibold">Lessons complete</strong>
            <small className="text-xs" style={{ color: 'var(--muted)' }}>
              Across {state.onboarding.addedPlatforms.length} active platform(s)
            </small>
          </div>
        </div>
        <div className="p-6 flex items-center gap-4" style={{ borderColor: 'var(--line)' }}>
          <span className="font-display text-3xl font-medium tabular-nums" style={{ color: 'var(--primary)' }}>
            {manualTotals.inquiries + manualTotals.leads + manualTotals.sales}
          </span>
          <div>
            <strong className="block text-sm font-semibold">Logged business outcomes</strong>
            <small className="text-xs" style={{ color: 'var(--muted)' }}>
              {manualTotals.clicks} clicks · {manualTotals.inquiries} inquiries · {manualTotals.sales} sales
            </small>
          </div>
        </div>
        <div className="p-6 flex items-center gap-4" style={{ borderColor: 'var(--line)' }}>
          <span className="font-display text-3xl font-medium tabular-nums" style={{ color: 'var(--primary)' }}>
            {milestones.filter((m) => m.unlocked).length}
          </span>
          <div>
            <strong className="block text-sm font-semibold">Milestones unlocked</strong>
            <small className="text-xs" style={{ color: 'var(--muted)' }}>
              Based on real learning actions
            </small>
          </div>
        </div>
      </section>

      {/* FIGMA SKILLS PROGRESS + MILESTONES */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="kz-card p-6 lg:col-span-6 space-y-5">
          <div>
            <span className="kz-section-label">SKILL DEVELOPMENT</span>
            <h2 className="mt-1 font-display text-xl font-semibold">
              Skills you&apos;re actively building
            </h2>
          </div>
          <div className="space-y-4">
            {skillMeters.map((skill) => (
              <div key={skill.name}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{skill.name}</span>
                  <span className="font-mono tabular-nums" style={{ color: 'var(--muted)' }}>
                    {skill.value}%
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ background: 'var(--surface-2)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${skill.value}%`, background: 'var(--primary)' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="kz-card p-6 lg:col-span-6 space-y-5">
          <div>
            <span className="kz-section-label">MILESTONES</span>
            <h2 className="mt-1 font-display text-xl font-semibold">Moments worth remembering</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {milestones.map((m) => {
              const Icon = m.unlocked ? m.icon : Lock;
              return (
                <article
                  key={m.title}
                  className={`rounded-xl border p-4 text-center ${m.unlocked ? '' : 'opacity-50'}`}
                  style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                >
                  <span
                    className="mx-auto mb-2.5 grid h-11 w-11 place-items-center rounded-full"
                    style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <strong className="block text-xs font-semibold">{m.title}</strong>
                  <small className="mt-0.5 block text-[11px]" style={{ color: 'var(--muted)' }}>
                    {m.sub}
                  </small>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* MANUAL REAL-WORLD BUSINESS OUTCOME LOGGER */}
      <section className="kz-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardPlus className="h-5 w-5" style={{ color: 'var(--primary)' }} />
            <div>
              <h2 className="font-display text-lg font-semibold">
                Manual Business Outcome Logger
              </h2>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Log real clicks, WhatsApp inquiries, leads, bookings, or sales—zero platform API required.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleLogOutcome} className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <select
            value={logPlatform}
            onChange={(e) => setLogPlatform(e.target.value as SocialPlatform)}
            className="md:col-span-2 h-11 rounded-xl border px-3 text-xs font-medium"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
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
            placeholder="What happened? e.g. 4 booking inquiries from acoustic reel"
            className="md:col-span-4 h-11 rounded-xl border px-3 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          />
          <input
            type="number"
            min={0}
            value={logClicks}
            onChange={(e) => setLogClicks(e.target.value)}
            aria-label="Link clicks"
            placeholder="Clicks"
            className="md:col-span-1 h-11 rounded-xl border px-2.5 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          />
          <input
            type="number"
            min={0}
            value={logInquiries}
            onChange={(e) => setLogInquiries(e.target.value)}
            aria-label="Inquiries"
            placeholder="Inquiries"
            className="md:col-span-1 h-11 rounded-xl border px-2.5 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          />
          <input
            type="number"
            min={0}
            value={logLeads}
            onChange={(e) => setLogLeads(e.target.value)}
            aria-label="Leads"
            placeholder="Leads"
            className="md:col-span-1 h-11 rounded-xl border px-2.5 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          />
          <input
            type="number"
            min={0}
            value={logSales}
            onChange={(e) => setLogSales(e.target.value)}
            aria-label="Sales"
            placeholder="Sales"
            className="md:col-span-1 h-11 rounded-xl border px-2.5 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          />
          <button type="submit" disabled={!logNote.trim()} className="md:col-span-2 kz-btn kz-btn-sm">
            Log outcome
          </button>
        </form>

        <div className="divide-y border-t" style={{ borderColor: 'var(--line)' }}>
          {state.manualOutcomeLogs.map((log) => (
            <div
              key={log.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
              style={{ borderColor: 'var(--line)' }}
            >
              <div>
                <span className="font-mono text-[11px] font-semibold" style={{ color: 'var(--primary)' }}>
                  {log.date} · {log.platform}
                </span>
                <p className="mt-0.5 font-medium">{log.note}</p>
              </div>
              <div className="font-mono text-[11px] tabular-nums shrink-0" style={{ color: 'var(--muted)' }}>
                {log.linkClicks} clicks · {log.inquiries} inquiries · {log.leads} leads · {log.sales} sales
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PROVISIONAL KUZAVANE GROWTH INDEX + ATTENTION VS BUSINESS DEMO */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="kz-card p-6 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="kz-section-label">PROVISIONAL GROWTH INDEX (35 / 25 / 20 / 20)</span>
              <h2 className="mt-1 font-display text-lg font-semibold">
                {growthIndex.hasEnoughData
                  ? `${growthIndex.totalScore} / 100 — ${growthIndex.statusLabel}`
                  : growthIndex.statusLabel}
              </h2>
            </div>
            <button type="button" onClick={resetGrowthWeights} className="kz-btn kz-btn-ghost kz-btn-sm">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset weights</span>
            </button>
          </div>

          <div className="space-y-3">
            {growthIndex.components.map((comp) => (
              <div
                key={comp.key}
                className="rounded-xl border p-3.5 space-y-2"
                style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold">{comp.label}</span>
                  <span className="font-mono tabular-nums" style={{ color: 'var(--primary)' }}>
                    Score {comp.score} · Weight {comp.weight}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={state.growthWeights[comp.key as keyof GrowthIndexWeights]}
                  onChange={(e) =>
                    updateGrowthWeight(comp.key as keyof GrowthIndexWeights, Number(e.target.value))
                  }
                  aria-label={`${comp.label} weight`}
                  className="w-full accent-[#5664cb]"
                />
                <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                  {comp.evidence}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="kz-card p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" style={{ color: 'var(--primary)' }} />
              <h2 className="font-display text-base font-semibold">
                Attention vs. Business (Demo Data)
              </h2>
            </div>
          </div>

          <select
            value={activeChannel?.id ?? ''}
            onChange={(e) => setSelectedChannelId(e.target.value)}
            aria-label="Inspect demo channel metrics"
            className="w-full h-10 rounded-xl border px-3 text-xs font-medium"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            {state.channels.map((c) => (
              <option key={c.id} value={c.id}>
                {c.platform} ({c.handle}) — {c.connectionState}
              </option>
            ))}
          </select>

          {activeChannel && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border p-3" style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}>
                  <span className="kz-section-label">Attention (Demo)</span>
                  <p className="mt-1 font-display text-lg font-bold tabular-nums">
                    {activeChannel.attention.views.toLocaleString()}
                  </p>
                  <p style={{ color: 'var(--muted)' }}>
                    views · {activeChannel.attention.engagementRatePct}% engagement
                  </p>
                </div>
                <div className="rounded-xl border p-3" style={{ borderColor: 'var(--primary)', background: 'var(--primary-soft)' }}>
                  <span className="kz-section-label" style={{ color: 'var(--primary)' }}>Business (Demo)</span>
                  <p className="mt-1 font-display text-lg font-bold tabular-nums">
                    {activeChannel.business.linkClicks.toLocaleString()}
                  </p>
                  <p style={{ color: 'var(--muted)' }}>
                    clicks · {activeChannel.business.inquiries} inquiries · {activeChannel.business.sales} sales
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl border p-3" style={{ borderColor: 'var(--line)', background: 'var(--bg)', color: 'var(--muted)' }}>
                <Info className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />
                <span>
                  Demo sample metrics only—no live social accounts connected. Official read-only
                  OAuth integrations are planned in Milestone 3.
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
