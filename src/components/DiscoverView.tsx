import { useEffect, useMemo, useState } from 'react';
import { Check, MapPin, RotateCcw, Search, X } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { CARBON_FIELDS } from '../data/fieldsData';
import { filterCollaborators, type CollaboratorFilters } from '../lib/carbonEngine';
import type {
  CollaboratorProfile,
  CompensationType,
  ExperienceLevel,
  SocialPlatform,
  UserFieldId,
  UserRoleType,
} from '../types/carbon';
import { Avatar } from './Avatar';

interface DiscoverViewProps {
  initialProfileId?: string;
}

const DEFAULT_FILTERS: CollaboratorFilters = {
  query: '',
  roleType: 'all',
  experienceLevel: 'all',
  platform: 'all',
  interest: 'all',
  field: 'all',
};

const PLATFORMS: SocialPlatform[] = ['YouTube', 'TikTok', 'Instagram', 'Facebook', 'LinkedIn', 'X', 'Pinterest'];
const LEVELS: ExperienceLevel[] = ['Beginner', 'Developing', 'Intermediate', 'Advanced'];
const INTERESTS: CompensationType[] = [
  'Paid collaboration',
  'Revenue sharing',
  'Skill exchange',
  'Learning partnership',
];

export function DiscoverView({ initialProfileId }: DiscoverViewProps) {
  const { state, toggleConnectProfile } = useCarbon();
  const [filters, setFilters] = useState<CollaboratorFilters>(DEFAULT_FILTERS);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(
    initialProfileId ?? null
  );

  useEffect(() => {
    if (initialProfileId) {
      setSelectedProfileId(initialProfileId);
    }
  }, [initialProfileId]);

  const filtered = useMemo(
    () => filterCollaborators(state.profiles, filters),
    [state.profiles, filters]
  );

  const selectedProfile: CollaboratorProfile | null = useMemo(
    () => state.profiles.find((p) => p.id === selectedProfileId) ?? null,
    [state.profiles, selectedProfileId]
  );

  const hasActiveFilters =
    filters.query !== '' ||
    filters.roleType !== 'all' ||
    filters.experienceLevel !== 'all' ||
    filters.platform !== 'all' ||
    filters.interest !== 'all' ||
    (filters.field ?? 'all') !== 'all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[#F1F5F9]">Skilled Professionals &amp; Collaborators</h2>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Browse optional video editors, videographers, designers, marketers, and builders matched by skills, platform, and clear service or collaboration terms.
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-[#94A3B8]">
          Showing {filtered.length} of {state.profiles.length} sample profiles
        </div>
      </div>

      {/* Filter Bar */}
      <section
        aria-label="Filter collaborators"
        className="rounded-xl border border-[#232B36] bg-[#12161C] p-4 space-y-4"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Search skills, products, locations, or names..."
              aria-label="Search collaborators"
              className="w-full rounded-lg border border-[#232B36] bg-[#0B0E11] py-2 pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:border-[#22D399] focus:outline-none"
            />
          </div>

          {/* Role segmented tabs */}
          <div
            role="group"
            aria-label="Filter by role type"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#232B36] bg-[#0B0E11] p-1"
          >
            {(
              [
                { id: 'all', label: 'All members' },
                { id: 'product_owner', label: 'Product & Skill Owners' },
                { id: 'content_creator', label: 'Creators & Marketers' },
                { id: 'dual_role', label: 'Both Roles' },
              ] as { id: 'all' | UserRoleType; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, roleType: tab.id }))}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  filters.roleType === tab.id
                    ? 'bg-[#171D25] text-[#22D399]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
          <select
            aria-label="Field or category"
            value={filters.field ?? 'all'}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                field: e.target.value as 'all' | UserFieldId,
              }))
            }
            className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#22D399] focus:outline-none"
          >
            <option value="all">All fields</option>
            {CARBON_FIELDS.map((field) => (
              <option key={field.id} value={field.id}>
                {field.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Experience level"
            value={filters.experienceLevel}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                experienceLevel: e.target.value as CollaboratorFilters['experienceLevel'],
              }))
            }
            className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#22D399] focus:outline-none"
          >
            <option value="all">All experience levels</option>
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>

          <select
            aria-label="Preferred social platform"
            value={filters.platform}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                platform: e.target.value as CollaboratorFilters['platform'],
              }))
            }
            className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#22D399] focus:outline-none"
          >
            <option value="all">All social platforms</option>
            {PLATFORMS.map((pl) => (
              <option key={pl} value={pl}>
                {pl}
              </option>
            ))}
          </select>

          <select
            aria-label="Collaboration arrangement interest"
            value={filters.interest}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                interest: e.target.value as CollaboratorFilters['interest'],
              }))
            }
            className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-2 text-xs text-[#E2E8F0] focus:border-[#22D399] focus:outline-none"
          >
            <option value="all">All collaboration terms</option>
            {INTERESTS.map((int) => (
              <option key={int} value={int}>
                {int}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#232B36] bg-[#171D25] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-[#F1F5F9] whitespace-nowrap transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Results Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#232B36] bg-[#12161C] px-6 py-12 text-center">
          <h2 className="text-base font-semibold text-[#F1F5F9]">No matching collaborators found</h2>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Try broadening your search terms, platform, or experience level filter.
          </p>
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-4 py-2 text-sm font-semibold text-[#0B0E11] hover:bg-[#14B881] transition-colors"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((profile) => (
            <article
              key={profile.id}
              className="flex flex-col justify-between rounded-xl border border-[#232B36] bg-[#12161C] p-5 hover:border-[#323D4C] transition-colors"
            >
              <div>
                <div className="flex items-start gap-3.5">
                  <Avatar
                    src={profile.avatarUrl}
                    name={profile.name}
                    initials={profile.initials}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold text-[#F1F5F9] truncate">
                        {profile.name}
                      </h2>
                      {profile.isCurrentUser && (
                        <span className="text-xs font-medium text-[#22D399] shrink-0">You</span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-[#94A3B8]">
                      {profile.roleLabel} · {profile.experienceLevel}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-xs text-[#94A3B8]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{profile.location}</span>
                    </div>
                  </div>
                </div>

                <p className="mt-3.5 text-sm font-medium text-[#E2E8F0]">{profile.headline}</p>

                <div className="mt-3 space-y-2 text-xs">
                  <div>
                    <span className="text-[#94A3B8]">Skills: </span>
                    <span className="text-[#CBD5E1]">{profile.skills.join(' · ')}</span>
                  </div>
                  <div>
                    <span className="text-[#94A3B8]">Platforms: </span>
                    <span className="text-[#38BDF8]">{profile.platforms.join(' · ')}</span>
                  </div>
                  <div>
                    <span className="text-[#94A3B8]">Looking for: </span>
                    <span className="text-[#CBD5E1] line-clamp-2">{profile.lookingFor}</span>
                  </div>
                  {profile.serviceRateNote && (
                    <div>
                      <span className="text-[#94A3B8]">Optional service rate: </span>
                      <span className="font-mono text-[#22D399]">{profile.serviceRateNote}</span>
                    </div>
                  )}
                </div>

                {/* Metrics row */}
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#232B36] pt-3 text-xs">
                  <div>
                    <div className="text-[#94A3B8]">Delivery reliability</div>
                    <div className="mt-0.5 font-mono font-semibold tabular-nums text-[#F1F5F9]">
                      {profile.metrics.reliabilityRate}% · {profile.metrics.completedCollabs} collabs
                    </div>
                  </div>
                  <div>
                    <div className="text-[#94A3B8]">Recorded outcome</div>
                    <div className="mt-0.5 font-mono font-medium tabular-nums text-[#22D399] truncate">
                      {profile.metrics.verifiedOutcomes}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2.5 pt-3 border-t border-[#232B36]">
                {!profile.isCurrentUser && (
                  <button
                    type="button"
                    onClick={() => toggleConnectProfile(profile.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      profile.connected
                        ? 'border border-[#22D399]/40 bg-[#10241E] text-[#22D399]'
                        : 'bg-[#22D399] text-[#0B0E11] hover:bg-[#14B881]'
                    }`}
                  >
                    {profile.connected && <Check className="h-3.5 w-3.5" />}
                    <span>{profile.connected ? 'Connected' : 'Connect'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedProfileId(profile.id)}
                  className="flex-1 rounded-lg border border-[#2A3442] bg-[#171D25] px-3.5 py-2 text-xs font-medium text-[#F1F5F9] hover:bg-[#232B36] whitespace-nowrap transition-colors"
                >
                  View Profile
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Profile Detail Slide-Over Drawer */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/65"
            aria-hidden="true"
            onClick={() => setSelectedProfileId(null)}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedProfile.name} profile details`}
            className="relative z-10 flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-[#232B36] bg-[#12161C] p-6"
          >
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Avatar
                    src={selectedProfile.avatarUrl}
                    name={selectedProfile.name}
                    initials={selectedProfile.initials}
                    size="lg"
                  />
                  <div>
                    <h2 className="text-xl font-bold text-[#F1F5F9]">{selectedProfile.name}</h2>
                    <div className="mt-0.5 text-sm text-[#94A3B8]">
                      {selectedProfile.roleLabel} · {selectedProfile.experienceLevel}
                    </div>
                    <div className="mt-1 text-xs text-[#94A3B8]">
                      {selectedProfile.location} · Sample demo profile
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProfileId(null)}
                  aria-label="Close profile drawer"
                  className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#171D25] hover:text-[#F1F5F9]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[#CBD5E1]">{selectedProfile.bio}</p>

              <div className="grid grid-cols-3 divide-x divide-[#232B36] rounded-lg border border-[#232B36] bg-[#0B0E11] py-3.5 text-center">
                <div className="px-2">
                  <div className="font-mono text-base font-semibold tabular-nums text-[#F1F5F9]">
                    {selectedProfile.metrics.completedCollabs}
                  </div>
                  <div className="mt-0.5 text-xs text-[#94A3B8]">Collaborations</div>
                </div>
                <div className="px-2">
                  <div className="font-mono text-base font-semibold tabular-nums text-[#22D399]">
                    {selectedProfile.metrics.reliabilityRate}%
                  </div>
                  <div className="mt-0.5 text-xs text-[#94A3B8]">Reliability</div>
                </div>
                <div className="px-2">
                  <div className="font-mono text-base font-semibold tabular-nums text-[#38BDF8]">
                    {selectedProfile.metrics.avgEngagementRate}
                  </div>
                  <div className="mt-0.5 text-xs text-[#94A3B8]">Avg engagement</div>
                </div>
              </div>

              <div className="space-y-4 border-t border-[#232B36] pt-4 text-sm">
                <div>
                  <div className="text-xs font-medium text-[#94A3B8]">Products or services</div>
                  <div className="mt-1 text-[#F1F5F9]">
                    {selectedProfile.productsOrServices.join(' · ')}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-[#94A3B8]">Core skills</div>
                  <div className="mt-1 text-[#CBD5E1]">{selectedProfile.skills.join(' · ')}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-[#94A3B8]">Active social channels</div>
                  <div className="mt-1 text-[#38BDF8]">{selectedProfile.platforms.join(' · ')}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-[#94A3B8]">
                    Open collaboration terms
                  </div>
                  <div className="mt-1 text-[#CBD5E1]">
                    {selectedProfile.collaborationInterests.join(' · ')}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-[#94A3B8]">Portfolio proof (Demo)</div>
                  <div className="mt-1 text-[#E2E8F0]">{selectedProfile.portfolioHighlight}</div>
                </div>
                {selectedProfile.serviceRateNote && (
                  <div>
                    <div className="text-xs font-medium text-[#94A3B8]">Optional service rate (Demo)</div>
                    <div className="mt-1 font-mono text-[#22D399]">{selectedProfile.serviceRateNote}</div>
                  </div>
                )}
                <div>
                  <div className="text-xs font-medium text-[#94A3B8]">What they are looking for</div>
                  <p className="mt-1 leading-relaxed text-[#CBD5E1]">{selectedProfile.lookingFor}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-[#232B36] pt-4">
              {!selectedProfile.isCurrentUser && (
                <button
                  type="button"
                  onClick={() => toggleConnectProfile(selectedProfile.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                    selectedProfile.connected
                      ? 'border border-[#22D399]/40 bg-[#10241E] text-[#22D399]'
                      : 'bg-[#22D399] text-[#0B0E11] hover:bg-[#14B881]'
                  }`}
                >
                  {selectedProfile.connected && <Check className="h-4 w-4" />}
                  <span>
                    {selectedProfile.connected ? 'Connected in Demo' : 'Connect to Collaborate'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedProfileId(null)}
                className="rounded-lg border border-[#2A3442] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] hover:bg-[#171D25]"
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
