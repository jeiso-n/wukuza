import type {
  BeginnerTool,
  LearningLevelModule,
  PlatformGuideOverview,
  SocialPlatform,
} from '../types/kuzavane';

export const BEGINNER_TOOLS: BeginnerTool[] = [
  {
    name: 'Smartphone Camera & Voice Recorder',
    category: 'Recording (Video & Audio)',
    pricing: 'Free',
    bestFor: 'Filming your first 10 videos in daylight without buying gear',
    requiresComputer: false,
    fitsFaceless: true,
    fitsFace: true,
  },
  {
    name: 'CapCut (Mobile & Desktop)',
    category: 'Video Editing & Captions',
    pricing: 'Freemium',
    bestFor: 'Fast beginner trimming, auto-captions, and vertical/landscape exports',
    requiresComputer: false,
    fitsFaceless: true,
    fitsFace: true,
  },
  {
    name: 'Canva',
    category: 'Thumbnails, Slides & Channel Art',
    pricing: 'Freemium',
    bestFor: 'Clean thumbnails, faceless presentation slides, and LinkedIn carousels',
    requiresComputer: false,
    fitsFaceless: true,
    fitsFace: true,
  },
  {
    name: 'OBS Studio',
    category: 'Screen Recording & Demos',
    pricing: 'Free',
    bestFor: 'Faceless software tutorials, slide walkthroughs, and multi-scene recording',
    requiresComputer: true,
    fitsFaceless: true,
    fitsFace: true,
  },
  {
    name: 'Audacity',
    category: 'Voiceover & Noise Cleanup',
    pricing: 'Free',
    bestFor: 'Recording clear faceless voiceovers and reducing background room hiss',
    requiresComputer: true,
    fitsFaceless: true,
    fitsFace: false,
  },
  {
    name: 'DaVinci Resolve',
    category: 'Advanced Video Editing',
    pricing: 'Freemium',
    bestFor: 'Long-form YouTube editing, color balance, and audio leveling on desktop',
    requiresComputer: true,
    fitsFaceless: true,
    fitsFace: true,
  },
  {
    name: 'Kdenlive',
    category: 'Open-Source Video Editing',
    pricing: 'Free',
    bestFor: 'Lightweight desktop editing on modest laptops with zero subscription cost',
    requiresComputer: true,
    fitsFaceless: true,
    fitsFace: true,
  },
  {
    name: 'GIMP',
    category: 'Open-Source Graphic Design',
    pricing: 'Free',
    bestFor: 'Custom high-contrast thumbnails and channel banners without paid software',
    requiresComputer: true,
    fitsFaceless: true,
    fitsFace: true,
  },
];

export const PLATFORM_GUIDES: Record<SocialPlatform, PlatformGuideOverview> = {
  YouTube: {
    platform: 'YouTube',
    tagline: 'Searchable video education, tutorials, storytelling & long-term asset building',
    usefulFor:
      'Teaching skills, demonstrating products, building searchable evergreen tutorials, and combining direct Partner Program payouts (where supported) with client/product income.',
    whoBenefits:
      'Teachers, software developers, farmers, mechanics, chefs, photographers, small businesses, and faceless educators who want videos discovered months or years after publishing.',
    howItWorks:
      'YouTube connects viewers searching for answers or browsing recommendations with long-form videos and Shorts. Videos that earn strong click-through rates and keep viewers watching get recommended more widely.',
    skillsNeeded: [
      'Explaining one clear idea step-by-step',
      'Writing honest, curiosity-sparking titles and readable thumbnails',
      'Basic smartphone filming or screen/voiceover recording',
      'Consistent weekly or bi-weekly publishing habits',
    ],
    howToStart: [
      'Check YPP eligibility in your country and clarify your direct + indirect earning plan.',
      'Choose a focused niche rooted in skills, problems you solve, or genuine curiosity.',
      'Set up a clean YouTube channel with 2-Step Verification and clear positioning.',
      'Record your first 3 simple videos using your smartphone or free screen recorder.',
    ],
    whatContentWorks: [
      'How-to tutorials solving specific everyday problems',
      'Real-world product or craft demonstrations',
      'Honest comparisons, case breakdowns, and beginner guides',
      'Short-form Shorts highlighting one tip that leads into a deeper long-form video',
    ],
    commonMistakes: [
      'Waiting months to buy expensive cameras before recording video #1',
      'Re-uploading copyrighted movies, TV clips, or other creators’ videos',
      'Using misleading clickbait titles that cause viewers to leave in 10 seconds',
      'Expecting instant money after 3 uploads without measuring retention or value',
    ],
    policySummary:
      'Original content only. Strictly follow YouTube Community Guidelines, copyright rules, and Channel Monetization Policies; zero bought subscribers or artificial engagement.',
    policyUrl: 'https://support.google.com/youtube/answer/1311392',
    alternativeBusinessOpportunities: [
      'Client bookings & consulting from viewers who trust your demonstrations',
      'Selling digital guides, courses, templates, or software tools',
      'Affiliate links to tools you genuinely use and disclose',
      'Sponsorships from relevant local or global brands',
    ],
    starterAssignment:
      'List 3 specific skills, work experiences, or questions people ask you that could become your first 3 helpful YouTube videos.',
  },
  TikTok: {
    platform: 'TikTok',
    tagline: 'Fast organic short-form discovery for local businesses, skills & demonstrations',
    usefulFor:
      'Reaching brand-new local and regional audiences quickly with 30–60 second demonstrations, behind-the-scenes work, and practical tips—even with zero existing followers.',
    whoBenefits:
      'Small business owners, artisans, mechanics, chefs, fitness coaches, developers, videographers, and educators who can show visible results quickly.',
    howItWorks:
      'TikTok distributes videos primarily by interest and watch completion on the For You feed rather than existing follower count, making it accessible for beginners.',
    skillsNeeded: [
      'Hooking attention clearly in the first 3 seconds',
      'Vertical smartphone framing & clean captions',
      'Directing interested viewers to a bio link, WhatsApp, or website',
    ],
    howToStart: [
      'Verify whether TikTok Creator Rewards is available in your country (indirect monetization works everywhere).',
      'Create a focused account with a 3-line bio stating what you do and how to reach you.',
      'Film 3 honest 45-second demonstrations of your skill or product in natural daylight.',
    ],
    whatContentWorks: [
      'Before-and-after transformations and real customer walkthroughs',
      'Answering one real customer question per video',
      'Day-in-the-life craft, farming, coding, or cooking process clips',
    ],
    commonMistakes: [
      'Chasing unrelated viral dances that attract viewers who will never buy your skill or product',
      'Forgetting subtitles or clear audio',
      'Assuming high views automatically pay out directly in non-Creator Rewards countries',
    ],
    policySummary:
      'Respect TikTok Community Guidelines, avoid misleading financial promises or copyrighted reposts, and disclose sponsored partnerships.',
    policyUrl: 'https://www.tiktok.com/community-guidelines/en/',
    alternativeBusinessOpportunities: [
      'Local customer orders via WhatsApp or shop links',
      'Freelance client bookings from visible skill proof',
      'Brand UGC packages and regional sponsorships',
    ],
    starterAssignment:
      'Write a 3-second problem hook and a 40-second demo outline for one skill or product you can film on your phone this week.',
  },
  Instagram: {
    platform: 'Instagram',
    tagline: 'Visual storefront, Reels discovery, brand trust & direct DM inquiries',
    usefulFor:
      'Presenting a polished visual portfolio or business catalog using Reels for discovery, Carousels for teaching, and Stories/Highlights for buyer trust.',
    whoBenefits:
      'Photographers, designers, bakers, fashion makers, cafés, salons, small shops, and visual educators.',
    howItWorks:
      'Reels introduce your work to non-followers, while your profile grid, Highlights, and direct messages convert interested visitors into paying clients or buyers.',
    skillsNeeded: [
      'Clean natural-light photography or carousel design',
      'Clear bio positioning & Highlight organization',
      'Prompt, helpful DM responses to customer questions',
    ],
    howToStart: [
      'Switch to a free Professional Account (Business or Creator) to unlock insights and contact buttons.',
      'Organize 3 Profile Highlights: Start Here / Services, Real Proof, and How to Order/Book.',
      'Publish 2 educational carousels and 2 short behind-the-scenes Reels this month.',
    ],
    whatContentWorks: [
      'Save-worthy 5-slide educational carousels',
      'Real behind-the-scenes production Reels showing craftsmanship',
      'Transparent pricing ranges, FAQs, and customer results in Stories',
    ],
    commonMistakes: [
      'Posting product photos without prices, location, or how to order',
      'Buying fake followers (destroys reach and buyer credibility)',
      'Ignoring DMs and comments asking for details',
    ],
    policySummary:
      'Follow Instagram Community Standards and Partner Monetization Policies; use original imagery and avoid engagement pods or fake followers.',
    policyUrl: 'https://help.instagram.com/512371932629820',
    alternativeBusinessOpportunities: [
      'Direct DM and WhatsApp sales for products and local services',
      'Client bookings for photography, design, and creative work',
      'Local brand sponsorships and product collaborations',
    ],
    starterAssignment:
      'Draft your 3-line Instagram Professional bio stating who you help, what you offer, and one clear next step.',
  },
  Facebook: {
    platform: 'Facebook',
    tagline: 'Regional community discovery, Business Pages, Reels & WhatsApp commerce',
    usefulFor:
      'Reaching local families, SMEs, and regional communities where Facebook and WhatsApp remain primary buying channels, plus Meta Content Monetization where eligible.',
    whoBenefits:
      'Local businesses, agribusinesses, educators, service providers, community trainers, and video storytellers.',
    howItWorks:
      'Facebook Business Pages and Professional Mode profiles combine shareable Reels, informative posts, and community groups linked directly to Messenger or WhatsApp.',
    skillsNeeded: [
      'Clear community communication and helpful group participation',
      'Short explainer videos and practical photo updates',
      'Reliable follow-up via WhatsApp Business or Messenger',
    ],
    howToStart: [
      'Set up a complete Facebook Page (or Professional Mode) with location, hours, and WhatsApp link.',
      'Verify Content Monetization eligibility in Professional Dashboard for your country.',
      'Share 3 practical Q&A posts or short demo videos answering local buyer questions.',
    ],
    whatContentWorks: [
      'Local how-to videos and transparent product/service demonstrations',
      'Helpful answers inside relevant regional groups without spamming links',
      'Customer testimonials and transparent delivery/service updates',
    ],
    commonMistakes: [
      'Spamming promotional links in groups without offering value',
      'Re-uploading watermarked videos from other platforms (reduces monetization eligibility)',
      'Leaving business contact details or location blank',
    ],
    policySummary:
      'Follow Meta Partner Monetization Policies and Community Standards; publish original media and avoid misleading claims.',
    policyUrl: 'https://www.facebook.com/business/help/169845596919485',
    alternativeBusinessOpportunities: [
      'Direct regional retail and agribusiness orders via WhatsApp',
      'Workshop, school, or training cohort enrollments',
      'Local service retainers (accounting, repairs, catering, events)',
    ],
    starterAssignment:
      'Outline one helpful Facebook Page post answering the #1 question local customers ask before buying your service or product.',
  },
  LinkedIn: {
    platform: 'LinkedIn',
    tagline: 'Professional reputation, employment, consulting clients & B2B growth',
    usefulFor:
      'Turning your skills, studies, and real projects into job interviews, freelance clients, corporate retainers, and B2B partnerships—not viral ad payouts.',
    whoBenefits:
      'Students, software developers, engineers, accountants, writers, consultants, trainers, and B2B founders.',
    howItWorks:
      'Decision-makers, recruiters, and business owners search profiles and read practical posts to judge competence before hiring or buying. Even small, focused audiences produce high-value opportunities.',
    skillsNeeded: [
      'Clear professional profile writing (headline, About, Featured proof)',
      'Writing concise problem → process → result project breakdowns',
      'Thoughtful professional networking and commenting',
    ],
    howToStart: [
      'Clarify your LinkedIn objective: job search, freelance clients, reputation, or B2B sales.',
      'Rewrite your headline around the real problem you solve—not just "Student" or "Unemployed".',
      'Add 2 concrete portfolio projects or case studies in your Featured section.',
    ],
    whatContentWorks: [
      'Short project breakdowns showing what you built and why',
      'Lessons learned from real work, coursework, or client challenges',
      'Clean 4–6 slide PDF carousels explaining a practical framework',
    ],
    commonMistakes: [
      'Treating LinkedIn like YouTube and expecting direct ad-share payouts',
      'Cold-pitching strangers immediately after connecting without context',
      'Leaving your profile headline and Featured proof section empty',
    ],
    policySummary:
      'Follow LinkedIn Professional Community Policies: represent your identity and experience honestly and avoid spam automation.',
    policyUrl: 'https://www.linkedin.com/legal/professional-community-policies',
    alternativeBusinessOpportunities: [
      'Full-time or remote employment offers',
      'Freelance and consulting retainers',
      'B2B software demos, corporate workshops, and partnerships',
    ],
    starterAssignment:
      'Write a clear LinkedIn headline and a 150-word breakdown of one real project or skill you want employers or clients to notice.',
  },
  X: {
    platform: 'X',
    tagline: 'Concise writing, building in public, tech/industry networking & early adopters',
    usefulFor:
      'Sharing concise insights, documenting projects in public, connecting directly with builders and industry peers, and driving traffic to products or newsletters.',
    whoBenefits:
      'Software developers, writers, researchers, startup founders, analysts, and niche educators.',
    howItWorks:
      'Focused short posts, visual threads, and thoughtful replies inside niche communities build recognition fast with peers, customers, and employers.',
    skillsNeeded: [
      'Clear, concise writing without fluff',
      'Sharing screenshots, micro-demos, and real progress updates',
      'Consistent, respectful participation in niche discussions',
    ],
    howToStart: [
      'Set up a clear bio stating what you build, write about, or help people solve, plus one link.',
      'Follow 30 serious builders or practitioners in your field and leave thoughtful replies.',
      'Publish one weekly 4-post thread documenting something useful you built or learned.',
    ],
    whatContentWorks: [
      'Build-in-public progress logs with real screenshots or 20-second demo clips',
      'Actionable mini-guides and tool comparisons',
      'Thoughtful breakdowns of real industry problems',
    ],
    commonMistakes: [
      'Chasing outrage or arguments for impressions that never convert to real trust',
      'Assuming X Revenue Sharing pays in countries with restricted payout support',
      'Posting generic motivational quotes with zero proof of skill',
    ],
    policySummary:
      'Follow X Rules and Creator Monetization Standards; avoid spam, impersonation, and artificial engagement groups.',
    policyUrl: 'https://help.x.com/en/using-x/creator-revenue-sharing',
    alternativeBusinessOpportunities: [
      'Early beta users and SaaS product signups',
      'Freelance development, writing, and design leads',
      'Newsletter growth and digital product launches',
    ],
    starterAssignment:
      'Draft a 3-post X thread explaining one real problem you know how to solve, ending with a clear invitation for feedback.',
  },
  Pinterest: {
    platform: 'Pinterest',
    tagline: 'Visual search engine for evergreen traffic, product discovery & affiliate links',
    usefulFor:
      'Capturing high-intent searchers planning purchases, recipes, crafts, designs, or tutorials—sending steady traffic to your website, store, or YouTube channel for months.',
    whoBenefits:
      'Small e-commerce shops, artisans, recipe creators, interior/fashion designers, bloggers, educators, and faceless visual creators.',
    howItWorks:
      'Pinterest behaves like a visual search engine rather than a chronological feed. Well-titled Pins organized into keyword-clear boards continue receiving search clicks long after posting.',
    skillsNeeded: [
      'Clean vertical graphic design (2:3 aspect ratio in Canva/GIMP)',
      'Writing clear search-friendly Pin titles and board descriptions',
      'Linking each Pin to a helpful destination page or video',
    ],
    howToStart: [
      'Create a free Pinterest Business Account and claim your website or YouTube channel if available.',
      'Build 3–5 tightly focused boards matching real search phrases in your niche.',
      'Design and publish 5 clear vertical Pins linking to helpful guides, products, or tutorials.',
    ],
    whatContentWorks: [
      'Step-by-step infographics, checklists, and recipe/DIY cards',
      'Clean product photos with readable text overlays',
      'Faceless educational visuals pointing to longer tutorials or shops',
    ],
    commonMistakes: [
      'Expecting direct view payouts from Pinterest (Creator Rewards was retired)',
      'Linking Pins to broken pages or unrelated spam links',
      'Using unreadable tiny fonts on Pin graphics',
    ],
    policySummary:
      'Follow Pinterest Community Guidelines, respect image copyright, and disclose affiliate links clearly.',
    policyUrl: 'https://help.pinterest.com/en/business/article/get-a-business-account',
    alternativeBusinessOpportunities: [
      'Evergreen traffic to online stores, blogs, and YouTube channels',
      'Disclosed affiliate product recommendations',
      'Selling digital templates, printables, and handmade goods',
    ],
    starterAssignment:
      'Name 3 keyword-clear Pinterest boards you could create around your skill or product, plus 1 destination link for your first Pin.',
  },
};

export const YOUTUBE_8_LEVEL_CURRICULUM: LearningLevelModule[] = [
  {
    levelNumber: 1,
    id: 'yt-lvl-1',
    platform: 'YouTube',
    title: 'Understanding the Opportunity',
    subtitle: 'How YouTube works, direct vs. indirect income, and realistic growth',
    focusSummary:
      'Learn how viewers, creators, advertisers, and businesses interact on YouTube—and how to build legitimate value in your country without falling for overnight-money myths.',
    lessons: [
      {
        id: 'yt-l1-1',
        title: 'How YouTube works for ordinary skilled people',
        durationMinutes: 8,
        summary:
          'YouTube is both a global video library and the world’s second-largest search engine. You do not need to be a celebrity—teachers, developers, farmers, cooks, and mechanics succeed by answering real questions.',
        keyPoints: [
          'Viewers come to YouTube either to solve a specific problem (Search) or to learn/be entertained around a topic they care about (Home & Suggested).',
          'Advertisers pay YouTube to reach attentive audiences, and YouTube shares ad revenue with qualifying Partner Program channels.',
          'Businesses and clients also discover skilled people through tutorials and product demos—even when a channel has only a few hundred subscribers.',
        ],
        checklist: [
          { id: 'yt-c1-1', text: 'Identify whether your primary path is direct ad payouts, indirect business/client income, or both' },
          { id: 'yt-c1-2', text: 'Review your country’s official YouTube Partner Program status inside Kuzavane' },
        ],
        officialReference: {
          label: 'YouTube Partner Program overview',
          url: 'https://support.google.com/youtube/answer/72851',
        },
      },
      {
        id: 'yt-l1-2',
        title: 'Direct vs. indirect monetization & realistic timelines',
        durationMinutes: 10,
        summary:
          'Understand the difference between waiting for ad payouts and earning from skills, services, sponsorships, or products along the way—plus common misconceptions to avoid.',
        keyPoints: [
          'Direct monetization (YPP) requires reaching official subscriber and watch-hour/Shorts-view milestones and passing policy review.',
          'Indirect monetization (services, products, workshops, client work, honest affiliate links) can start generating legitimate value much earlier because 50 right viewers can include paying customers.',
          'Realistic growth takes steady practice: your first 10–20 videos are where you build clarity, confidence, and audience feedback—not instant wealth.',
        ],
        checklist: [
          { id: 'yt-c1-3', text: 'Write down one misconception about making money on YouTube you will avoid' },
        ],
      },
    ],
    practicalAssignment: {
      id: 'yt-assign-1',
      title: 'Practical Task: 3 Ways You Could Use YouTube',
      prompt:
        'Based on your existing skills, work, hobbies, or problems you know how to solve, write down three concrete ways you could use YouTube professionally.',
      placeholder:
        '1. Teach small business owners how to track daily shop stock...\n2. Demonstrate practical smartphone tutorials...\n3. Share beginner-friendly guides in my field...',
    },
  },
  {
    levelNumber: 2,
    id: 'yt-lvl-2',
    platform: 'YouTube',
    title: 'Discovering Your Niche',
    subtitle: 'Turn what you already know, do, or care about into a clear channel focus',
    focusSummary:
      'A niche is simply the clear topic and type of viewer your channel serves. Learn where niches come from and evaluate yours honestly across 6 criteria.',
    lessons: [
      {
        id: 'yt-l2-1',
        title: 'Where real niches come from (you already have one)',
        durationMinutes: 9,
        summary:
          'Your niche does not require inventing a fake persona. Strong channels grow from existing professions, hobbies, lived experience, or problems you have personally solved.',
        keyPoints: [
          'Examples: agriculture & agribusiness, software tutorials, cooking, personal finance education, photography, practical mechanics, fitness, local tourism, or business education.',
          'Ask yourself: What do friends or coworkers repeatedly ask me to explain? What skill could I demonstrate weekly for a year?',
        ],
        checklist: [
          { id: 'yt-c2-1', text: 'Complete the interactive Discover Your Niche workshop in Kuzavane' },
        ],
      },
      {
        id: 'yt-l2-2',
        title: 'Evaluating a niche honestly (6 sustainability checks)',
        durationMinutes: 10,
        summary:
          'Not every niche is equally profitable or sustainable. Test your idea before filming 20 videos.',
        keyPoints: [
          '1. Is there a real audience interested in this topic? 2. Do people actively search for it?',
          '3. Are existing channels already getting views (competition proves demand)? 4. Can you bring a clearer local, practical, or beginner-friendly perspective?',
          '5. Can you consistently create 25+ useful videos without burning out? 6. Does it support legitimate direct or indirect earning paths?',
        ],
        checklist: [
          { id: 'yt-c2-2', text: 'Verify at least 3 active channels in your topic area and note what you can explain more clearly' },
        ],
      },
    ],
    practicalAssignment: {
      id: 'yt-assign-2',
      title: 'Practical Task: Define Your Niche Statement',
      prompt:
        'Complete this sentence: "My channel helps [specific audience] learn/achieve [specific outcome] through [type of videos]."',
      placeholder:
        'Example: My channel helps East African small shopkeepers organize daily inventory and mobile-money records through 5-minute practical walkthroughs.',
    },
  },
  {
    levelNumber: 3,
    id: 'yt-lvl-3',
    platform: 'YouTube',
    title: 'Creating Your Account Properly',
    subtitle: 'Professional channel setup, branding, security, and privacy settings',
    focusSummary:
      'Set up your Google account and YouTube channel properly from day one so viewers immediately trust your presentation and your account stays secure for future monetization.',
    lessons: [
      {
        id: 'yt-l3-1',
        title: 'Channel creation, naming, profile image & banner',
        durationMinutes: 11,
        summary:
          'Small setup details make a beginner channel look trustworthy and intentional right away.',
        keyPoints: [
          'Create or use a dedicated Google Account with 2-Step Verification turned ON (mandatory for YPP eligibility).',
          'Pick a clear, pronounceable channel name aligned with your topic or your own name.',
          'Upload a clean, high-contrast profile image (portrait or crisp monogram) and a simple banner stating what viewers get from your channel.',
        ],
        checklist: [
          { id: 'yt-c3-1', text: 'Enable 2-Step Verification on your Google Account' },
          { id: 'yt-c3-2', text: 'Set channel name, handle, profile photo, and clear About description' },
          { id: 'yt-c3-3', text: 'Verify phone number inside YouTube Studio to unlock custom thumbnails and 15+ min uploads' },
        ],
        officialReference: {
          label: 'Create a YouTube channel (Official Guide)',
          url: 'https://support.google.com/youtube/answer/1646861',
        },
      },
      {
        id: 'yt-l3-2',
        title: 'Channel settings, public vs. private info & safety',
        durationMinutes: 8,
        summary:
          'Understand what stays private in YouTube Studio versus what appears publicly on your channel page.',
        keyPoints: [
          'Set your country of residence accurately in YouTube Studio → Settings → Channel (critical for monetization review).',
          'Use a dedicated public business/contact email—never publish your personal banking details or private phone number unless intentionally using WhatsApp Business.',
          'Configure default upload descriptions and audience ("Made for Kids" accuracy) properly.',
        ],
        checklist: [
          { id: 'yt-c3-4', text: 'Set accurate Country of Residence in YouTube Studio settings' },
          { id: 'yt-c3-5', text: 'Review public About links and confirm private details are protected' },
        ],
      },
    ],
    practicalAssignment: {
      id: 'yt-assign-3',
      title: 'Practical Task: Draft Your Channel About Description',
      prompt:
        'Write a concise 3-sentence channel description stating who your videos help, what topics you cover, and how viewers or clients can take the next step.',
      placeholder:
        'Welcome to [Channel Name]. Every week we share practical guides on...',
    },
  },
  {
    levelNumber: 4,
    id: 'yt-lvl-4',
    platform: 'YouTube',
    title: 'Understanding the Platform',
    subtitle: 'Search, recommendations, Shorts vs. long-form, CTR, and retention',
    focusSummary:
      'Learn what YouTube’s discovery systems actually measure so you improve every upload based on viewer behavior—while remembering no strategy guarantees views.',
    lessons: [
      {
        id: 'yt-l4-1',
        title: 'How viewers find your videos: Search, Home, Suggested & Shorts',
        durationMinutes: 10,
        summary:
          'Different traffic sources serve different goals. Beginners often gain their earliest consistent traction through Search and focused Shorts.',
        keyPoints: [
          'YouTube Search: Viewers actively typing a question ("how to register a business in Uganda", "how to fix..."). High intent and long shelf life.',
          'Home & Suggested: YouTube recommends videos based on a viewer’s watch history and satisfaction signals.',
          'Shorts vs. Long-form: Shorts introduce new viewers quickly; long-form videos build deep trust, watch hours, and client conversions.',
        ],
        checklist: [
          { id: 'yt-c4-1', text: 'List 5 real phrases beginners type into YouTube Search in your niche' },
        ],
      },
      {
        id: 'yt-l4-2',
        title: 'Core metrics explained: CTR, Retention, Watch Time & Consistency',
        durationMinutes: 11,
        summary:
          'Decode the metrics inside YouTube Studio without obsessing over vanity numbers.',
        keyPoints: [
          'Click-Through Rate (CTR): Percentage of people who click after seeing your title and thumbnail. Signals whether your packaging sparked clear interest.',
          'Audience Retention & Watch Time: How long viewers keep watching. Delivering on your title’s promise immediately in the first 30 seconds protects retention.',
          'Engagement & Consistency: Thoughtful comments, shares, and returning viewers signal satisfaction. No hack guarantees viral views—steady usefulness compounds.',
        ],
        checklist: [
          { id: 'yt-c4-2', text: 'Understand why high CTR with low retention means the title promised more than the video delivered' },
        ],
      },
    ],
    practicalAssignment: {
      id: 'yt-assign-4',
      title: 'Practical Task: Title & Value Promise Check',
      prompt:
        'Write one honest, searchable video title for your niche and describe in 1 sentence what viewers will see in the first 15 seconds.',
      placeholder:
        'Title: How to Track Daily Shop Stock Offline on Android (5-Minute Setup)\nFirst 15 seconds: Show a messy notebook vs. a 10-second stock alert on phone...',
    },
  },
  {
    levelNumber: 5,
    id: 'yt-lvl-5',
    platform: 'YouTube',
    title: 'Green Flags and Red Flags',
    subtitle: 'Platform safety, copyright, authenticity, and protecting monetization',
    focusSummary:
      'Protect your channel from demonetization, copyright strikes, and scams by mastering YouTube’s quality expectations before you scale.',
    lessons: [
      {
        id: 'yt-l5-1',
        title: 'Building a safe, policy-compliant channel that lasts',
        durationMinutes: 9,
        summary:
          'Many beginners accidentally disqualify themselves from monetization by re-uploading clips, using copyrighted music, or paying for fake subscribers.',
        keyPoints: [
          'Reused content without meaningful original commentary or transformation is one of the #1 reasons YPP applications are rejected.',
          'Buying subscribers, sub-for-sub schemes, or artificial view bots violates YouTube’s Fake Engagement Policy and can permanently terminate a channel.',
          'Always use royalty-free audio (such as YouTube Audio Library) and make honest, verifiable claims.',
        ],
        checklist: [
          { id: 'yt-c5-1', text: 'Review the Green Flags and Red Flags table below' },
          { id: 'yt-c5-2', text: 'Bookmark YouTube Audio Library for copyright-safe background music' },
        ],
        officialReference: {
          label: 'YouTube Community Guidelines & Policies',
          url: 'https://www.youtube.com/howyoutubeworks/policies/community-guidelines/',
        },
      },
    ],
    greenFlags: [
      'Original, useful content created from your own filming, voice, screen recordings, or commentary',
      'Clear, honest titles and accurate thumbnails that match the video',
      'Consistent, realistic publishing pace you can sustain',
      'Full respect for copyright (original footage + licensed/YouTube Audio Library music)',
      'Respect for Community Guidelines and viewer safety',
      'Genuine audience engagement (replying helpfully to real questions)',
      'Transparent descriptions, pricing, and affiliate disclosures',
    ],
    redFlags: [
      'Re-uploading copyrighted movies, TV shows, sports clips, or other creators’ videos without permission',
      'Misleading clickbait titles and fake thumbnails that trick viewers',
      'Buying subscribers, artificial views, or joining sub-for-sub schemes',
      'Spam uploads, repetitive automated low-value slideshows, or impersonation',
      'Promoting scams, gambling schemes, or guaranteed-wealth promises',
      'Dangerous misinformation or violating monetization policies',
    ],
    policyLinks: [
      {
        label: 'YouTube Channel Monetization Policies',
        url: 'https://support.google.com/youtube/answer/1311392',
      },
      {
        label: 'YouTube Copyright & Fair Use Guide',
        url: 'https://www.youtube.com/howyoutubeworks/policies/copyright/',
      },
      {
        label: 'Fake Engagement Policy',
        url: 'https://support.google.com/youtube/answer/3399767',
      },
    ],
    practicalAssignment: {
      id: 'yt-assign-5',
      title: 'Practical Task: Personal Quality & Safety Pledge',
      prompt:
        'List two red flags common in your topic area and explain how your channel will stay 100% original and trustworthy.',
      placeholder:
        '1. Avoid re-uploading copyrighted clips — I will record my own phone/screen demonstrations.\n2. Never promise guaranteed earnings — I will share real step-by-step processes...',
    },
  },
  {
    levelNumber: 6,
    id: 'yt-lvl-6',
    platform: 'YouTube',
    title: 'Creating Content (Face & Faceless Tracks)',
    subtitle: 'Practical production workflows matched to your comfort level and actual gear',
    focusSummary:
      'Start with the phone or computer you already own. Follow the Face Content path, the Faceless Content path, or both—with free and beginner-friendly tools.',
    lessons: [
      {
        id: 'yt-l6-face',
        title: 'Track A — Face Content: Camera presence, daylight & clear sound',
        durationMinutes: 12,
        track: 'face',
        summary:
          'You do not need a studio. Clear audio, facing a bright window, and talking as if helping one friend beat expensive cinema gear.',
        keyPoints: [
          'Plan 3–5 bullet points instead of memorizing every word so you sound natural.',
          'Lighting: Face a window with natural daylight behind your phone—avoid bright windows behind your back.',
          'Sound & Framing: Record in a quiet room with soft curtains/furniture to cut echo, position camera at eye level, and trim awkward pauses in CapCut or Kdenlive.',
        ],
        checklist: [
          { id: 'yt-c6-f1', text: 'Test a 30-second clip facing a daylight window and listen back to your audio clarity' },
          { id: 'yt-c6-f2', text: 'Practice delivering a 1-sentence hook straight into the lens' },
        ],
      },
      {
        id: 'yt-l6-faceless',
        title: 'Track B — Faceless Content: Screen demos, slides, voiceovers & B-roll',
        durationMinutes: 12,
        track: 'faceless',
        summary:
          'Prefer staying off camera? Millions of viewers love clear tutorials, overhead craft shots, narrated slides, and software walkthroughs where the work is the star.',
        keyPoints: [
          'Formats that shine faceless: software screen recordings (OBS Studio), overhead phone shots of cooking/crafts/repairs, narrated Canva slides, and product walkthroughs.',
          'Zoom in on small text or details so viewers watching on phones can read every step clearly.',
          'Record clean voiceovers in Audacity or your phone voice recorder close to your mouth in a quiet space.',
        ],
        checklist: [
          { id: 'yt-c6-fl1', text: 'Record a 45-second screen capture, slide narration, or hands-only demonstration' },
          { id: 'yt-c6-fl2', text: 'Verify on-screen text is legible on a small mobile screen' },
        ],
      },
      {
        id: 'yt-l6-diy',
        title: 'DIY basics vs. optional expert support',
        durationMinutes: 7,
        track: 'all',
        summary:
          'Learn simple trimming first so you stay independent—and know that hiring an editor or designer is always optional, never required to begin.',
        keyPoints: [
          'Basic editing is mostly cutting pauses, balancing voice volume, and adding clear titles.',
          'If you later want help scaling production, Kuzavane’s Connections hub lets you optionally hire editors, designers, or scriptwriters with transparent rates.',
        ],
        checklist: [
          { id: 'yt-c6-3', text: 'Pick one free or freemium editing tool from your equipment-matched list below' },
        ],
      },
    ],
    practicalAssignment: {
      id: 'yt-assign-6',
      title: 'Practical Task: Plan Your First Test Recording',
      prompt:
        'Describe your 60-second test recording: Face or Faceless format, which tool you will record with, and what single useful thing you will show.',
      placeholder:
        'Format: Faceless screen recording using OBS Studio + phone mic.\nTopic: Showing how to set up a clean monthly budget sheet in 60 seconds...',
    },
  },
  {
    levelNumber: 7,
    id: 'yt-lvl-7',
    platform: 'YouTube',
    title: 'Publishing and Growing',
    subtitle: 'Scripts, thumbnails, uploads, playlists, analytics, and sustainable routine',
    focusSummary:
      'Turn production into a repeatable weekly workflow: package videos clearly, publish cleanly, review viewer feedback, and improve one element per upload.',
    lessons: [
      {
        id: 'yt-l7-1',
        title: 'Packaging & uploading: Scripts, titles, thumbnails, descriptions & playlists',
        durationMinutes: 12,
        summary:
          'Great videos go unseen if packaging is unclear. Pair a readable 3–4 word thumbnail with a specific title and helpful description.',
        keyPoints: [
          'Simple video outline: 0–15s Problem/Promise → Step-by-step demonstration → Short recap & one clear next step.',
          'Thumbnails: High contrast, one visual focus, max 3–4 bold words—never repeat the exact title word-for-word.',
          'Descriptions & Playlists: Summarize key takeaways, add chapters/timestamps, include your relevant link, and group related videos into beginner Playlists.',
        ],
        checklist: [
          { id: 'yt-c7-1', text: 'Draft title + thumbnail concept BEFORE filming your video' },
          { id: 'yt-c7-2', text: 'Create at least one organized Playlist for your core topic' },
        ],
      },
      {
        id: 'yt-l7-2',
        title: 'Reading analytics & building a sustainable publishing routine',
        durationMinutes: 10,
        summary:
          'Treat every published video as feedback, not a verdict on your talent. Pick a realistic cadence (even 1 video every 1–2 weeks) and stick to it.',
        keyPoints: [
          'Check YouTube Studio 7 days after upload: look at where viewers dropped off and what comments asked next.',
          'Reply warmly to early viewers—their questions become your next 5 video topics.',
          'Track real business outcomes separately (website clicks, inquiries, leads) alongside views.',
        ],
        checklist: [
          { id: 'yt-c7-3', text: 'Choose a realistic publishing schedule (e.g., 1 video per week or 2 per month)' },
        ],
      },
    ],
    practicalAssignment: {
      id: 'yt-assign-7',
      title: 'Practical Task: Draft Your First 4-Video Mini-Calendar',
      prompt:
        'List 4 specific video ideas you can realistically produce over the next 4–8 weeks, including the viewer question each answers.',
      placeholder:
        'Video 1: ...\nVideo 2: ...\nVideo 3: ...\nVideo 4: ...',
    },
  },
  {
    levelNumber: 8,
    id: 'yt-lvl-8',
    platform: 'YouTube',
    title: 'Monetization and Business',
    subtitle: 'Qualifying for YPP plus sponsorships, services, products, and client pipelines',
    focusSummary:
      'Combine official YouTube Partner Program monetization (where supported in your country) with resilient business income streams that do not depend solely on ad RPM.',
    lessons: [
      {
        id: 'yt-l8-1',
        title: 'Qualifying for YouTube Partner Program & payout basics',
        durationMinutes: 11,
        summary:
          'Understand exact Tier 1 and Tier 2 milestones, AdSense setup, tax forms, and why 10,000 views never pays the exact same amount across channels.',
        keyPoints: [
          'Tier 1 (500 subs + 3 uploads in 90d + 3,000 watch hours or 3M Shorts views) unlocks Fan Funding & Shopping where available.',
          'Tier 2 (1,000 subs + 4,000 watch hours or 10M Shorts views) unlocks Watch Page & Shorts ad revenue sharing.',
          'Payment setup requires linking AdSense for YouTube, verifying identity/address, submitting tax information (e.g., US tax info in AdSense), and meeting AdSense payment thresholds.',
          'Revenue per 1,000 views (RPM) varies dramatically by viewer country, topic, ad format, and season—never rely on simplistic "per-view" promises.',
        ],
        checklist: [
          { id: 'yt-c8-1', text: 'Track progress toward Tier 1 / Tier 2 inside YouTube Studio → Earn tab' },
          { id: 'yt-c8-2', text: 'Prepare accurate identity and tax documentation before applying to AdSense' },
        ],
        officialReference: {
          label: 'Get paid on YouTube & AdSense basics',
          url: 'https://support.google.com/youtube/answer/72857',
        },
      },
      {
        id: 'yt-l8-2',
        title: 'Alternative earning models: Services, products, affiliates & partnerships',
        durationMinutes: 12,
        summary:
          'Sustainable creators diversify beyond ad revenue by turning viewer trust into legitimate products, services, and transparent brand partnerships.',
        keyPoints: [
          'Services & Consulting: Offer audits, tutoring, photography, coding, repairs, or advisory calls via a clear link in your video description.',
          'Digital & Physical Products: Sell templates, workshops, online courses, software, or physical goods shown naturally in your videos.',
          'Sponsorships & Affiliate Marketing: Partner only with products you genuinely stand behind and clearly disclose paid promotions.',
        ],
        checklist: [
          { id: 'yt-c8-3', text: 'Define at least one indirect business offer you can link in your descriptions alongside YPP growth' },
        ],
      },
    ],
    practicalAssignment: {
      id: 'yt-assign-8',
      title: 'Practical Task: Your 2-Pillar Monetization Plan',
      prompt:
        'Outline both your long-term platform monetization milestone (if eligible in your country) AND one indirect service, product, or client path you can build right now.',
      placeholder:
        'Direct milestone: Reach YPP Tier 1 & Tier 2 with original tutorials...\nIndirect income now: Offer 1-on-1 setup/consulting or sell my starter guide via description link...',
    },
  },
];

function buildIntroPlatformLevels(platform: Exclude<SocialPlatform, 'YouTube'>): LearningLevelModule[] {
  const guide = PLATFORM_GUIDES[platform];
  return [
    {
      levelNumber: 1,
      id: `${platform.toLowerCase()}-lvl-1`,
      platform,
      title: `Understanding ${platform} Opportunity`,
      subtitle: guide.tagline,
      focusSummary: `${guide.usefulFor} Ideal for: ${guide.whoBenefits}`,
      lessons: [
        {
          id: `${platform.toLowerCase()}-l1-1`,
          title: `How ${platform} works & who benefits most`,
          durationMinutes: 8,
          summary: guide.howItWorks,
          keyPoints: [
            `Core purpose: ${guide.usefulFor}`,
            `Best fit: ${guide.whoBenefits}`,
            `Skills needed: ${guide.skillsNeeded.join(' · ')}`,
          ],
          checklist: [
            { id: `${platform.toLowerCase()}-c1-1`, text: `Review ${platform} direct vs. indirect monetization in your country` },
            { id: `${platform.toLowerCase()}-c1-2`, text: `Decide your #1 business or career goal on ${platform}` },
          ],
          officialReference: {
            label: `${platform} Official Policy & Help Center`,
            url: guide.policyUrl,
          },
        },
        {
          id: `${platform.toLowerCase()}-l1-2`,
          title: `Getting started properly & common mistakes to avoid`,
          durationMinutes: 9,
          summary: `Start with a clear professional setup on ${platform} while avoiding beginner traps.`,
          keyPoints: [
            ...guide.howToStart,
            `Policy reminder: ${guide.policySummary}`,
          ],
          checklist: [
            { id: `${platform.toLowerCase()}-c1-3`, text: `Complete your ${platform} profile headline, bio, and clear contact/destination link` },
          ],
        },
      ],
      greenFlags: guide.whatContentWorks,
      redFlags: guide.commonMistakes,
      policyLinks: [{ label: `${platform} Official Policies`, url: guide.policyUrl }],
      practicalAssignment: {
        id: `${platform.toLowerCase()}-assign-1`,
        title: `Practical Task: Your First ${platform} Action`,
        prompt: guide.starterAssignment,
        placeholder: `Write your practical ${platform} draft or action plan here...`,
      },
    },
    {
      levelNumber: 2,
      id: `${platform.toLowerCase()}-lvl-2`,
      platform,
      title: `${platform} Content & Business Conversion`,
      subtitle: 'What works, practical formats, and legitimate indirect income paths',
      focusSummary: `Turn consistent ${platform} publishing into real inquiries, clients, traffic, or sales—even where direct creator payouts are unavailable.`,
      lessons: [
        {
          id: `${platform.toLowerCase()}-l2-1`,
          title: `Formats that work & turning attention into real opportunities`,
          durationMinutes: 10,
          summary: `Focus on high-trust content formats tailored specifically to ${platform} rather than cross-posting blindly.`,
          keyPoints: [
            ...guide.whatContentWorks.map((item) => `Format: ${item}`),
            ...guide.alternativeBusinessOpportunities.map((item) => `Income path: ${item}`),
          ],
          checklist: [
            { id: `${platform.toLowerCase()}-c2-1`, text: `Publish your first 3 focused pieces of content on ${platform}` },
            { id: `${platform.toLowerCase()}-c2-2`, text: `Log at least one real business outcome (clicks, inquiries, or leads) in Progress & Analytics` },
          ],
        },
      ],
      practicalAssignment: {
        id: `${platform.toLowerCase()}-assign-2`,
        title: `Practical Task: ${platform} 2-Week Content & Offer Plan`,
        prompt: `List 3 posts/videos you will publish on ${platform} and the specific indirect business or career outcome each should support.`,
        placeholder: 'Post 1: ...\nPost 2: ...\nPost 3: ...\nTarget business outcome: ...',
      },
    },
  ];
}

export const PLATFORM_CURRICULA: Record<SocialPlatform, LearningLevelModule[]> = {
  YouTube: YOUTUBE_8_LEVEL_CURRICULUM,
  TikTok: buildIntroPlatformLevels('TikTok'),
  Instagram: buildIntroPlatformLevels('Instagram'),
  Facebook: buildIntroPlatformLevels('Facebook'),
  LinkedIn: buildIntroPlatformLevels('LinkedIn'),
  X: buildIntroPlatformLevels('X'),
  Pinterest: buildIntroPlatformLevels('Pinterest'),
};
