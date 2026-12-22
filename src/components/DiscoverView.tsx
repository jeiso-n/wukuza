import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, MapPin, RotateCcw, Search, X } from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { KUZAVANE_FIELDS } from '../data/fieldsData';
import { fetchMindSporeRecommendations } from '../lib/backendClient';
import { filterCollaborators, type CollaboratorFilters } from '../lib/kuzavaneEngine';
import type {
  CollaboratorProfile,
  CompensationType,
  ExperienceLevel,
  SocialPlatform,
  UserFieldId,
  UserRoleType,
} from '../types/kuzavane';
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
  const { state, learningProgress, totalXp, toggleConnectProfile } = useKuzavane();
  const [filters, setFilters] = useState<CollaboratorFilters>(DEFAULT_FILTERS);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(
    initialProfileId ?? null
  );
  const [matchScores, setMatchScores] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    fetchMindSporeRecommendations({
      countryCode: state.onboarding.countryCode,
      platform: state.activePlatform,
      selectedField: state.onboarding.selectedField,
      participationPathway: state.onboarding.participationPathway || 'create',
      contentPreference: state.onboarding.contentPreference,
      equipment: state.onboarding.equipment,
      completedLessonsCount: learningProgress.completedLessons,
      totalLessonsCount: learningProgress.totalLessons,
      totalXp,
      hasSavedNiche: Boolean(state.onboarding.selectedNiche),
      manualOutcomesCount: state.manualOutcomeLogs.length,
      collaborationsCount: state.collaborations.length,
    }).then((res) => {
      if (!active || !res.ok) return;
      const scores: Record<string, number> = {};
      for (const m of res.data.collaboratorMatches) {
        scores[m.id] = m.matchScorePct;
      }
      setMatchScores(scores);
    });
    return () => {
      active = false;
    };
  }, [
    state.onboarding.countryCode,
    state.activePlatform,
    state.onboarding.selectedField,
    state.onboarding.participationPathway,
    state.onboarding.contentPreference,
    state.onboarding.equipment,
    state.onboarding.selectedNiche,
    state.manualOutcomeLogs.length,
    state.collaborations.length,
    learningProgress.completedLessons,
    learningProgress.totalLessons,
    totalXp,
  ]);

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
    <div className="space-y-5">
      {/* Filter Bar */}
      <section aria-label="Filter collaborators" className="kz-card p-4 space-y-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex h-11 flex-1 max-w-md items-center gap-2.5 rounded-xl border px-3.5"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)' }}
          >
            <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--muted)' }} />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Search skills, fields, locations, or names..."
              aria-label="Search collaborators"
              className="w-full bg-transparent text-sm"
              style={{ color: 'var(--ink)' }}
            />
          </div>

          <div className="inline-flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All members' },
                { id: 'product_owner', label: 'Skill & Product Owners' },
                { id: 'content_creator', label: 'Creators & Editors' },
                { id: 'dual_role', label: 'Both Roles' },
              ] as { id: 'all' | UserRoleType; label: string }[]
            ).map((tab) => {
              const active = filters.roleType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, roleType: tab.id }))}
                  className="rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--primary)' : 'var(--line)',
                    background: active ? 'var(--primary-soft)' : 'var(--bg)',
                    color: active ? 'var(--primary)' : 'var(--muted)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <select
            aria-label="Field or category"
            value={filters.field ?? 'all'}
            onChange={(e) =>
              setFilters((f) => ({ ...f, field: e.target.value as 'all' | UserFieldId }))
            }
            className="h-10 rounded-xl border px-3 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <option value="all">All fields</option>
            {KUZAVANE_FIELDS.map((field) => (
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
            className="h-10 rounded-xl border px-3 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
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
            className="h-10 rounded-xl border px-3 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <option value="all">All platforms</option>
            {PLATFORMS.map((pl) => (
              <option key={pl} value={pl}>
                {pl}
              </option>
            ))}
          </select>

          <select
            aria-label="Collaboration terms"
            value={filters.interest}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                interest: e.target.value as CollaboratorFilters['interest'],
              }))
            }
            className="h-10 rounded-xl border px-3 text-xs"
            style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <option value="all">All collaboration terms</option>
            {INTERESTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <div className="flex items-center justify-between gap-2 px-1 text-xs font-mono" style={{ color: 'var(--muted)' }}>
            <span>
              {filtered.length} / {state.profiles.length} shown
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1 font-sans font-semibold underline cursor-pointer"
                style={{ color: 'var(--primary)' }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Figma People Grid */}
      {filtered.length === 0 ? (
        <div className="kz-card p-8 text-center">
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            No collaborators match your filters.
          </p>
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="mt-3 text-xs font-bold underline cursor-pointer"
            style={{ color: 'var(--primary)' }}
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((person) => (
            <article key={person.id} className="kz-card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Avatar
                    name={person.name}
                    initials={person.initials}
                    avatarUrl={person.avatarUrl}
                    size="md"
                  />
                  <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--muted)' }}>
                    <MapPin className="h-3 w-3" />
                    {person.location}
                  </span>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold truncate">{person.name}</h3>
                  {matchScores[person.id] !== undefined && (
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold"
                      style={{ background: 'var(--primary-soft)', color: 'var(--accent)' }}
                    >
                      MindSpore {matchScores[person.id]}%
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>
                  {person.roleLabel} · {person.experienceLevel}
                </p>
                <p className="mt-2 text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--muted)' }}>
                  {person.bio}
                </p>

                {person.serviceRateNote && (
                  <p
                    className="mt-2.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium"
                    style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                  >
                    {person.serviceRateNote}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {person.skills.slice(0, 3).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border px-2.5 py-0.5 text-[10px]"
                      style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setSelectedProfileId(person.id)}
                  className="text-xs font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--muted)' }}
                >
                  View details
                </button>
                <button
                  type="button"
                  onClick={() => toggleConnectProfile(person.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold cursor-pointer"
                  style={{ color: person.connected ? 'var(--success)' : 'var(--primary)' }}
                >
                  {person.connected ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Connected</span>
                    </>
                  ) : (
                    <>
                      <span>Connect</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="kz-card max-w-lg w-full p-6 space-y-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar
                  name={selectedProfile.name}
                  initials={selectedProfile.initials}
                  avatarUrl={selectedProfile.avatarUrl}
                  size="lg"
                />
                <div>
                  <h3 className="font-display text-lg font-semibold">{selectedProfile.name}</h3>
                  <p className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>
                    {selectedProfile.headline}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    {selectedProfile.location} · {selectedProfile.experienceLevel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProfileId(null)}
                aria-label="Close profile details"
                className="kz-icon-btn h-8 w-8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              {selectedProfile.bio}
            </p>

            <div className="rounded-xl border p-3.5 text-xs space-y-1.5" style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}>
              <p>
                <strong>Looking for: </strong>
                <span style={{ color: 'var(--muted)' }}>{selectedProfile.lookingFor}</span>
              </p>
              <p>
                <strong>Portfolio highlight: </strong>
                <span style={{ color: 'var(--muted)' }}>{selectedProfile.portfolioHighlight}</span>
              </p>
              <p>
                <strong>Verified outcomes: </strong>
                <span style={{ color: 'var(--success)' }}>{selectedProfile.metrics.verifiedOutcomes}</span>
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedProfileId(null)}
                className="kz-btn kz-btn-ghost kz-btn-sm"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => toggleConnectProfile(selectedProfile.id)}
                className="kz-btn kz-btn-sm"
              >
                {selectedProfile.connected ? 'Disconnect' : 'Save connection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
