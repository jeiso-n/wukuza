import { useMemo, useState } from 'react';
import { ExternalLink, Filter, Info } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { CARBON_FIELDS } from '../data/fieldsData';
import { ALL_PLATFORMS, COUNTRIES, getCountryByCode } from '../data/monetizationData';
import { getRecommendedSuccessStories } from '../lib/carbonEngine';
import type { SocialPlatform, SuccessStory, UserFieldId } from '../types/carbon';
import { StoryMediaHeader } from './StoryMediaHeader';

export function SuccessStoriesView() {
  const { state } = useCarbon();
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
      {/* Header */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-medium text-[#22D399]">
              Educational Examples · Prioritized for {userCountry.name} &amp; {state.activePlatform}
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6]">
              Success Stories &amp; Practical Routes
            </h1>
            <p className="text-sm leading-relaxed text-[#9CA3AF]">
              Learn how educators, animators, farmers, developers, broadcasters, and small
              businesses use different platforms. You never have to copy someone else&apos;s format
              — study the principles and apply them to your own skills.
            </p>
          </div>

          <div className="text-xs text-[#9CA3AF] space-y-1 shrink-0">
            <p className="font-medium text-[#22D399]">
              {verifiedCount} Verified Public Examples
            </p>
            <p className="text-[#F59E0B]">
              {sampleCount} Illustrative Patterns (clearly labeled)
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 border-t border-[#232B36] pt-4 text-xs text-[#9CA3AF]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
          <p>
            <span className="font-semibold text-[#F3F4F6]">Verification Standard:</span> CARBON
            never fabricates people, subscriber numbers, or earnings. Publicly verifiable channels
            carry direct links and verification dates; general workflows without a single named
            individual are marked <span className="text-[#F59E0B]">Illustrative Sample</span>.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-wrap items-center gap-3 rounded-xl border border-[#232B36] bg-[#12161C] p-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF]">
          <Filter className="h-3.5 w-3.5" />
          <span>Filter:</span>
        </div>

        <div className="inline-flex rounded-lg border border-[#232B36] bg-[#0B0E11] p-1">
          {(['all', 'Local', 'Regional', 'International'] as const).map((scope) => (
            <button
              key={scope}
              type="button"
              onClick={() => setScopeFilter(scope)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                scopeFilter === scope
                  ? 'bg-[#22D399] text-[#0B0E11]'
                  : 'text-[#9CA3AF] hover:text-[#F3F4F6]'
              }`}
            >
              {scope === 'all' ? 'All Scopes' : scope}
            </button>
          ))}
        </div>

        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          aria-label="Filter by country"
          className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-1.5 text-xs text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
        >
          <option value="all">All Countries ({COUNTRIES.length} supported)</option>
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
          className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-1.5 text-xs text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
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
          className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-1.5 text-xs text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
        >
          <option value="all">All Fields</option>
          {CARBON_FIELDS.map((f) => (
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
          className="rounded-lg border border-[#232B36] bg-[#0B0E11] px-3 py-1.5 text-xs text-[#F3F4F6] focus:border-[#22D399] focus:outline-none"
        >
          <option value="all">All Verification Types</option>
          <option value="Verified Public Example">Verified Public Example</option>
          <option value="Illustrative Sample">Illustrative Sample</option>
        </select>

        <span className="ml-auto font-mono text-xs tabular-nums text-[#6B7280]">
          Showing {filteredStories.length} of {prioritizedStories.length}
        </span>
      </section>

      {/* Stories Grid */}
      {filteredStories.length === 0 ? (
        <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-8 text-center">
          <p className="text-sm text-[#9CA3AF]">
            No examples match your current filters. Clear filters to view all verified and
            illustrative stories.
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
            className="mt-3 text-xs font-semibold text-[#22D399] hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredStories.map((story) => {
            const isVerified = story.verificationStatus === 'Verified Public Example';
            return (
              <article
                key={story.id}
                className="flex flex-col justify-between rounded-xl border border-[#232B36] bg-[#12161C] overflow-hidden"
              >
                <div>
                  <StoryMediaHeader story={story} />

                  <div className="p-5 space-y-3.5">
                    <div className="text-xs text-[#9CA3AF]">
                      {story.niche} · {story.scope}
                    </div>

                    {story.headlinePrompt && (
                      <p className="text-sm font-medium text-[#F3F4F6] leading-snug">
                        &ldquo;{story.headlinePrompt}&rdquo;
                      </p>
                    )}

                    <p className="text-xs leading-relaxed text-[#D1D5DB]">{story.knownFor}</p>

                    <div className="grid grid-cols-1 gap-3 border-t border-[#232B36] pt-3 text-xs sm:grid-cols-2">
                      <div>
                        <span className="font-semibold text-[#9CA3AF]">Content &amp; Value</span>
                        <p className="mt-0.5 text-[#D1D5DB]">{story.contentType}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-[#9CA3AF]">Skills Demonstrated</span>
                        <ul className="mt-0.5 space-y-1 text-[#D1D5DB]">
                          {story.skillsDemonstrated.slice(0, 2).map((skill) => (
                            <li key={skill}>• {skill}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="border-t border-[#232B36] pt-3 space-y-2 text-xs">
                      <div>
                        <span className="font-semibold text-[#22D399]">Beginner Takeaway: </span>
                        <span className="text-[#F3F4F6]">{story.beginnerLesson}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#38BDF8]">
                          Different skill? Try this:{' '}
                        </span>
                        <span className="text-[#9CA3AF]">{story.alternativeApproach}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#232B36] px-5 py-3 text-[11px] text-[#6B7280]">
                  <span>
                    {story.sourceLabel} · Verified {story.lastVerifiedDate}
                  </span>
                  <a
                    href={story.publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#38BDF8] hover:underline"
                  >
                    {isVerified ? 'Open public channel' : 'Official platform hub'}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Anchoring Reminder */}
      <section className="rounded-xl border border-[#22D399]/30 bg-[#12161C] p-5">
        <h2 className="font-display text-base font-bold text-[#F3F4F6]">
          You don&apos;t have to become the next Kasuku or Rico. You can become the first version of
          yourself.
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
          Learn from what others are doing, then build a direction around your own skills,
          interests, and ideas.
        </p>
      </section>
    </div>
  );
}
