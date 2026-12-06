import { ArrowRight, ExternalLink } from 'lucide-react';
import { SUCCESS_STORIES } from '../data/successStoriesData';
import { StoryMediaHeader } from './StoryMediaHeader';

interface WelcomeIntroViewProps {
  isReturningUser: boolean;
  onStartJourney: () => void;
  onSkipToDemo: () => void;
  onReturnToDashboard: () => void;
}

const PRACTICAL_ROUTES = [
  {
    role: 'Teacher',
    action: 'Teach a subject clearly and attract paying students or tutoring inquiries.',
    channel: 'YouTube · WhatsApp',
  },
  {
    role: 'Software developer',
    action: 'Demonstrate useful apps and code workflows to find clients or employers.',
    channel: 'YouTube · LinkedIn · X',
  },
  {
    role: 'Farmer',
    action: 'Share practical crop and livestock knowledge to reach buyers and partners.',
    channel: 'YouTube · Facebook',
  },
  {
    role: 'Animator or artist',
    action: 'Showcase original visual craft and storytelling without appearing on camera.',
    channel: 'YouTube · Instagram',
  },
  {
    role: 'Small business owner',
    action: 'Show real products and work-in-progress to turn local viewers into customers.',
    channel: 'TikTok · Instagram · Facebook',
  },
  {
    role: 'Student',
    action: 'Document projects and build a credible professional presence early.',
    channel: 'LinkedIn · YouTube',
  },
  {
    role: 'Photographer or designer',
    action: 'Display curated work with clear booking details to attract real clients.',
    channel: 'Instagram · Pinterest',
  },
];

const HOW_IT_WORKS = [
  {
    number: '01.',
    title: 'Discover your direction',
    description:
      'Identify what you can offer using your existing skills, knowledge, interests, experience, or business.',
  },
  {
    number: '02.',
    title: 'Choose your platform',
    description:
      'Understand which social media platform fits your goal—and how monetization works in your country.',
  },
  {
    number: '03.',
    title: 'Learn how it works',
    description:
      'Understand discovery, audiences, content formats, platform policies, and direct versus indirect income.',
  },
  {
    number: '04.',
    title: 'Build your strategy',
    description:
      'Follow practical lessons and assignments designed for everyday beginners—starting with your phone.',
  },
  {
    number: '05.',
    title: 'Grow with purpose',
    description:
      'Measure real progress, reach customers, find opportunities, and explore legitimate earning paths.',
  },
];

const SKILL_OPPORTUNITY_GRID = [
  { skill: 'Education & Tutoring', route: 'Explain lessons → Attract students', format: 'Screen or whiteboard' },
  { skill: 'Animation & Art', route: 'Share original stories → Build global reach', format: 'Faceless 2D / 3D' },
  { skill: 'Software & Tech', route: 'Demo real tools → Win clients & roles', format: 'Screen demos & notes' },
  { skill: 'Agriculture & Crafts', route: 'Film real field craft → Reach buyers', format: 'Smartphone in daylight' },
  { skill: 'Photography & Design', route: 'Curate real work → Book commissions', format: 'Visual portfolio' },
  { skill: 'Small Business', route: 'Show how it is made → Local orders', format: 'Short process clips' },
];

export function WelcomeIntroView({
  isReturningUser,
  onStartJourney,
  onSkipToDemo,
  onReturnToDashboard,
}: WelcomeIntroViewProps) {
  const featuredIds = ['story-kasuku', 'story-rico-animations', 'story-omulimi', 'story-fireship'];
  const featuredStories = featuredIds
    .map((id) => SUCCESS_STORIES.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E11] text-[#F1F5F9] flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#232B36] bg-[#0B0E11]/95 backdrop-blur">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single clean brand wordmark */}
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <polygon
                points="12,2 21,7 21,17 12,22 3,17 3,7"
                stroke="#22D399"
                strokeWidth="1.75"
                fill="#10241E"
              />
              <circle cx="12" cy="12" r="3" fill="#22D399" />
              <line x1="12" y1="5" x2="12" y2="9" stroke="#38BDF8" strokeWidth="1.4" />
              <line x1="14.5" y1="13.5" x2="18.2" y2="15.5" stroke="#38BDF8" strokeWidth="1.4" />
              <line x1="9.5" y1="13.5" x2="5.8" y2="15.5" stroke="#22D399" strokeWidth="1.4" />
            </svg>
            <span className="font-display text-lg font-bold tracking-[0.08em] text-[#F1F5F9]">
              CARBON
            </span>
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Introduction sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#94A3B8]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('why-carbon')}
              className="hover:text-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Why CARBON
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('examples')}
              className="hover:text-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Examples
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            {isReturningUser ? (
              <button
                type="button"
                onClick={onReturnToDashboard}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Back to My Growth</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartJourney}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22D399] px-4 py-2 text-xs font-semibold text-[#0B0E11] hover:bg-[#1EC18B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start my journey</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* SECTION 1: HERO */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-medium text-[#22D399]">
                CARBON · Build it. Show it. Grow it.
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#F3F4F6] leading-[1.1] max-w-2xl"
                style={{
                  fontSize: 'clamp(2.1rem, 4.1vw, 3.45rem)',
                  textWrap: 'balance',
                }}
              >
                Your skills can go further. Learn how to turn social media into an opportunity.
              </h1>

              <p className="text-base leading-relaxed text-[#9CA3AF] max-w-xl">
                You don&apos;t have to be an influencer, a podcaster or a professional content
                creator. CARBON helps you understand how social media works and how to use platforms
                to teach, showcase your skills, find customers, attract clients, build a
                professional reputation or earn from what you already know.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onStartJourney}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-6 py-3 text-sm font-semibold text-[#0B0E11] hover:bg-[#1EC18B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start my journey</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('examples')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#2A3442] bg-[#12161C] px-5 py-3 text-sm font-medium text-[#F1F5F9] hover:border-[#38BDF8] hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>See what people are doing</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-[#6B7280]">
                <span>Education &amp; growth platform — not another social network.</span>
                <span aria-hidden="true">·</span>
                {isReturningUser ? (
                  <button
                    type="button"
                    onClick={onReturnToDashboard}
                    className="text-[#38BDF8] hover:underline cursor-pointer"
                  >
                    Return to your saved dashboard
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSkipToDemo}
                    className="text-[#94A3B8] hover:text-[#F1F5F9] underline underline-offset-4 cursor-pointer"
                  >
                    Skip to Uganda demo profile
                  </button>
                )}
              </div>
            </div>

            {/* Right Visual: Practical Skills → Opportunities Matrix */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#232B36]">
                  <div>
                    <p className="font-display text-sm font-semibold text-[#F3F4F6]">
                      Different skills. Different paths.
                    </p>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                      Start from what you already know — on camera or faceless.
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#232B36]">
                  {SKILL_OPPORTUNITY_GRID.map((item) => (
                    <div
                      key={item.skill}
                      className="py-3 first:pt-3.5 last:pb-0 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#F1F5F9]">{item.skill}</p>
                        <p className="mt-0.5 text-xs text-[#9CA3AF]">{item.route}</p>
                      </div>
                      <span className="shrink-0 text-right font-mono text-[11px] text-[#38BDF8]">
                        {item.format}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: THE PROBLEM CARBON SOLVES */}
        <section
          id="why-carbon"
          className="border-t border-[#232B36] bg-[#0F1318] py-16 sm:py-20"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-medium text-[#38BDF8]">Why CARBON exists</p>
                <h2
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F4F6]"
                  style={{ textWrap: 'balance' }}
                >
                  Social media is more than scrolling.
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#9CA3AF]">
                  Millions of capable people already have useful skills, knowledge, or products—yet
                  treat social media only as entertainment because nobody explained how platforms
                  work in their country.
                </p>
                <p className="text-sm leading-relaxed text-[#CBD5E1]">
                  You do not need to dance, host a podcast, or chase overnight fame. CARBON helps
                  you use social media strategically around the value you already have.
                </p>
              </div>

              <div className="lg:col-span-7">
                <div className="divide-y divide-[#232B36] border-t border-b border-[#232B36]">
                  {PRACTICAL_ROUTES.map((item) => (
                    <div
                      key={item.role}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-6"
                    >
                      <div className="text-sm text-[#E2E8F0]">
                        <span className="font-semibold text-[#F3F4F6]">{item.role}: </span>
                        <span className="text-[#9CA3AF]">{item.action}</span>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-[#22D399]">
                        {item.channel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: WHAT CARBON DOES (5-STEP SEQUENCE) */}
        <section id="how-it-works" className="border-t border-[#232B36] py-16 sm:py-20">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium text-[#22D399]">A clear, guided path</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F4F6]">
                How CARBON helps you grow step by step
              </h2>
              <p className="text-sm sm:text-base text-[#9CA3AF]">
                No confusing jargon, no expensive gear requirements, and honest facts about how
                monetization works in your country.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {HOW_IT_WORKS.map((step) => (
                <div
                  key={step.number}
                  className="rounded-xl border border-[#232B36] bg-[#12161C] p-5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-xs font-semibold text-[#22D399]">
                      {step.number}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[#F3F4F6]">
                      {step.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#9CA3AF]">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onStartJourney}
                className="inline-flex items-center gap-2 rounded-lg bg-[#22D399] px-6 py-3 text-sm font-semibold text-[#0B0E11] hover:bg-[#1EC18B] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Start my journey</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 4: REAL EXAMPLES PREVIEW (TARGET OF "SEE WHAT PEOPLE ARE DOING") */}
        <section
          id="examples"
          className="border-t border-[#232B36] bg-[#0F1318] py-16 sm:py-20"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-medium text-[#38BDF8]">
                  Real public examples · Local &amp; global variety
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F4F6]">
                  See what people are doing in completely different ways
                </h2>
                <p className="text-sm text-[#9CA3AF]">
                  When you start your journey, CARBON matches examples to your country and platform.
                  Here is a preview showing journalism, animation, farming, and faceless software
                  education side by side.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {featuredStories.map((story) => (
                <article
                  key={story.id}
                  className="rounded-xl border border-[#232B36] bg-[#12161C] flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <StoryMediaHeader story={story} />
                    <div className="p-5 space-y-3">
                      {story.headlinePrompt && (
                        <p className="text-sm font-medium text-[#F3F4F6] leading-snug">
                          &ldquo;{story.headlinePrompt}&rdquo;
                        </p>
                      )}
                      <p className="text-xs leading-relaxed text-[#9CA3AF]">{story.knownFor}</p>
                      <div className="border-t border-[#232B36] pt-3 space-y-1.5 text-xs">
                        <p className="text-[#D1D5DB]">
                          <span className="font-semibold text-[#22D399]">Beginner takeaway: </span>
                          {story.beginnerLesson}
                        </p>
                        <p className="text-[#9CA3AF]">
                          <span className="font-semibold text-[#CBD5E1]">Different route: </span>
                          {story.alternativeApproach}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-[#232B36] flex items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                    <span className="truncate">
                      {story.sourceLabel} · Verified {story.lastVerifiedDate}
                    </span>
                    <a
                      href={story.publicUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#38BDF8] hover:underline"
                    >
                      <span>View channel</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Key Takeaway Statement */}
            <div className="rounded-xl border border-[#22D399]/35 bg-[#12161C] p-6 sm:p-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-1.5">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#F3F4F6]">
                  You don&apos;t have to become the next Kasuku or Rico. You can become the first
                  version of yourself.
                </h3>
                <p className="text-sm text-[#9CA3AF]">
                  Learn from what others are doing, then build a direction around your own skills,
                  interests, and ideas.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartJourney}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#22D399] px-6 py-3 text-sm font-semibold text-[#0B0E11] hover:bg-[#1EC18B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start my journey</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#232B36] px-4 sm:px-6 lg:px-8 py-5 text-xs text-[#64748B]">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>CARBON — Build it. Show it. Grow it.</span>
          <span>
            Public examples link to verifiable channels; no earnings or subscriber counts are
            fabricated.
          </span>
        </div>
      </footer>
    </div>
  );
}
