import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  Link2,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Unlink,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { PLATFORM_CURRICULA, PLATFORM_GUIDES } from '../data/curriculumData';
import {
  ALL_PLATFORMS,
  COUNTRIES,
  getCountryByCode,
  getCountryPlatformMonetization,
} from '../data/monetizationData';
import type { NavSection, SocialPlatform } from '../types/kuzavane';
import { PlatformIcon } from './PlatformIcon';

interface MyPlatformsViewProps {
  onNavigate: (section: NavSection) => void;
}

const PLATFORM_COLORS: Record<SocialPlatform, string> = {
  YouTube: '#e5484d',
  TikTok: '#1f2127',
  Instagram: '#c43e89',
  Facebook: '#3b6cd4',
  LinkedIn: '#2d68b2',
  X: '#18181b',
  Pinterest: '#c8232c',
};

export function MyPlatformsView({ onNavigate }: MyPlatformsViewProps) {
  const {
    state,
    setActivePlatform,
    addSecondaryPlatform,
    updateOnboardingProfile,
    toggleDemoChannelConnection,
  } = useKuzavane();

  const [inspectCountryCode, setInspectCountryCode] = useState(state.onboarding.countryCode);
  const [expandedPlatform, setExpandedPlatform] = useState<SocialPlatform>(state.activePlatform);

  const inspectedCountry = getCountryByCode(inspectCountryCode);
  const expandedMonetization = getCountryPlatformMonetization(inspectCountryCode, expandedPlatform);

  return (
    <div className="space-y-6">
      {/* Figma Editorial Header + Country Inspector */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="kz-section-label">PLATFORM DISCOVERY &amp; COUNTRY ELIGIBILITY</span>
          <h1
            className="mt-2 font-display font-medium tracking-[-0.04em]"
            style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', lineHeight: 1.08 }}
          >
            Choose the right space for your goals
          </h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Explore what each of the 7 supported platforms is best at—and inspect honest direct
            versus indirect monetization eligibility in {inspectedCountry.name}.
          </p>
        </div>

        <div className="min-w-[240px] space-y-1.5">
          <label className="kz-section-label block">Inspect Country Rules</label>
          <div className="flex items-center gap-2">
            <select
              value={inspectCountryCode}
              onChange={(e) => setInspectCountryCode(e.target.value)}
              aria-label="Inspect monetization rules by country"
              className="h-10 w-full rounded-xl border px-3 text-xs font-medium"
              style={{ background: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} {c.hasVerifiedData ? '(Verified)' : '(Needs verification)'}
                </option>
              ))}
            </select>
            {inspectCountryCode !== state.onboarding.countryCode && (
              <button
                type="button"
                onClick={() => updateOnboardingProfile({ countryCode: inspectCountryCode })}
                className="kz-btn kz-btn-sm shrink-0"
              >
                Set mine
              </button>
            )}
          </div>
        </div>
      </div>

      {/* FIGMA PLATFORM LIST ROWS */}
      <section className="space-y-2.5">
        {ALL_PLATFORMS.map((platform) => {
          const guide = PLATFORM_GUIDES[platform];
          const mon = getCountryPlatformMonetization(inspectCountryCode, platform);
          const stagesCount = PLATFORM_CURRICULA[platform]?.length ?? 2;
          const isAdded = state.onboarding.addedPlatforms.includes(platform);
          const isPrimary = state.onboarding.primaryPlatform === platform;
          const isExpanded = expandedPlatform === platform;

          return (
            <article
              key={platform}
              onClick={() => setExpandedPlatform(platform)}
              className="kz-card p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 items-center gap-4 transition-all cursor-pointer"
              style={{
                borderColor: isExpanded ? 'var(--primary)' : 'var(--line)',
                background: isExpanded ? 'var(--primary-soft)' : 'var(--surface)',
              }}
            >
              <div className="md:col-span-6 flex items-center gap-4 min-w-0">
                <span
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white"
                  style={{ background: PLATFORM_COLORS[platform] }}
                >
                  <PlatformIcon platform={platform} className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em]" style={{ color: 'var(--primary)' }}>
                      {isPrimary ? 'PRIMARY PLATFORM' : isAdded ? 'IN YOUR PATH' : 'PLATFORM'}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-semibold leading-tight">{platform}</h2>
                  <p className="mt-0.5 text-xs truncate" style={{ color: 'var(--muted)' }}>
                    {guide.tagline}
                  </p>
                  <span className="text-[11px] font-medium" style={{ color: 'var(--muted)' }}>
                    {stagesCount}-stage interactive path
                  </span>
                </div>
              </div>

              <div className="md:col-span-4 flex items-start gap-2.5 text-xs">
                <Globe className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--muted)' }}>
                    IN {inspectedCountry.name.toUpperCase()}
                  </span>
                  <p className="font-semibold">{mon.directAvailability}</p>
                  <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                    {mon.verificationStatus} · Indirect income available
                  </p>
                </div>
              </div>

              <div className="md:col-span-2 flex items-center justify-end gap-2">
                {!isAdded ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addSecondaryPlatform(platform);
                    }}
                    className="kz-btn kz-btn-ghost kz-btn-sm"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePlatform(platform);
                      onNavigate('learn');
                    }}
                    className="kz-btn kz-btn-sm"
                  >
                    <span>Learn</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Detailed Country Monetization Breakdown for Selected Platform */}
      <section className="kz-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--line)' }}>
          <div>
            <span className="kz-section-label">DETAILED COUNTRY REALITY</span>
            <h2 className="mt-1 font-display text-xl font-semibold">
              {expandedPlatform} in {inspectedCountry.name}: {expandedMonetization.directAvailability}
            </h2>
          </div>
          <span
            className="rounded-full px-3 py-1 font-mono text-[11px] font-semibold"
            style={{
              background:
                expandedMonetization.verificationStatus === 'Verified'
                  ? 'var(--success-soft)'
                  : 'var(--warning-soft)',
              color:
                expandedMonetization.verificationStatus === 'Verified'
                  ? 'var(--success)'
                  : 'var(--warning)',
            }}
          >
            {expandedMonetization.verificationStatus} · {expandedMonetization.lastVerifiedDate}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 text-xs">
          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold">Direct Platform Payouts</h3>
            <p className="leading-relaxed" style={{ color: 'var(--muted)' }}>
              {expandedMonetization.directSummary}
            </p>
            <ul className="space-y-1.5">
              {expandedMonetization.supportedFeatures.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <p className="leading-relaxed pt-2 border-t" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
              {expandedMonetization.adRevenueExplanation}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold" style={{ color: 'var(--success)' }}>
              Indirect Business Income (Works Anywhere)
            </h3>
            <ul className="space-y-2">
              {expandedMonetization.indirectMethods.map((method) => (
                <li key={method} className="flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--success)' }} />
                  <span>{method}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t space-y-1.5" style={{ borderColor: 'var(--line)' }}>
              <span className="kz-section-label block">Official Policy Sources</span>
              {expandedMonetization.officialSources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border px-3 py-2 font-semibold hover:underline"
                  style={{ borderColor: 'var(--line)', background: 'var(--bg)', color: 'var(--primary)' }}
                >
                  <span className="truncate">{src.label}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 ml-2" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Honest OAuth & Demo Channel Connection Disclosures */}
      <section className="kz-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="kz-section-label">ACCOUNT LINKING · ZERO PASSWORDS, ZERO SCRAPING</span>
            <h2 className="mt-1 font-display text-lg font-semibold">
              Optional Platform Analytics Connections
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--muted)' }}>
            <Lock className="h-3.5 w-3.5" />
            <span>Official read-only OAuth planned in Milestone 3</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {state.channels.map((ch) => {
            const isDemo = ch.connectionState === 'Demo data';
            const isPlanned = ch.connectionState === 'Connection planned';
            return (
              <div
                key={ch.id}
                className="rounded-xl border p-4 flex flex-col justify-between gap-3"
                style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-semibold text-sm">
                      <PlatformIcon platform={ch.platform} className="h-4 w-4" />
                      {ch.platform}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                      style={{
                        background: isDemo ? 'var(--primary-soft)' : 'var(--surface-2)',
                        color: isDemo ? 'var(--primary)' : 'var(--muted)',
                      }}
                    >
                      {ch.connectionState}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs" style={{ color: 'var(--muted)' }}>
                    {ch.handle} · {ch.oauthPermissionsSummary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleDemoChannelConnection(ch.id)}
                  className="kz-btn kz-btn-ghost kz-btn-sm w-full"
                >
                  {isDemo ? (
                    <>
                      <Unlink className="h-3.5 w-3.5" />
                      <span>Disconnect demo</span>
                    </>
                  ) : isPlanned ? (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>Planned (OAuth)</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Preview demo data</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Figma Accuracy Note */}
      <div className="kz-card p-5 flex items-start gap-3.5">
        <Sparkles className="h-5 w-5 shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />
        <div className="space-y-1 text-xs">
          <strong className="text-sm">Eligibility information that respects where you are.</strong>
          <p className="leading-relaxed" style={{ color: 'var(--muted)' }}>
            Platform programs vary by country and change over time. Kuzavane clearly separates
            verified records from unverified countries and links directly to official policies.
          </p>
        </div>
      </div>
    </div>
  );
}
