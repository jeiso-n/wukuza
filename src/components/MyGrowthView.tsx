import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe,
  Link2,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useCarbon } from '../context/CarbonContext';
import { getFieldById } from '../data/fieldsData';
import { ALL_PLATFORMS, getCountryByCode, getCountryPlatformMonetization } from '../data/monetizationData';
import { getRecommendedSuccessStories } from '../lib/carbonEngine';
import type { NavSection, SocialPlatform } from '../types/carbon';
import { PlatformIcon } from './PlatformIcon';

interface MyGrowthViewProps {
  onNavigate: (section: NavSection) => void;
  onContinueLearning: (levelId?: string, lessonId?: string) => void;
}

export function MyGrowthView({ onNavigate, onContinueLearning }: MyGrowthViewProps) {
  const { state, learningProgress, setActivePlatform, addSecondaryPlatform } = useCarbon();
  const [showAddPlatform, setShowAddPlatform] = useState(false);

  const country = getCountryByCode(state.onboarding.countryCode);
  const field = getFieldById(state.onboarding.selectedField);
  const monetization = getCountryPlatformMonetization(
    state.onboarding.countryCode,
    state.activePlatform
  );
  const recommendedStories = getRecommendedSuccessStories(
    state.onboarding.countryCode,
    state.activePlatform,
    state.onboarding.selectedField
  ).slice(0, 2);

  const activeChannel = state.channels.find((c) => c.platform === state.activePlatform);
  const remainingPlatforms = ALL_PLATFORMS.filter(
    (p) => !state.onboarding.addedPlatforms.includes(p)
  );

  const manualTotals = state.manualOutcomeLogs.reduce(
    (acc, log) => ({
      clicks: acc.clicks + log.linkClicks,
      inquiries: acc.inquiries + log.inquiries,
      leads: acc.leads + log.leads,
      sales: acc.sales + log.sales,
    }),
    { clicks: 0, inquiries: 0, leads: 0, sales: 0 }
  );

  const availabilityColor =
    monetization.directAvailability === 'Officially available'
      ? 'text-[#22D399]'
      : monetization.directAvailability === 'Limited features' ||
          monetization.directAvailability === 'Indirect business model'
        ? 'text-[#38BDF8]'
        : 'text-[#F59E0B]';

  const nextLessonTarget = learningProgress.nextLesson;
  const currentAssignment = learningProgress.currentLevel.practicalAssignment;
  const currentAssignmentSaved =
    (state.assignmentResponses[currentAssignment.id] ?? '').trim().length >= 10;

  return (
    <div className="space-y-6">
      {/* Personalized Hero & Platform Switcher */}
      <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#22D399]">
              {country.name} · {state.activePlatform} · {field.shortLabel}
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
              Welcome back, {state.onboarding.displayName || 'Learner'}
            </h1>
            <p className="text-sm leading-relaxed text-[#9CA3AF]">
              Goal: <span className="text-[#F3F4F6]">{state.onboarding.mainObjective}</span>.
              Complete your next interactive roadmap stage to turn your skills into visibility and
              real opportunities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onContinueLearning(
                  nextLessonTarget?.level.id ?? learningProgress.currentLevel.id,
                  nextLessonTarget?.lesson.id
                )
              }
              className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-5 py-2.5 text-sm font-semibold text-[#0B0E11] transition-colors hover:bg-[#1EC18B] cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              Continue learning
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Multi-platform switcher */}
        <div className="mt-6 border-t border-[#232B36] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B7280] mr-1">
                Your platforms:
              </span>
              {state.onboarding.addedPlatforms.map((platform) => {
                const isActive = platform === state.activePlatform;
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => setActivePlatform(platform)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#22D399] bg-[#22D399]/10 text-[#22D399]'
                        : 'border-[#232B36] bg-[#171C23] text-[#9CA3AF] hover:border-[#374151] hover:text-[#F3F4F6]'
                    }`}
                  >
                    <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
                    {platform}
                    {platform === state.onboarding.primaryPlatform && (
                      <span className="text-[10px] opacity-75">· Primary</span>
                    )}
                  </button>
                );
              })}

              {remainingPlatforms.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAddPlatform((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#374151] px-3 py-1.5 text-xs font-medium text-[#9CA3AF] transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add another platform
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="text-xs font-medium text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
            >
              Change country or equipment →
            </button>
          </div>

          {showAddPlatform && remainingPlatforms.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#232B36] bg-[#0B0E11] p-3">
              <span className="text-xs text-[#9CA3AF] mr-1">
                Add a platform (your existing {state.activePlatform} progress is preserved):
              </span>
              {remainingPlatforms.map((platform) => (
                <button
                  key={platform}
                  type="button"
                  onClick={() => {
                    addSecondaryPlatform(platform);
                    setShowAddPlatform(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#232B36] bg-[#171C23] px-2.5 py-1 text-xs font-medium text-[#F3F4F6] hover:border-[#22D399] hover:text-[#22D399] cursor-pointer"
                >
                  <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
                  {platform}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Top KPI Summary Strip — 4 Equal Columns */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#9CA3AF]">
            <span>{state.activePlatform} Path Progress</span>
            <BookOpen className="h-4 w-4 text-[#22D399]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-[#F3F4F6]">
              {learningProgress.completionPct}%
            </span>
            <span className="text-xs text-[#9CA3AF]">
              Level {learningProgress.currentLevel.levelNumber} of {learningProgress.levels.length}
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#232B36]">
            <div
              className="h-full rounded-full bg-[#22D399] transition-all"
              style={{ width: `${learningProgress.completionPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#9CA3AF]">
            <span>Direct Monetization ({country.code})</span>
            <Globe className="h-4 w-4 text-[#38BDF8]" />
          </div>
          <div className={`mt-2 text-base font-semibold ${availabilityColor}`}>
            {monetization.directAvailability}
          </div>
          <p className="mt-1.5 text-xs text-[#9CA3AF]">
            {monetization.verificationStatus} · {monetization.lastVerifiedDate}
          </p>
        </div>

        <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#9CA3AF]">
            <span>Account Link Status</span>
            <Link2 className="h-4 w-4 text-[#9CA3AF]" />
          </div>
          <div className="mt-2 text-base font-semibold text-[#F3F4F6]">
            {activeChannel?.connectionState ?? 'Not connected'}
          </div>
          <p className="mt-1.5 text-xs text-[#9CA3AF]">
            {activeChannel?.connectionState === 'Demo data'
              ? 'Previewing sample metrics (no live OAuth)'
              : 'Optional — learning works fully without linking'}
          </p>
        </div>

        <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#9CA3AF]">
            <span>Logged Business Outcomes</span>
            <TrendingUp className="h-4 w-4 text-[#22D399]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-[#F3F4F6]">
              {manualTotals.inquiries + manualTotals.leads + manualTotals.sales}
            </span>
            <span className="text-xs text-[#9CA3AF]">real actions logged</span>
          </div>
          <p className="mt-1.5 text-xs text-[#9CA3AF]">
            {manualTotals.clicks} clicks · {manualTotals.inquiries} inquiries · {manualTotals.sales}{' '}
            sales
          </p>
        </div>
      </section>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Primary Column (7 cols): Next Lesson + Current Assignment + Monetization Reality */}
        <div className="space-y-6 lg:col-span-7">
          {/* Next Recommended Lesson & Practical Assignment */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#22D399]">
                  Up Next · Level {learningProgress.currentLevel.levelNumber}
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold text-[#F3F4F6]">
                  {learningProgress.currentLevel.title}
                </h2>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#9CA3AF]">
                {learningProgress.completedLessons}/{learningProgress.totalLessons} lessons ·{' '}
                {learningProgress.completedAssignments}/{learningProgress.levels.length} assignments
              </span>
            </div>

            {nextLessonTarget ? (
              <div className="mt-4 border-t border-[#232B36] pt-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[#F3F4F6]">
                      {nextLessonTarget.lesson.title}
                    </div>
                    <p className="text-xs leading-relaxed text-[#9CA3AF]">
                      {nextLessonTarget.lesson.summary}
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      Est. {nextLessonTarget.lesson.durationMinutes} min ·{' '}
                      {nextLessonTarget.lesson.checklist.length} action checklist items
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onContinueLearning(nextLessonTarget.level.id, nextLessonTarget.lesson.id)
                    }
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] cursor-pointer"
                  >
                    Open lesson
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex items-center gap-2 border-t border-[#232B36] pt-4 text-sm text-[#22D399]">
                <CheckCircle2 className="h-4 w-4" />
                You completed all lessons in your {state.activePlatform} path!
              </div>
            )}

            {/* Current Practical Assignment */}
            <div className="mt-4 border-t border-[#232B36] pt-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-[#38BDF8]">
                    Practical Assignment · {currentAssignmentSaved ? 'Saved' : 'Action needed'}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#F3F4F6]">
                    {currentAssignment.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9CA3AF]">{currentAssignment.prompt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onContinueLearning(learningProgress.currentLevel.id)}
                  className="shrink-0 text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
                >
                  {currentAssignmentSaved ? 'Review submission →' : 'Complete assignment →'}
                </button>
              </div>
            </div>
          </section>

          {/* Country-Specific Monetization Reality */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#22D399]" />
                <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                  How {state.activePlatform} Monetization Works in {country.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('platforms')}
                className="text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
              >
                Compare all 7 platforms →
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border-t border-[#232B36] pt-3">
                <p className="text-xs font-medium uppercase tracking-[0.1em] text-[#9CA3AF]">
                  Direct Platform Payouts
                </p>
                <p className={`mt-1 text-sm font-semibold ${availabilityColor}`}>
                  {monetization.directAvailability}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                  {monetization.directSummary}
                </p>
              </div>

              <div className="border-t border-[#232B36] pt-3">
                <p className="text-xs font-medium uppercase tracking-[0.1em] text-[#9CA3AF]">
                  Indirect Income Paths (Available Worldwide)
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-[#D1D5DB]">
                  {monetization.indirectMethods.slice(0, 3).map((method) => (
                    <li key={method} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#22D399]" />
                      <span>{method}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#232B36] pt-3 text-xs text-[#6B7280]">
              <span>
                Status: {monetization.verificationStatus} · Verified: {monetization.lastVerifiedDate}
              </span>
              {monetization.officialSources[0] && (
                <a
                  href={monetization.officialSources[0].url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#9CA3AF] hover:text-[#F3F4F6]"
                >
                  Official policy source
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </section>
        </div>

        {/* Secondary Column (5 cols): Active Niche, Local Stories, Analytics & Optional Experts */}
        <div className="space-y-6 lg:col-span-5">
          {/* Active Niche Direction */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#38BDF8]" />
                <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Your Niche Direction
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('niche')}
                className="text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
              >
                {state.onboarding.selectedNiche ? 'Refine niche →' : 'Start workshop →'}
              </button>
            </div>

            {state.onboarding.selectedNiche ? (
              <div className="mt-3 space-y-1.5 border-t border-[#232B36] pt-3">
                <div className="text-sm font-semibold text-[#F3F4F6]">
                  {state.onboarding.selectedNiche.title}
                </div>
                <p className="text-xs leading-relaxed text-[#9CA3AF]">
                  {state.onboarding.selectedNiche.angle}
                </p>
                <p className="text-xs text-[#6B7280]">
                  Target audience: {state.onboarding.selectedNiche.audience}
                </p>
              </div>
            ) : (
              <div className="mt-3 border-t border-[#232B36] pt-3">
                <p className="text-xs leading-relaxed text-[#9CA3AF]">
                  Not sure what to post yet? Use CARBON’s guided Niche Workshop to turn your real
                  skills, work, or interests into a clear, realistic topic direction.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('niche')}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D399] hover:underline cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Discover your niche
                </button>
              </div>
            )}
          </section>

          {/* Local & Relevant Success Stories */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#22D399]" />
                <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Real Examples to Learn From
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('stories')}
                className="text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
              >
                Browse all →
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#232B36] border-t border-[#232B36]">
              {recommendedStories.map((story) => (
                <div key={story.id} className="py-3 first:pt-3 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F3F4F6]">{story.name}</span>
                    <span
                      className={`text-[11px] font-medium ${
                        story.verificationStatus === 'Verified Public Example'
                          ? 'text-[#22D399]'
                          : 'text-[#F59E0B]'
                      }`}
                    >
                      {story.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    {story.countryName} · {story.platform} · {story.niche}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">
                    Takeaway: {story.beginnerLesson}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Attention vs. Business Snapshot + Optional Expert Support */}
          <section className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#38BDF8]" />
                <h2 className="font-display text-base font-semibold text-[#F3F4F6]">
                  Attention vs. Business Focus
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-xs font-medium text-[#38BDF8] hover:underline cursor-pointer"
              >
                Log outcomes →
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#9CA3AF]">
              Views alone do not pay bills. Track your learning consistency alongside real-world
              inquiries, leads, link clicks, and sales in Progress &amp; Analytics.
            </p>

            <div className="border-t border-[#232B36] pt-3 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#9CA3AF]" />
                <div className="text-xs text-[#9CA3AF]">
                  <span className="font-medium text-[#F3F4F6]">Need a video editor or designer later?</span>{' '}
                  Learning DIY basics is always free; hiring or collaborating is completely optional.
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('experts')}
                className="shrink-0 text-xs font-medium text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
              >
                Find Experts →
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
