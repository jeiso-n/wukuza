import { ArrowRight, ArrowUpRight, Check, Plus, Search } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { computeCollaborationProgress } from '../lib/carbonEngine';
import type { NavSection } from '../types/carbon';
import { Avatar } from './Avatar';
import { EcosystemNetwork } from './EcosystemNetwork';

interface OverviewViewProps {
  onNavigate: (section: NavSection, entityId?: string) => void;
  onOpenPublishModal: () => void;
}

export function OverviewView({ onNavigate, onOpenPublishModal }: OverviewViewProps) {
  const { state, growthIndex, progression, toggleConnectProfile } = useCarbon();

  const isOwner = state.activePerspective === 'owner';
  const connectedChannels = state.channels.filter((c) => c.connectionState === 'Demo connected');
  const totalBusinessClicks = connectedChannels.reduce((s, c) => s + c.business.linkClicks, 0);
  const totalLeadsAndDownloads = connectedChannels.reduce(
    (s, c) =>
      s + c.business.qualifiedLeads + c.business.registrations + c.business.appDownloads,
    0
  );

  const recommendedProfiles = state.profiles
    .filter((p) => !p.isCurrentUser)
    .filter((p) =>
      isOwner
        ? p.roleType === 'content_creator' || p.roleType === 'dual_role'
        : p.roleType === 'product_owner' || p.roleType === 'dual_role'
    )
    .slice(0, 3);

  const openOpportunities = state.opportunities.filter((o) => o.status !== 'Matched').slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Welcome hero strip */}
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[#22D399]">
            Build it. Show it. Grow it. · {isOwner ? 'Product Owner view' : 'Content Creator view'} · Demo prototype
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#F1F5F9]">
            Turn your skills into opportunities.
          </h1>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#94A3B8]">
            {isOwner
              ? 'Welcome back, Kato. Market DukaLedger yourself using guided lessons or collaborate with creators who know how to explain your product to real customers.'
              : 'Welcome back, Kato (Creator Mode). Discover real apps and small businesses that need clear product demonstrations—build your portfolio and grow into paid product partnerships.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#2A3442] bg-[#12161C] px-4 py-2.5 text-sm font-medium text-[#F1F5F9] hover:bg-[#171D25] transition-colors whitespace-nowrap"
          >
            <Search className="h-4 w-4 text-[#94A3B8]" />
            <span>Find Collaborators</span>
          </button>
          <button
            type="button"
            onClick={onOpenPublishModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-4 py-2.5 text-sm font-semibold text-[#0B0E11] hover:bg-[#14B881] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Publish Opportunity</span>
          </button>
        </div>
      </section>

      {/* Primary visual highlight: Interactive CARBON Ecosystem Network */}
      <EcosystemNetwork
        onNavigate={onNavigate}
        opportunityCount={state.opportunities.length}
        activeCollaborationCount={state.collaborations.length}
      />

      {/* Growth & Performance Summary Strip (4 concise KPI columns, no nested cards) */}
      <section
        aria-label="Growth and performance summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#232B36] rounded-xl border border-[#232B36] bg-[#12161C]"
      >
        <div className="p-5">
          <div className="text-xs text-[#94A3B8]">CARBON Growth Index (Provisional Demo)</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#22D399]">
              {growthIndex.hasEnoughData ? `${growthIndex.totalScore}/100` : '—'}
            </span>
            <span className="text-xs text-[#94A3B8]">{growthIndex.statusLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:underline"
          >
            <span>Inspect formula & weights</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#94A3B8]">Business outcomes (Demo · 4 channels)</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F1F5F9]">
            {totalLeadsAndDownloads.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#94A3B8] tabular-nums">
            Leads, signups & downloads · {totalBusinessClicks.toLocaleString()} clicks
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#94A3B8]">Active collaborations</div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F1F5F9]">
            {state.collaborations.length}
          </div>
          <div className="mt-1 text-xs text-[#94A3B8]">
            DukaLedger Demo Series · Nile Roast Pilot
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs text-[#94A3B8]">Current progression level</div>
          <div className="mt-2 font-display text-2xl font-semibold text-[#F1F5F9]">
            {progression.currentTier.name}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progression')}
            className="mt-1 inline-flex items-center gap-1 text-xs text-[#94A3B8] hover:text-[#F1F5F9] tabular-nums"
          >
            <span>
              Level {progression.currentTier.level} · {state.completedLessonIds.length} lessons completed
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Two-column lower section: Active Collaborations + Open Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active collaborations */}
        <section className="lg:col-span-6 rounded-xl border border-[#232B36] bg-[#12161C] p-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#232B36]">
            <div>
              <h2 className="text-base font-semibold text-[#F1F5F9]">Active collaborations</h2>
              <p className="text-xs text-[#94A3B8]">
                Structured deliverables, shared milestones, and recorded results
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#22D399] hover:underline whitespace-nowrap"
            >
              <span>Open workspace</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#232B36]">
            {state.collaborations.map((collab) => {
              const progress = computeCollaborationProgress(collab);
              const owner = state.profiles.find((p) => p.id === collab.productOwnerId);
              const creator = state.profiles.find((p) => p.id === collab.contentCreatorId);
              const activeStep =
                collab.workflow.find((s) => s.status === 'active') ??
                collab.workflow[collab.workflow.length - 1];

              return (
                <div key={collab.id} className="py-4 first:pt-4 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <button
                        type="button"
                        onClick={() => onNavigate('workspace', collab.id)}
                        className="text-left text-sm font-semibold text-[#F1F5F9] hover:text-[#22D399] transition-colors"
                      >
                        {collab.title}
                      </button>
                      <div className="mt-1 text-xs text-[#94A3B8]">
                        {owner?.name} &amp; {creator?.name} · Step {activeStep.stepNumber} of{' '}
                        {progress.totalSteps}: {activeStep.title}
                      </div>
                    </div>
                    <span className="font-mono text-sm font-medium tabular-nums text-[#22D399] shrink-0">
                      {progress.deliverablePct}%
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1C232D]">
                    <div
                      className="h-full rounded-full bg-[#22D399] transition-all duration-200"
                      style={{ width: `${progress.deliverablePct}%` }}
                    />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
                    <span>
                      {progress.completedDeliverables} of {progress.totalDeliverables} deliverables done
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('workspace', collab.id)}
                      className="font-medium text-[#CBD5E1] hover:text-[#F1F5F9]"
                    >
                      Inspect progress →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Open Opportunities */}
        <section className="lg:col-span-6 rounded-xl border border-[#232B36] bg-[#12161C] p-5">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#232B36]">
            <div>
              <h2 className="text-base font-semibold text-[#F1F5F9]">Available opportunities</h2>
              <p className="text-xs text-[#94A3B8]">
                Transparent terms — paid, revenue share, skill exchange, or learning partnership
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#22D399] hover:underline whitespace-nowrap"
            >
              <span>Browse all</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#232B36]">
            {openOpportunities.map((opp) => (
              <div key={opp.id} className="py-4 first:pt-4 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('opportunities', opp.id)}
                    className="text-left text-sm font-semibold text-[#F1F5F9] hover:text-[#22D399] transition-colors"
                  >
                    {opp.title}
                  </button>
                  <span className="shrink-0 text-xs font-medium text-[#38BDF8] whitespace-nowrap">
                    {opp.compensationType}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[#94A3B8]">
                  {opp.ownerName} · {opp.ownerLocation} · {opp.preferredPlatforms.join(', ')} ·{' '}
                  {opp.experienceLevel}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1] line-clamp-2">
                  {opp.campaignObjective}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recommended Collaborators */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#232B36]">
          <div>
            <h2 className="text-base font-semibold text-[#F1F5F9]">
              Recommended collaborators for your {isOwner ? 'product' : 'creator portfolio'}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Matched by complementary skills, experience fit, and transparent collaboration terms
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#22D399] hover:underline whitespace-nowrap"
          >
            <span>Explore directory</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#232B36] pt-2">
          {recommendedProfiles.map((profile) => (
            <div key={profile.id} className="py-4 md:py-3 md:px-5 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <Avatar
                    src={profile.avatarUrl}
                    name={profile.name}
                    initials={profile.initials}
                  />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('discover', profile.id)}
                      className="text-sm font-semibold text-[#F1F5F9] hover:text-[#22D399] truncate block"
                    >
                      {profile.name}
                    </button>
                    <div className="text-xs text-[#94A3B8] truncate">
                      {profile.roleLabel} · {profile.experienceLevel}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#CBD5E1] line-clamp-3">
                  {profile.lookingFor}
                </p>
                <div className="mt-2.5 text-xs text-[#94A3B8]">
                  {profile.location} · {profile.platforms.join(', ')}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => toggleConnectProfile(profile.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    profile.connected
                      ? 'border border-[#22D399]/40 bg-[#10241E] text-[#22D399]'
                      : 'bg-[#171D25] text-[#F1F5F9] hover:bg-[#232B36]'
                  }`}
                >
                  {profile.connected && <Check className="h-3.5 w-3.5" />}
                  <span>{profile.connected ? 'Connected' : 'Connect'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('discover', profile.id)}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#F1F5F9] whitespace-nowrap transition-colors"
                >
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
