import { useMemo, useState } from 'react';
import { Award, ExternalLink, Filter, Info, ShieldCheck } from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { ALL_PLATFORMS, getCountryByCode } from '../data/monetizationData';
import { getRecommendedSuccessStories } from '../lib/carbonEngine';
import type { SocialPlatform, SuccessStory } from '../types/carbon';
import { PlatformIcon } from './PlatformIcon';

export function SuccessStoriesView() {
  const { state } = useCarbon();
  const country = getCountryByCode(state.onboarding.countryCode);

  const [scopeFilter, setScopeFilter] = useState<'all' | 'Local' | 'Regional' | 'International'>('all');
  const [platformFilter, setPlatformFilter] = useState<'all' | SocialPlatform>('all');
  const [verificationFilter, setVerificationFilter] = useState<
    'all' | SuccessStory['verificationStatus']
  >('all');

  const prioritizedStories = useMemo(
    () => getRecommendedSuccessStories(state.onboarding.countryCode, state.activePlatform),
    [state.onboarding.countryCode, state.activePlatform]
  );

  const filteredStories = useMemo(() => {
    return prioritizedStories.filter((story) => {
      if (scopeFilter !== 'all' && story.scope !== scopeFilter) return false;
      if (platformFilter !== 'all' && story.platform !== platformFilter) return false;
      if (verificationFilter !== 'all' && story.verificationStatus !== verificationFilter) {
        return false;
      }
      return true;
    });
  }, [prioritizedStories, scopeFilter, platformFilter, verificationFilter]);

  const verifiedCount = prioritizedStories.filter(
    (s) => s.verificationStatus === 'Verified Public Example'
  ).length;
  const sampleCount = prioritizedStories.length - verifiedCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#22D399]">
              Real-World Inspiration · Prioritized for {country.name}
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6]">
              Success Stories &amp; Practical Patterns
            </h1>
            <p className="text-sm leading-relaxed text-[#9CA3AF]">
              Study how real creators, farmers, entertainers, and faceless educators use social
              platforms professionally. Examples closest to {country.name} and {state.activePlatform}{' '}
              appear first.
            </p>
          </div>

          <div className="text-xs text-[#9CA3AF] space-y-1 shrink-0">
            <p className="font-medium text-[#22D399]">
              {verifiedCount} Verified Public Examples (clickable channels)
            </p>
            <p className="text-[#F59E0B]">
              {sampleCount} Illustrative Samples (clearly labeled educational patterns)
            </p>
          </div>
        </div>

        {/* Strict Honesty Disclosure */}
        <div className="mt-4 flex items-start gap-2.5 border-t border-[#232B36] pt-4 text-xs text-[#9CA3AF]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
          <p>
            <span className="font-semibold text-[#F3F4F6]">Integrity Standard:</span> CARBON never
            invents people, fake earnings, or fabricated subscriber counts. Real public channels are
            labeled <span className="text-[#22D399]">Verified Public Example</span> with direct
            channel URLs. General workflow patterns are explicitly labeled{' '}
            <span className="text-[#F59E0B]">Illustrative Sample</span>.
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
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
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
            No examples match your current filters. Reset filters to view all verified and
            illustrative stories.
          </p>
          <button
            type="button"
            onClick={() => {
              setScopeFilter('all');
              setPlatformFilter('all');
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
                className="flex flex-col justify-between rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <PlatformIcon
                          platform={story.platform}
                          className="h-4 w-4 text-[#38BDF8]"
                        />
                        <h2 className="font-display text-base font-bold text-[#F3F4F6]">
                          {story.name}
                        </h2>
                      </div>
                      <p className="mt-1 text-xs text-[#9CA3AF]">
                        {story.countryName} · {story.scope} · {story.platform} · {story.niche}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 shrink-0 text-xs font-semibold ${
                        isVerified ? 'text-[#22D399]' : 'text-[#F59E0B]'
                      }`}
                    >
                      {isVerified ? (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Award className="h-3.5 w-3.5" />
                      )}
                      {story.verificationStatus}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-[#D1D5DB]">{story.knownFor}</p>

                  <div className="grid grid-cols-1 gap-2.5 border-t border-[#232B36] pt-3 text-xs sm:grid-cols-2">
                    <div>
                      <span className="font-semibold text-[#9CA3AF]">Content Format:</span>
                      <p className="mt-0.5 text-[#D1D5DB]">{story.contentType}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-[#9CA3AF]">Professional Use:</span>
                      <p className="mt-0.5 text-[#D1D5DB]">{story.professionalUse}</p>
                    </div>
                  </div>

                  <div className="border-t border-[#232B36] pt-3">
                    <p className="text-xs font-semibold text-[#22D399]">Beginner Takeaway</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#F3F4F6]">
                      {story.beginnerLesson}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#232B36] pt-3 text-[11px] text-[#6B7280]">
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
    </div>
  );
}
