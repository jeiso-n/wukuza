import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Link2,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Unlink,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import {
  ALL_PLATFORMS,
  COUNTRIES,
  getCountryByCode,
  getCountryPlatformMonetization,
} from '../data/monetizationData';
import type { NavSection, SocialPlatform } from '../types/carbon';
import { PlatformIcon } from './PlatformIcon';

interface MyPlatformsViewProps {
  onNavigate: (section: NavSection) => void;
}

export function MyPlatformsView({ onNavigate }: MyPlatformsViewProps) {
  const {
    state,
    setActivePlatform,
    addSecondaryPlatform,
    updateOnboardingProfile,
    toggleDemoChannelConnection,
  } = useCarbon();

  const [inspectCountryCode, setInspectCountryCode] = useState(state.onboarding.countryCode);
  const [expandedPlatform, setExpandedPlatform] = useState<SocialPlatform>(state.activePlatform);

  const inspectedCountry = getCountryByCode(inspectCountryCode);
  const expandedMonetization = getCountryPlatformMonetization(inspectCountryCode, expandedPlatform);

  const getAvailabilityClass = (status: string) => {
    if (status === 'Officially available') return 'text-[#22D399]';
    if (status === 'Limited features' || status === 'Indirect business model') return 'text-[#38BDF8]';
    return 'text-[#F59E0B]';
  };

  return (
    <div className="space-y-6">
      {/* Header & Country Selector */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#22D399]">
              Platform Strategy &amp; Country Eligibility
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6]">
              My Platforms &amp; Monetization Reality
            </h1>
            <p className="text-sm leading-relaxed text-[#9CA3AF]">
              Compare how all 7 platforms monetize in your country, manage your primary and
              secondary learning paths, and inspect honest OAuth/demo account linking options.
            </p>
          </div>

          <div className="min-w-[240px] space-y-1.5">
            <label className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#9CA3AF]">
              Inspect Country Rules
            </label>
            <div className="flex items-center gap-2">
              <select
                value={inspectCountryCode}
                onChange={(e) => setInspectCountryCode(e.target.value)}
                aria-label="Inspect monetization rules by country"
                className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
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
                  className="shrink-0 rounded-lg bg-[#22D399] px-3 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] cursor-pointer"
                >
                  Set mine
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Active & Secondary Learning Platforms */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
            Your Learning Platforms
          </h2>
          <span className="text-xs text-[#9CA3AF]">
            Switching or adding platforms never erases your completed lessons or assignments.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ALL_PLATFORMS.map((platform) => {
            const isAdded = state.onboarding.addedPlatforms.includes(platform);
            const isPrimary = state.onboarding.primaryPlatform === platform;
            const isActive = state.activePlatform === platform;
            const mon = getCountryPlatformMonetization(inspectCountryCode, platform);

            return (
              <div
                key={platform}
                className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'border-[#22D399] bg-[#171C23]'
                    : 'border-[#232B36] bg-[#0B0E11]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <PlatformIcon platform={platform} className="h-4 w-4 text-[#F3F4F6]" />
                      <span className="text-sm font-semibold text-[#F3F4F6]">{platform}</span>
                    </div>
                    {isPrimary && (
                      <span className="text-[11px] font-medium text-[#22D399]">Primary</span>
                    )}
                  </div>
                  <p className={`mt-2 text-xs font-medium ${getAvailabilityClass(mon.directAvailability)}`}>
                    {mon.directAvailability}
                  </p>
                  <p className="mt-1 text-[11px] text-[#6B7280]">
                    {inspectedCountry.name} · {mon.verificationStatus}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#232B36] pt-2.5">
                  {isAdded ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActivePlatform(platform);
                        onNavigate('learn');
                      }}
                      className="text-xs font-semibold text-[#22D399] hover:underline cursor-pointer"
                    >
                      {isActive ? 'Continue path →' : 'Switch & learn →'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addSecondaryPlatform(platform)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add platform
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setExpandedPlatform(platform)}
                    className="text-[11px] text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
                  >
                    Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Country Monetization Detailed Breakdown */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#38BDF8]" />
            <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
              {expandedPlatform} Monetization Breakdown in {inspectedCountry.name}
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ALL_PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setExpandedPlatform(p)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  expandedPlatform === p
                    ? 'bg-[#22D399] text-[#0B0E11]'
                    : 'bg-[#171C23] text-[#9CA3AF] hover:text-[#F3F4F6]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 border-t border-[#232B36] pt-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#9CA3AF]">
                Direct Platform Monetization
              </span>
              <span
                className={`text-xs font-semibold ${getAvailabilityClass(
                  expandedMonetization.directAvailability
                )}`}
              >
                {expandedMonetization.directAvailability}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#D1D5DB]">
              {expandedMonetization.directSummary}
            </p>
            <div>
              <p className="text-xs font-semibold text-[#F3F4F6]">Eligibility &amp; Thresholds</p>
              <ul className="mt-1.5 space-y-1.5 text-xs text-[#9CA3AF]">
                {expandedMonetization.eligibilityRequirements.map((req) => (
                  <li key={req}>• {req}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#F3F4F6]">How Payouts Work</p>
              <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                {expandedMonetization.adRevenueExplanation}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#22D399]">
              Indirect Business &amp; Client Income (Available Everywhere)
            </span>
            <ul className="space-y-2 text-xs text-[#D1D5DB]">
              {expandedMonetization.indirectMethods.map((method) => (
                <li key={method} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22D399]" />
                  <span>{method}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-[#232B36] pt-3 space-y-1.5">
              <p className="text-[11px] text-[#6B7280]">
                Verification: <span className="text-[#F3F4F6]">{expandedMonetization.verificationStatus}</span> · Last verified:{' '}
                {expandedMonetization.lastVerifiedDate}
              </p>
              <div className="flex flex-wrap gap-3">
                {expandedMonetization.officialSources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:underline"
                  >
                    {src.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Social Account Linking Architecture */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-[#22D399]" />
            <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
              Optional Social Account Connections (Honest Integration Status)
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#9CA3AF]">
            <Lock className="h-3.5 w-3.5 text-[#22D399]" />
            Official OAuth only · Zero passwords ever requested
          </span>
        </div>

        <div className="flex items-start gap-2.5 rounded-lg border border-[#232B36] bg-[#0B0E11] p-3.5 text-xs text-[#9CA3AF]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
          <p>
            In this Huawei ICT Competition prototype, no live external social accounts are linked.
            Platforms marked <span className="font-semibold text-[#22D399]">Demo data</span> show
            labeled sample analytics so you can test CARBON’s reporting views. You can toggle demo
            data off or disconnect anytime without affecting your learning progress.
          </p>
        </div>

        <div className="divide-y divide-[#232B36] border-t border-[#232B36]">
          {state.channels.map((ch) => {
            const isDemo = ch.connectionState === 'Demo data';
            const isPlanned = ch.connectionState === 'Connection planned';

            return (
              <div
                key={ch.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <PlatformIcon platform={ch.platform} className="h-4 w-4 text-[#F3F4F6]" />
                    <span className="text-sm font-semibold text-[#F3F4F6]">{ch.platform}</span>
                    <span className="font-mono text-xs text-[#6B7280]">{ch.handle}</span>
                    <span
                      className={`text-xs font-medium ${
                        isDemo
                          ? 'text-[#22D399]'
                          : isPlanned
                            ? 'text-[#6B7280]'
                            : 'text-[#38BDF8]'
                      }`}
                    >
                      · {ch.connectionState}
                    </span>
                  </div>
                  <p className="text-xs text-[#9CA3AF]">
                    <span className="text-[#D1D5DB]">Permissions:</span> {ch.oauthPermissionsSummary}
                  </p>
                  <p className="text-[11px] text-[#6B7280]">{ch.apiLimitationsNote}</p>
                </div>

                <div className="shrink-0">
                  {isPlanned ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6B7280]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      OAuth planned (M3)
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleDemoChannelConnection(ch.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        isDemo
                          ? 'border-[#232B36] bg-[#171C23] text-[#9CA3AF] hover:border-[#F87171]/60 hover:text-[#F87171]'
                          : 'border-[#22D399]/50 bg-[#22D399]/10 text-[#22D399] hover:bg-[#22D399]/20'
                      }`}
                    >
                      {isDemo ? (
                        <>
                          <Unlink className="h-3.5 w-3.5" />
                          Disconnect demo
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5" />
                          Preview demo data
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
