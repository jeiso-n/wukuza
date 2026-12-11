import {
  ArrowRight,
  Compass,
  ExternalLink,
  Globe,
  GraduationCap,
  Moon,
  Play,
  Sparkles,
  Sun,
  TrendingUp,
  Users,
} from 'lucide-react';
import { SUCCESS_STORIES } from '../data/successStoriesData';
import { useKuzavane } from '../context/KuzavaneContext';
import { KuzavaneLogo } from './KuzavaneLogo';
import { StoryMediaHeader } from './StoryMediaHeader';

interface WelcomeIntroViewProps {
  isReturningUser: boolean;
  onStartJourney: () => void;
  onSkipToDemo: () => void;
  onReturnToDashboard: () => void;
}

const PILLARS = [
  {
    num: '01',
    icon: GraduationCap,
    title: 'Learn with direction',
    description:
      'Master how social platforms work in your country through interactive challenges—not long walls of text.',
  },
  {
    num: '02',
    icon: Users,
    title: 'Connect with purpose',
    description:
      'Create content yourself on a smartphone—or collaborate with videographers, editors, and creators.',
  },
  {
    num: '03',
    icon: TrendingUp,
    title: 'Grow what you know',
    description:
      'Turn existing skills, services, entertainment, or products into clients, bookings, employment, and income.',
  },
];

export function WelcomeIntroView({
  isReturningUser,
  onStartJourney,
  onSkipToDemo,
  onReturnToDashboard,
}: WelcomeIntroViewProps) {
  const { state, toggleTheme } = useKuzavane();
  const dark = state.theme === 'dark';

  const featuredIds = ['story-kasuku', 'story-rico-animations', 'story-omulimi', 'story-fireship'];
  const featuredStories = featuredIds
    .map((id) => SUCCESS_STORIES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const scrollToExamples = () => {
    document.getElementById('examples')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden" style={{ background: 'var(--bg)', color: 'var(--ink)' }}>
      {/* Figma Editorial Landing Header */}
      <header className="sticky top-0 z-30 border-b backdrop-blur-md" style={{ borderColor: 'var(--line)', background: 'color-mix(in srgb, var(--bg) 88%, transparent)' }}>
        <div className="mx-auto flex h-20 max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#top" className="inline-flex items-center focus:outline-none">
            <KuzavaneLogo size={34} theme={state.theme} showWordmark showTagline />
          </a>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="kz-icon-btn"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isReturningUser ? (
              <button
                type="button"
                onClick={onReturnToDashboard}
                className="kz-btn kz-btn-sm"
              >
                <span>Back to Home</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onSkipToDemo}
                  className="hidden sm:inline-flex px-3 py-2 text-sm font-semibold transition-opacity hover:opacity-75 cursor-pointer"
                  style={{ color: 'var(--ink)' }}
                >
                  Skip to Demo
                </button>
                <button
                  type="button"
                  onClick={onStartJourney}
                  className="kz-btn kz-btn-sm"
                >
                  <span>Get started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* FIGMA HERO WITH FLOATING ORBIT CARDS */}
        <section className="relative mx-auto flex min-h-[600px] max-w-[1320px] flex-col items-center justify-center px-5 pt-14 pb-20 text-center sm:px-8 sm:pt-20 sm:pb-24">
          <div className="kz-hero-glow" aria-hidden="true" />

          <div className="relative z-10 kz-eyebrow">
            <span className="kz-eyebrow-line" />
            <span>Grow with Direction · Learn. Connect. Grow. Earn.</span>
          </div>

          <h1
            className="relative z-10 mt-6 font-display font-medium tracking-[-0.055em]"
            style={{
              fontSize: 'clamp(44px, 6.4vw, 88px)',
              lineHeight: 1.0,
              color: 'var(--ink)',
            }}
          >
            Your skills deserve
            <br />
            an <em className="not-italic" style={{ color: 'var(--primary)' }}>audience.</em>
          </h1>

          <p
            className="relative z-10 mt-6 max-w-xl text-base sm:text-lg leading-relaxed"
            style={{ color: 'var(--muted)' }}
          >
            You have the skill. The world just hasn&apos;t discovered it yet. Kuzavane helps you
            understand how social platforms work in your country and turn what you know into
            visibility, clients, bookings, and income.
          </p>

          <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={onStartJourney} className="kz-btn">
              <span>Start your journey</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={scrollToExamples} className="kz-btn kz-btn-ghost">
              <span
                className="inline-grid h-6 w-6 place-items-center rounded-full"
                style={{ background: 'var(--surface-2)' }}
              >
                <Play className="h-3 w-3 fill-current" />
              </span>
              <span>See real examples</span>
            </button>
          </div>

          <p className="relative z-10 mt-5 text-xs" style={{ color: 'var(--muted)' }}>
            Education &amp; growth platform — not another social network.{' '}
            {!isReturningUser && (
              <button
                type="button"
                onClick={onSkipToDemo}
                className="underline underline-offset-4 font-medium cursor-pointer"
                style={{ color: 'var(--primary)' }}
              >
                Skip to Demo
              </button>
            )}
          </p>

          {/* Figma Floating Orbit Cards (Desktop lg+) */}
          <div
            className="hidden lg:flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left backdrop-blur-md absolute left-[4%] top-[30%] -rotate-3"
            style={{
              background: 'color-mix(in srgb, var(--surface) 90%, transparent)',
              borderColor: 'var(--line)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <span
              className="inline-grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-white"
              style={{ background: '#20221d' }}
            >
              <Globe className="h-4 w-4" style={{ color: 'var(--lime)' }} />
            </span>
            <div>
              <strong className="block text-xs font-semibold">Country-aware rules</strong>
              <small className="block text-[11px]" style={{ color: 'var(--muted)' }}>
                Local monetization &amp; strategy worldwide
              </small>
            </div>
            <span className="ml-1 text-xs font-bold" style={{ color: 'var(--success)' }}>
              ↗
            </span>
          </div>

          <div
            className="hidden lg:flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left backdrop-blur-md absolute right-[4%] top-[24%] rotate-3"
            style={{
              background: 'color-mix(in srgb, var(--surface) 90%, transparent)',
              borderColor: 'var(--line)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <span
              className="inline-grid h-9 w-9 place-items-center rounded-xl"
              style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <strong className="block text-xs font-semibold">Viany · AI Coach</strong>
              <small className="block text-[11px]" style={{ color: 'var(--muted)' }}>
                Personalized pathway &amp; lesson help
              </small>
            </div>
          </div>

          <div
            className="hidden lg:flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left backdrop-blur-md absolute right-[7%] bottom-[12%]"
            style={{
              background: 'color-mix(in srgb, var(--surface) 90%, transparent)',
              borderColor: 'var(--line)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div className="flex -space-x-2">
              {[
                { init: 'KS', bg: '#20221d' },
                { init: 'AN', bg: '#237c5b' },
                { init: 'JW', bg: '#ee7d52' },
              ].map((a) => (
                <span
                  key={a.init}
                  className="inline-grid h-8 w-8 place-items-center rounded-full border-2 text-[10px] font-bold text-white"
                  style={{ background: a.bg, borderColor: 'var(--surface)' }}
                >
                  {a.init}
                </span>
              ))}
            </div>
            <div>
              <strong className="block text-xs font-semibold">Create or collaborate</strong>
              <small className="block text-[11px]" style={{ color: 'var(--muted)' }}>
                Matched editors, devs &amp; creators
              </small>
            </div>
          </div>
        </section>

        {/* FIGMA 3-COLUMN PILLARS */}
        <section className="mx-auto max-w-[1140px] px-5 pb-16 sm:px-8">
          <div
            className="grid grid-cols-1 border-t md:grid-cols-3"
            style={{ borderColor: 'var(--line)' }}
          >
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.num}
                  className={`relative py-9 ${
                    idx < 2 ? 'md:border-r md:pr-10' : ''
                  } ${idx > 0 ? 'border-t md:border-t-0 md:pl-10' : ''}`}
                  style={{ borderColor: 'var(--line)' }}
                >
                  <span
                    className="absolute right-4 top-9 font-display text-[11px] font-semibold"
                    style={{ color: 'var(--muted)' }}
                  >
                    {pillar.num}
                  </span>
                  <Icon className="h-6 w-6" style={{ color: 'var(--primary)' }} />
                  <h2 className="mt-4 font-display text-lg font-semibold">{pillar.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* REAL VERIFIED EXAMPLES SECTION (PRESERVING KASUKU, RICO, OMULIMI, FIRESHIP) */}
        <section
          id="examples"
          className="border-t py-16 sm:py-20"
          style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
        >
          <div className="mx-auto max-w-[1140px] px-5 sm:px-8 space-y-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <span className="kz-section-label">Verified Public Examples · Local &amp; Global</span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                  Content can entertain, educate, and open doors at the same time.
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                  You do not need to become a famous influencer. Study how real creators and
                  professionals use journalism, animation, farming, and faceless software
                  tutorials—then apply the principles to your own goals.
                </p>
              </div>
              <button type="button" onClick={onStartJourney} className="kz-btn kz-btn-sm self-start sm:self-auto">
                <Compass className="h-4 w-4" />
                <span>Personalize my path</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {featuredStories.map((story) => (
                <article
                  key={story.id}
                  className="kz-card flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <StoryMediaHeader story={story} />
                    <div className="p-5 space-y-3">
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
                          <span className="font-semibold" style={{ color: 'var(--primary)' }}>
                            Takeaway:{' '}
                          </span>
                          <span>{story.beginnerLesson}</span>
                        </p>
                        <p style={{ color: 'var(--muted)' }}>
                          <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                            Different route:{' '}
                          </span>
                          {story.alternativeApproach}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div
                    className="flex items-center justify-between gap-2 border-t px-5 py-3 text-[11px]"
                    style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                  >
                    <span className="truncate">
                      {story.sourceLabel} · Verified {story.lastVerifiedDate}
                    </span>
                    <a
                      href={story.publicUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-semibold hover:underline"
                      style={{ color: 'var(--primary)' }}
                    >
                      <span>View channel</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Signature Takeaway Callout */}
            <div className="kz-dark-card p-6 sm:p-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-1.5">
                <h3 className="font-display text-lg sm:text-xl font-semibold text-white">
                  You don&apos;t have to copy anyone else&apos;s model. Build a path around your own
                  skills and goals.
                </h3>
                <p className="text-sm text-white/70">
                  Start with your phone, your real skills, and honest guidance built for your
                  country.
                </p>
              </div>
              <button type="button" onClick={onStartJourney} className="kz-btn kz-btn-light shrink-0">
                <span>Start your journey</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* FIGMA DARK LANDING NOTE */}
        <div className="px-5 py-5 text-center text-sm" style={{ background: '#191b17', color: 'rgba(255,255,255,0.68)' }}>
          Social media is more than entertainment.{' '}
          <strong className="font-medium" style={{ color: 'var(--lime)' }}>
            It&apos;s a tool for opportunity.
          </strong>{' '}
          · Kuzavane — Grow with Direction.
        </div>
      </main>
    </div>
  );
}
