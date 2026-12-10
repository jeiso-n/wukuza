import { useMemo, useState } from 'react';
import { ExternalLink, Filter, Info } from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { KUZAVANE_FIELDS } from '../data/fieldsData';
import { ALL_PLATFORMS, COUNTRIES, getCountryByCode } from '../data/monetizationData';
import { getRecommendedSuccessStories } from '../lib/kuzavaneEngine';
import type { SocialPlatform, SuccessStory, UserFieldId } from '../types/kuzavane';
import { StoryMediaHeader } from './StoryMediaHeader';

export function SuccessStoriesView() {
  const { state } = useKuzavane();
  const userCountry = getCountryByCode(state.onboarding.countryCode);

  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'Local' | 'Regional' | 'International'>('all');
  const [platformFilter, setPlatformFilter] = useState<'all' | SocialPlatform>('all');
  const [fieldFilter, setFieldFilter] = useState<'all' | UserFieldId>('all');
  const [verificationFilter, setVerificationFilter] = useState<
    'all' | SuccessStory['verificationStatus']
  >('all');

  const prioritizedStories = useMemo(
    () =>
      getRecommendedSuccessStories(
        state.onboarding.countryCode,
        state.activePlatform,
        state.onboarding.selectedField
      ),
    [state.onboarding.countryCode, state.activePlatform, state.onboarding.selectedField]
  );

  const filteredStories = useMemo(() => {
    return prioritizedStories.filter((story) => {
      if (countryFilter !== 'all' && story.countryCode !== countryFilter) return false;
      if (scopeFilter !== 'all' && story.scope !== scopeFilter) return false;
      if (platformFilter !== 'all' && story.platform !== platformFilter) return false;
      if (fieldFilter !== 'all' && story.field !== fieldFilter) return false;
      if (verificationFilter !== 'all' && story.verificationStatus !== verificationFilter) {
        return false;
      }
      return true;
    });
  }, [prioritizedStories, countryFilter, scopeFilter, platformFilter, fieldFilter, verificationFilter]);

  const verifiedCount = prioritizedStories.filter(
    (s) => s.verificationStatus === 'Verified Public Example'
  ).length;
  const sampleCount = prioritizedStories.length - verifiedCount;

  const countriesPresent = useMemo(() => {
    const codes = Array.from(new Set(prioritizedStories.map((s) => s.countryCode)));
    return codes.map((code) => getCountryByCode(code));
  }, [prioritizedStories]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="kz-section-label">
            PRIORITIZED FOR {userCountry.name.toUpperCase()} &amp; {state.activePlatform.toUpperCase()}
          </span>
          <h1
            className="mt-2 font-display font-medium tracking-[-0.04em]"
            style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', lineHeight: 1.08 }}
          >
            Verified examples &amp; practical routes
          </h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Study how Ugandan, regional, and global creators use journalism, animation, farming,
            comedy, and software tutorials—then build around your own skill.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span
            className="rounded-full px-3 py-1"
            style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
          >
            {verifiedCount} Verified Public
          </span>
          <span
            className="rounded-full px-3 py-1"
            style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}
          >
            {sampleCount} Illustrative Samples
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <section className="kz-card p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--muted)' }}>
          <Filter className="h-3.5 w-3.5" />
          <span>Filter:</span>
        </div>

        <div
          className="inline-flex rounded-full border p-1"
          style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
        >
          {(['all', 'Local', 'Regional', 'International'] as const).map((scope) => (
            <button
              key={scope}
              type="button"
              onClick={() => setScopeFilter(scope)}
              className="rounded-full px-3 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap"
              style={{
                background: scopeFilter === scope ? 'var(--ink)' : 'transparent',
                color: scopeFilter === scope ? 'var(--bg)' : 'var(--muted)',
              }}
            >
              {scope === 'all' ? 'All Scopes' : scope}
            </button>
          ))}
        </div>

        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          aria-label="Filter by country"
          className="h-9 rounded-full border px-3 text-xs"
          style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
        >
          <option value="all">All Countries ({COUNTRIES.length})</option>
          {countriesPresent.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value as 'all' | SocialPlatform)}
          aria-label="Filter by platform"
          className="h-9 rounded-full border px-3 text-xs"
          style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
        >
          <option value="all">All Platforms</option>
          {ALL_PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={fieldFilter}
          onChange={(e) => setFieldFilter(e.target.value as 'all' | UserFieldId)}
          aria-label="Filter by field"
          className="h-9 rounded-full border px-3 text-xs"
          style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
        >
          <option value="all">All Fields</option>
          {KUZAVANE_FIELDS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>

        <select
          value={verificationFilter}
          onChange={(e) =>
            setVerificationFilter(e.target.value as 'all' | SuccessStory['verificationStatus'])
          }
          aria-label="Filter by verification status"
          className="h-9 rounded-full border px-3 text-xs"
          style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
        >
          <option value="all">All Verification Types</option>
          <option value="Verified Public Example">Verified Public Example</option>
          <option value="Illustrative Sample">Illustrative Sample</option>
        </select>

        <span className="ml-auto font-mono text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
          Showing {filteredStories.length} of {prioritizedStories.length}
        </span>
      </section>

      {/* Stories Grid */}
      {filteredStories.length === 0 ? (
        <div className="kz-card p-8 text-center">
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            No examples match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCountryFilter('all');
              setScopeFilter('all');
              setPlatformFilter('all');
              setFieldFilter('all');
              setVerificationFilter('all');
            }}
            className="mt-3 text-xs font-bold underline cursor-pointer"
            style={{ color: 'var(--primary)' }}
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredStories.map((story) => {
            const isVerified = story.verificationStatus === 'Verified Public Example';
            return (
              <article key={story.id} className="kz-card flex flex-col justify-between overflow-hidden">
                <div>
                  <StoryMediaHeader story={story} />
                  <div className="p-5 space-y-3.5">
                    <div className="text-xs font-medium" style={{ color: 'var(--muted)' }}>
                      {story.niche} · {story.scope}
                    </div>
                    {story.headlinePrompt && (
                      <p className="text-sm font-semibold leading-snug">
                        &ldquo;{story.headlinePrompt}&rdquo;
                      </p>
                    )}
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                      {story.knownFor}
                    </p>
                    <div
                      className="border-t pt-3 space-y-1.5 text-xs"
                      style={{ borderColor: 'var(--line)' }}
                    >
                      <p>
                        <strong style={{ color: 'var(--primary)' }}>Beginner takeaway: </strong>
                        {story.beginnerLesson}
                      </p>
                      <p style={{ color: 'var(--muted)' }}>
                        <strong style={{ color: 'var(--ink)' }}>Different skill? Try this: </strong>
                        {story.alternativeApproach}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 text-[11px]"
                  style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                >
                  <span>
                    {story.sourceLabel} · Verified {story.lastVerifiedDate}
                  </span>
                  <a
                    href={story.publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold hover:underline"
                    style={{ color: 'var(--primary)' }}
                  >
                    <span>{isVerified ? 'Open public channel' : 'Official platform hub'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Verification Standard Disclosure */}
      <div className="kz-card p-4 flex items-start gap-2.5 text-xs" style={{ color: 'var(--muted)' }}>
        <Info className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--primary)' }} />
        <p>
          <strong style={{ color: 'var(--ink)' }}>Verification Standard:</strong> Kuzavane never
          fabricates people, subscriber counts, or earnings. Publicly verifiable channels include
          direct links and verification dates; pattern guides are clearly marked{' '}
          <strong style={{ color: 'var(--warning)' }}>Illustrative Sample</strong>.
        </p>
      </div>
    </div>
  );
}
