import { getFieldById } from './fieldsData';
import type {
  InteractiveActivity,
  OnboardingProfile,
  SocialPlatform,
  UserFieldId,
} from '../types/kuzavane';

interface FieldScenarioContext {
  persona: string;
  skillLabel: string;
  goodAudience: string;
  wrongAudienceA: string;
  wrongAudienceB: string;
  goodContent: string;
  weakContentA: string;
  weakContentB: string;
  profileExample: string;
  profileFlawFix: string;
  collabScenario: string;
  conversionGoal: string;
}

const FIELD_SCENARIOS: Record<UserFieldId, FieldScenarioContext> = {
  entertainment: {
    persona: 'an independent musician, comedian, gamer, or event host in Kampala',
    skillLabel: 'music, comedy, dance, gaming, film, or live events',
    goodAudience: 'Local & diaspora fans, event promoters, venue managers, and brand sponsors',
    wrongAudienceA: 'Random accounts trading follow-for-follow with zero interest in live shows',
    wrongAudienceB: 'Only other performers who never book gigs or buy tickets',
    goodContent:
      'A 45-second rehearsal or live-crowd highlight showing your energy, with your booking WhatsApp/email and next show link clearly pinned',
    weakContentA: 'A blurry 2-minute clip with no audio check, no caption, and no way to book or follow up',
    weakContentB: 'Reposting another artist’s trending clip hoping the algorithm notices your page',
    profileExample:
      'A talented Kampala Afro-soul singer posts great acoustic clips every week, gets 8,000 views, but her bio only says "Vibes only ✨" with no booking contact or streaming link.',
    profileFlawFix: 'Add a clear 1-line positioning statement ("Kampala Afro-soul vocalist · Live events & weddings") plus a direct booking & streaming link',
    collabScenario:
      'You are preparing for a live showcase or music release, and you perform well on stage—but editing audio-synced highlight reels takes you 8 hours per clip.',
    conversionGoal: 'event bookings, ticket sales, streams, or paid collaborations',
  },
  technology: {
    persona: 'a software developer building a practical app or freelance service',
    skillLabel: 'software, web apps, or digital tools',
    goodAudience: 'Small business owners, startups, and hiring managers facing the exact problem your tool solves',
    wrongAudienceA: 'General entertainment viewers scrolling for comedy skits',
    wrongAudienceB: 'People who never use business software or hire developers',
    goodContent:
      'A 60-second screen recording showing how your app solves a messy daily stock or invoicing problem, ending with a clear demo link',
    weakContentA: 'A 15-minute video scrolling through raw code without explaining what problem it solves',
    weakContentB: 'Posting "I am a full-stack developer, hire me" with no visual proof of work',
    profileExample:
      'A Ugandan developer builds a clean shop-inventory app, posts screenshots on social media, but never explains who it helps or where to try it.',
    profileFlawFix: 'State clearly who the app helps ("Offline stock tracker for East African shops") and put a 1-click demo or WhatsApp link in the bio/description',
    collabScenario:
      'You built a working mobile app and can record crisp screen demos, but you need on-location shopkeeper interviews filmed cleanly in daylight.',
    conversionGoal: 'app downloads, freelance clients, or remote engineering interviews',
  },
  business: {
    persona: 'a small business owner running a coffee roastery, bakery, salon, or retail shop',
    skillLabel: 'products, food, fashion, or retail services',
    goodAudience: 'Local buyers, wholesale cafés, and repeat customers within your delivery area',
    wrongAudienceA: 'Viewers in another continent who cannot order or visit your shop',
    wrongAudienceB: 'Accounts that only engage with giveaway posts and never buy',
    goodContent:
      'A 40-second behind-the-scenes clip showing how your product is made cleanly, stating price range, location, and how to order on WhatsApp',
    weakContentA: 'Uploading 10 static product flyers in a row with no prices, location, or ordering instructions',
    weakContentB: 'Jumping on an unrelated viral dance that never mentions what your business sells',
    profileExample:
      'A Jinja artisan coffee brand posts beautiful cup photos, gets comments asking "How much and where are you?", and replies three days later.',
    profileFlawFix: 'Put location, price range, and a direct WhatsApp ordering link right in the bio and pin an FAQ post',
    collabScenario:
      'Your shop is busy fulfilling daily orders—you can film 20-second phone clips of fresh batches, or partner with a local food creator for a weekend feature.',
    conversionGoal: 'direct WhatsApp orders, walk-in customers, or wholesale accounts',
  },
  education: {
    persona: 'a teacher, tutor, or trainer explaining practical subjects',
    skillLabel: 'tutoring, exam prep, languages, or practical coaching',
    goodAudience: 'Students, parents, and adult learners actively searching for clear explanations',
    wrongAudienceA: 'Viewers looking for celebrity gossip or unrelated trends',
    wrongAudienceB: 'Advanced professors who already know beginner fundamentals',
    goodContent:
      'A 3-minute step-by-step breakdown solving one tricky exam question clearly, inviting learners to download a free practice sheet or book tutoring',
    weakContentA: 'A 45-minute unedited lecture filmed from the back of a noisy classroom',
    weakContentB: 'Posting motivational quotes about studying without actually teaching anything',
    profileExample:
      'A math tutor posts clear whiteboard tips, but never tells students what grade level she teaches or how parents can book a session.',
    profileFlawFix: 'Specify the exact subject & level ("O-Level & A-Level Math made clear") and add a booking contact link',
    collabScenario:
      'You explain concepts clearly on a whiteboard or slides, and want to turn one 15-minute lesson into 4 crisp short clips without spending your whole weekend editing.',
    conversionGoal: 'paying tutoring students, paid cohorts, or study guide sales',
  },
  creative_media: {
    persona: 'an animator, photographer, graphic designer, or video editor',
    skillLabel: 'animation, design, photography, or video craft',
    goodAudience: 'Businesses, artists, and creators who need standout visuals and storytelling',
    wrongAudienceA: 'Viewers who only watch free memes and never commission creative work',
    wrongAudienceB: 'Bots and engagement groups that inflate likes without hiring',
    goodContent:
      'A 30-second before-and-after breakdown showing how you redesigned a thumbnail, brand kit, or animated scene—plus a link to your portfolio & rates',
    weakContentA: 'Posting finished images with zero context, no process, and no mention that you accept client work',
    weakContentB: 'Using copyrighted movie clips with no original creative transformation',
    profileExample:
      'A Nairobi graphic designer posts stunning posters, but potential clients cannot tell if she is available for hire or how to request a quote.',
    profileFlawFix: 'Add "Open for client commissions · Brand kits & YouTube thumbnails" with a clear portfolio and inquiry link',
    collabScenario:
      'You design sharp thumbnails and animations, and a local software founder needs visuals while offering to build your portfolio website in exchange.',
    conversionGoal: 'client commissions, monthly retainers, or template pack sales',
  },
  agriculture: {
    persona: 'a farmer, agribusiness trainer, or farm-input supplier',
    skillLabel: 'crop farming, poultry, livestock, or agribusiness',
    goodAudience: 'Youth farmers, rural agribusiness owners, buyers, and diaspora farm investors',
    wrongAudienceA: 'City viewers with zero interest in farming, food supply, or agribusiness',
    wrongAudienceB: 'Clickbait audiences expecting "get rich in 30 days" farming promises',
    goodContent:
      'A real daylight field walkthrough explaining one costly poultry or coffee mistake and how you fixed it—with contact details for seedlings or advisory',
    weakContentA: 'A vague slideshow promising guaranteed millions from farming with no real field proof',
    weakContentB: 'Posting random stock photos of farms from another climate',
    profileExample:
      'A Ugandan poultry farmer shares great coop tips, but viewers in the comments keep asking where to buy healthy chicks and get no answer.',
    profileFlawFix: 'List your district, what you supply (seedlings/chicks/advisory), and a dedicated WhatsApp Business number in your profile',
    collabScenario:
      'You know practical crop management inside out and can film honest field clips on your phone, while a local editor helps add clear subtitles and cost overlays.',
    conversionGoal: 'produce buyers, seedling/input orders, or paid farm advisory visits',
  },
  professional: {
    persona: 'an accountant, consultant, engineer, or graduate building a career',
    skillLabel: 'bookkeeping, consulting, engineering, or career skills',
    goodAudience: 'SME founders, recruiters, hiring managers, and B2B decision-makers',
    wrongAudienceA: 'Viral entertainment audiences scrolling for laughs',
    wrongAudienceB: 'People who have no need for professional or B2B services',
    goodContent:
      'A concise 5-slide breakdown or 90-second explainer showing how a small shop avoids tax penalties, ending with a link to book a consultation',
    weakContentA: 'Writing "Open to any job" with an empty portfolio and no examples of problems you can solve',
    weakContentB: 'Cold-messaging 50 strangers a day with a generic copy-pasted sales pitch',
    profileExample:
      'A Kampala bookkeeper posts helpful tax tips on LinkedIn, but her headline still only says "BCom Graduate" instead of who she helps.',
    profileFlawFix: 'Rewrite the headline around value ("Helping Ugandan SMEs stay tax-ready & track cashflow") and pin 2 real case studies',
    collabScenario:
      'You have strong domain expertise in SME finance, and want to focus on writing clear scripts while a videographer helps film clean monthly Q&A clips.',
    conversionGoal: 'job interviews, consulting retainers, or B2B client inquiries',
  },
  trades_crafts: {
    persona: 'a solar technician, mechanic, carpenter, tailor, or craft maker',
    skillLabel: 'repairs, solar installation, carpentry, or handmade crafts',
    goodAudience: 'Homeowners, drivers, and local businesses needing reliable, trustworthy work',
    wrongAudienceA: 'Viewers far outside your service region who cannot book local work',
    wrongAudienceB: 'People looking only for comedy with no interest in home or craft services',
    goodContent:
      'A 45-second overhead phone clip showing a clean repair or custom build from start to finish, stating your town and WhatsApp booking number',
    weakContentA: 'Posting dark, shaky clips with loud background noise and no explanation of what was fixed',
    weakContentB: 'Waiting until you can afford a professional studio camera before filming your first job',
    profileExample:
      'A skilled solar installer shares completed roof photos, but never mentions which city he serves or how to request a quote.',
    profileFlawFix: 'Add your service area, core services, and a clear WhatsApp quote button in your profile bio',
    collabScenario:
      'You are hands-on at job sites all week—you can capture quick 30-second before/after phone clips yourself, and optionally hire an editor when scaling.',
    conversionGoal: 'local service bookings, custom craft orders, or referral contracts',
  },
};

export function getInteractiveActivityForLevel(
  levelId: string,
  levelNumber: number,
  profile: OnboardingProfile,
  platform: SocialPlatform
): InteractiveActivity {
  const field = getFieldById(profile.selectedField);
  const ctx = FIELD_SCENARIOS[field.id];
  const activityId = `act-${levelId}`;

  // Stage 1 (or any platform Level 1): Match Platform Features to Purpose
  if (levelNumber === 1) {
    const pairs =
      platform === 'YouTube'
        ? [
            { id: 'p1', feature: 'YouTube Search', purpose: 'Brings high-intent people actively looking for a solution' },
            { id: 'p2', feature: 'YouTube Shorts', purpose: 'Introduces your skill quickly to brand-new viewers' },
            { id: 'p3', feature: 'Description & Pinned Link', purpose: 'Turns interested viewers into inquiries, bookings, or sales' },
          ]
        : platform === 'LinkedIn'
          ? [
              { id: 'p1', feature: 'Headline & Featured Section', purpose: 'Shows recruiters & clients what problem you solve immediately' },
              { id: 'p2', feature: 'Project Breakdown Posts', purpose: 'Proves real competence better than a plain CV' },
              { id: 'p3', feature: 'Thoughtful Comments', purpose: 'Builds visibility with decision-makers in your industry' },
            ]
          : [
              { id: 'p1', feature: 'Short Demo / Highlight Clips', purpose: 'Introduces your work to non-followers fast' },
              { id: 'p2', feature: 'Bio & Pinned Contact Link', purpose: 'Converts profile visits into real inquiries or bookings' },
              { id: 'p3', feature: 'Helpful Comment Replies', purpose: 'Builds buyer trust and sparks your next content ideas' },
            ];

    return {
      id: activityId,
      levelId,
      kind: 'feature_match',
      badge: 'Interactive Match · +25 XP',
      title: `Match ${platform} features to their real purpose`,
      scenario: `You are using ${platform} for ${field.label} (${profile.selectedSubfield || ctx.skillLabel}). Content isn't just for views—each feature plays a different role.`,
      prompt: 'Pair each platform feature on the left with the opportunity it creates on the right.',
      xpReward: 25,
      matchPairs: pairs,
      matchSuccessFeedback: `Spot on! Understanding how each ${platform} feature works helps you turn everyday posts into ${ctx.conversionGoal}.`,
      takeaway: `You don't need millions of followers—matching the right ${platform} feature to a clear goal brings real results.`,
    };
  }

  // Stage 2 (or non-YouTube Level 2): Audience Match or Content Choice
  if (levelNumber === 2) {
    return {
      id: activityId,
      levelId,
      kind: 'audience_match',
      badge: 'Audience Challenge · +30 XP',
      title: `Who actually needs your ${field.shortLabel} value?`,
      scenario: `Imagine you are ${ctx.persona} on ${platform}. Choosing the right audience saves months of wasted effort.`,
      prompt: 'Which audience is most likely to turn your content into real opportunities?',
      xpReward: 30,
      options: [
        {
          id: 'opt-a',
          label: ctx.wrongAudienceA,
          isCorrect: false,
          feedback: 'High numbers from the wrong audience rarely lead to real income, bookings, or clients.',
        },
        {
          id: 'opt-b',
          label: ctx.goodAudience,
          isCorrect: true,
          feedback: `Correct! A smaller, focused group of the right people is far more valuable than thousands of random views.`,
        },
        {
          id: 'opt-c',
          label: ctx.wrongAudienceB,
          isCorrect: false,
          feedback: 'Peers can be great collaborators, but your content also needs to reach the people who actually hire, book, or buy.',
        },
      ],
      takeaway: `Clear positioning around ${ctx.goodAudience.toLowerCase()} makes every post work harder for you.`,
    };
  }

  // Stage 3: Spot What to Improve (Profile & Positioning Case)
  if (levelNumber === 3) {
    return {
      id: activityId,
      levelId,
      kind: 'spot_improvement',
      badge: 'Case Fix · +30 XP',
      title: 'Spot what is blocking real opportunities',
      scenario: ctx.profileExample,
      prompt: 'What is the highest-impact improvement to make first?',
      xpReward: 30,
      options: [
        {
          id: 'opt-a',
          label: 'Buy an expensive cinema camera before posting again',
          isCorrect: false,
          feedback: 'Better gear won’t fix a missing call-to-action—people already like the content, they just don’t know how to take the next step.',
        },
        {
          id: 'opt-b',
          label: ctx.profileFlawFix,
          isCorrect: true,
          feedback: 'Exactly right! Removing friction turns passive viewers into real inquiries, bookings, or clients immediately.',
        },
        {
          id: 'opt-c',
          label: 'Delete old posts and chase a completely different viral trend',
          isCorrect: false,
          feedback: 'The content is already attracting attention—the missing piece is clarity and a clear path to reach out.',
        },
      ],
      takeaway: 'Never make interested viewers guess what you offer or how to reach you.',
    };
  }

  // Stage 4: Content Choice (Build Visibility)
  if (levelNumber === 4) {
    return {
      id: activityId,
      levelId,
      kind: 'content_choice',
      badge: 'Visibility Decision · +35 XP',
      title: 'Which content example attracts real opportunity?',
      scenario: `You want to grow visibility in ${field.label} on ${platform} without chasing empty vanity views.`,
      prompt: 'Pick the post that is most likely to earn both discovery and real trust.',
      xpReward: 35,
      options: [
        {
          id: 'opt-a',
          label: ctx.goodContent,
          isCorrect: true,
          feedback: `Great choice! It delivers immediate value in the first seconds and connects attention directly to ${ctx.conversionGoal}.`,
        },
        {
          id: 'opt-b',
          label: ctx.weakContentA,
          isCorrect: false,
          feedback: 'Without a clear hook, context, or next step, most viewers scroll away in seconds.',
        },
        {
          id: 'opt-c',
          label: ctx.weakContentB,
          isCorrect: false,
          feedback: 'Shortcuts and unrelated trends rarely build trust—and reused clips can even violate platform policies.',
        },
      ],
      takeaway: 'Useful, clear, original demonstrations beat flashy hype every time.',
    };
  }

  // Stage 5: Policy & Trust Safety Check
  if (levelNumber === 5) {
    return {
      id: activityId,
      levelId,
      kind: 'spot_improvement',
      badge: 'Trust & Safety · +35 XP',
      title: 'Protect your channel from silent disqualification',
      scenario: `A growing ${field.shortLabel} creator wants to reach monetization faster on ${platform}. They are considering three shortcuts.`,
      prompt: 'Which approach is SAFE and builds long-term eligibility?',
      xpReward: 35,
      options: [
        {
          id: 'opt-a',
          label: 'Join a "sub-for-sub" group to hit 1,000 followers this week',
          isCorrect: false,
          feedback: 'Red flag! Fake engagement violates platform policies and destroys real recommendation reach.',
        },
        {
          id: 'opt-b',
          label: 'Re-upload popular TV or foreign creator clips with background music',
          isCorrect: false,
          feedback: 'Red flag! Reused content without original transformation is the #1 reason monetization applications are rejected.',
        },
        {
          id: 'opt-c',
          label: 'Publish original demonstrations or performances with royalty-free audio and honest titles',
          isCorrect: true,
          feedback: 'Green flag! Original work protects your channel, qualifies for monetization, and builds real buyer trust.',
        },
      ],
      takeaway: 'One policy shortcut can erase months of work—stay 100% original and transparent.',
    };
  }

  // Stage 6: Create Yourself vs. Collaborate
  if (levelNumber === 6) {
    return {
      id: activityId,
      levelId,
      kind: 'create_or_collaborate',
      badge: 'Create or Collaborate · +40 XP',
      title: 'Decide: DIY on your phone or collaborate?',
      scenario: ctx.collabScenario,
      prompt: 'What is the smartest practical move right now?',
      xpReward: 40,
      options: [
        {
          id: 'opt-a',
          label: 'Wait 6 months until you can afford a full studio team',
          isCorrect: false,
          feedback: 'Waiting for perfection delays feedback and real opportunities you could start building this week.',
        },
        {
          id: 'opt-b',
          label: 'Capture the core raw skill/demo yourself on your phone, and optionally collaborate with a creator or editor for the bottleneck',
          isCorrect: true,
          feedback: 'Smart balance! You stay in control of your authentic value while using optional collaboration to save time or boost quality.',
        },
        {
          id: 'opt-c',
          label: 'Pay a stranger to post generic stock content unrelated to your real work',
          isCorrect: false,
          feedback: 'Audiences trust real proof of your work—generic stock posts won’t convert into clients or fans.',
        },
      ],
      takeaway: 'You do not have to do everything alone—and you do not need expensive gear to start.',
    };
  }

  // Stage 7: Order the Strategy
  if (levelNumber === 7) {
    return {
      id: activityId,
      levelId,
      kind: 'order_strategy',
      badge: 'Strategy Builder · +45 XP',
      title: 'Arrange the content-to-opportunity sequence',
      scenario: `Put these 4 steps in the right order to turn ${field.shortLabel} content on ${platform} into ${ctx.conversionGoal}.`,
      prompt: 'Move the steps into order from Step 1 (first) to Step 4 (last), then check your sequence.',
      xpReward: 45,
      orderItems: [
        { id: 'ord-3', label: 'Deliver clear value or proof (demo, tip, or performance)', correctPosition: 2 },
        { id: 'ord-1', label: 'Identify one specific audience problem or interest', correctPosition: 0 },
        { id: 'ord-4', label: 'Invite viewers to one clear next step (link, WhatsApp, or booking)', correctPosition: 3 },
        { id: 'ord-2', label: 'Hook attention honestly in the first 3–15 seconds', correctPosition: 1 },
      ],
      orderSuccessFeedback: 'Perfect sequence! Audience first → clear hook → real proof → simple next step.',
      orderHintFeedback: 'Almost! Start by knowing who you are helping, then hook them, show real proof, and end with one clear next step.',
      takeaway: 'Repeatable structure removes guesswork—every post follows the same simple flow.',
    };
  }

  // Stage 8: Measure & Improve
  return {
    id: activityId,
    levelId,
    kind: 'content_choice',
    badge: 'Growth Analytics · +50 XP',
    title: 'Choose which result actually grows your income',
    scenario: `After 3 weeks of posting in ${field.label}, you compare two posts in your analytics.`,
    prompt: 'Which post should you create a follow-up series around?',
    xpReward: 50,
    options: [
      {
        id: 'opt-a',
        label: 'Post A: 14,000 views from a broad trend, 0 profile clicks, 0 inquiries or bookings',
        isCorrect: false,
        feedback: 'Views alone do not pay bills—broad trends often attract viewers who never become customers, fans, or employers.',
      },
      {
        id: 'opt-b',
        label: `Post B: 620 views from your target audience, 28 saves, and 7 real inquiries toward ${ctx.conversionGoal}`,
        isCorrect: true,
        feedback: 'Exactly! High-intent saves and real inquiries prove that your content is attracting the right people.',
      },
      {
        id: 'opt-c',
        label: 'Stop posting completely because neither video hit 100,000 views',
        isCorrect: false,
        feedback: 'Small, focused reach can build a strong livelihood—double down on what generates real trust and inquiries.',
      },
    ],
    takeaway: 'Measure real outcomes (inquiries, leads, bookings, sales) alongside views—and repeat what works.',
  };
}
