import type {
  CountryPlatformMonetization,
  CountryRecord,
  SocialPlatform,
} from '../types/kuzavane';

export const LAST_VERIFIED_DATE = '2026-12-05';

export const COUNTRIES: CountryRecord[] = [
  { code: 'UG', name: 'Uganda', region: 'East Africa', hasVerifiedData: true },
  { code: 'KE', name: 'Kenya', region: 'East Africa', hasVerifiedData: true },
  { code: 'RW', name: 'Rwanda', region: 'East Africa', hasVerifiedData: true },
  { code: 'NG', name: 'Nigeria', region: 'West Africa', hasVerifiedData: true },
  { code: 'GB', name: 'United Kingdom', region: 'Europe', hasVerifiedData: true },
  { code: 'US', name: 'United States', region: 'North America', hasVerifiedData: true },
  // Additional searchable countries (honestly return "Needs verification" for direct platform payouts)
  { code: 'TZ', name: 'Tanzania', region: 'East Africa', hasVerifiedData: false },
  { code: 'GH', name: 'Ghana', region: 'West Africa', hasVerifiedData: false },
  { code: 'ZA', name: 'South Africa', region: 'Southern Africa', hasVerifiedData: false },
  { code: 'ET', name: 'Ethiopia', region: 'East Africa', hasVerifiedData: false },
  { code: 'EG', name: 'Egypt', region: 'North Africa', hasVerifiedData: false },
  { code: 'IN', name: 'India', region: 'South Asia', hasVerifiedData: false },
  { code: 'CA', name: 'Canada', region: 'North America', hasVerifiedData: false },
  { code: 'DE', name: 'Germany', region: 'Europe', hasVerifiedData: false },
  { code: 'FR', name: 'France', region: 'Europe', hasVerifiedData: false },
  { code: 'BR', name: 'Brazil', region: 'South America', hasVerifiedData: false },
  { code: 'AU', name: 'Australia', region: 'Oceania', hasVerifiedData: false },
  { code: 'AE', name: 'United Arab Emirates', region: 'Middle East', hasVerifiedData: false },
  { code: 'SG', name: 'Singapore', region: 'Southeast Asia', hasVerifiedData: false },
  { code: 'PH', name: 'Philippines', region: 'Southeast Asia', hasVerifiedData: false },
];

export const ALL_PLATFORMS: SocialPlatform[] = [
  'YouTube',
  'TikTok',
  'Instagram',
  'Facebook',
  'LinkedIn',
  'X',
  'Pinterest',
];

const YOUTUBE_OFFICIAL_SOURCES = [
  {
    label: 'YouTube Partner Program availability by country',
    url: 'https://support.google.com/youtube/answer/7101720',
  },
  {
    label: 'YouTube Partner Program overview & eligibility',
    url: 'https://support.google.com/youtube/answer/72851',
  },
  {
    label: 'YouTube channel monetization policies',
    url: 'https://support.google.com/youtube/answer/1311392',
  },
];

const YOUTUBE_ELIGIBILITY_STANDARD = [
  'Tier 1 (Early Fan Funding & Shopping): 500 subscribers + 3 public uploads in last 90 days + either 3,000 public long-form watch hours (365 days) or 3M public Shorts views (90 days).',
  'Tier 2 (Full Ad Revenue Sharing & YouTube Premium): 1,000 subscribers + either 4,000 valid public long-form watch hours (365 days) or 10M valid public Shorts views (90 days).',
  'Baseline rules: Follow YouTube channel monetization policies, 0 active Community Guidelines strikes, 2-Step Verification enabled, Advanced Features unlocked, and a linked AdSense for YouTube account.',
];

const COMMON_INDIRECT_METHODS: Record<SocialPlatform, string[]> = {
  YouTube: [
    'Client services & consulting inquiries from educational tutorials and demos',
    'Selling digital products, online courses, templates, or software subscriptions',
    'Brand sponsorships and honest product integrations',
    'Affiliate marketing with disclosed product links in descriptions',
    'Customer acquisition for an existing local or online business',
  ],
  TikTok: [
    'Attracting local customers to physical shops, restaurants, or service businesses via bio/WhatsApp links',
    'Freelance client inquiries (videography, design, coding, tutoring, repairs)',
    'Brand sponsorships and UGC (user-generated content) partnerships',
    'Directing short-form viewers to a website, catalog, or YouTube channel',
    'Selling physical products, digital guides, or event tickets',
  ],
  Instagram: [
    'Visual storefront driving DM and WhatsApp inquiries for products or services',
    'Brand partnerships, sponsored Reels, and local business promotions',
    'Booking photography, design, coaching, or freelance clients',
    'Selling physical goods or courses via bio link and Highlights',
  ],
  Facebook: [
    'Local community sales and WhatsApp customer inquiries via Business Pages',
    'Promoting workshops, services, agriculture supplies, or retail stock to regional buyers',
    'Building paid communities, group memberships, or local event registrations',
    'Brand collaborations with regional businesses',
  ],
  LinkedIn: [
    'Landing employment, remote roles, or technical contracts',
    'Generating qualified B2B leads for software, agencies, or consulting services',
    'Selling B2B workshops, corporate training, or advisory retainers',
    'Building professional reputation and inbound speaking/partnership invitations',
  ],
  X: [
    'Attracting early adopters, beta testers, and SaaS customers by building in public',
    'Landing freelance engineering, writing, or design clients via demonstrated expertise',
    'Driving newsletter signups, digital product sales, and consulting calls',
    'Sponsored posts or brand partnerships in technical/business niches',
  ],
  Pinterest: [
    'Long-lived search traffic to blogs, online stores, portfolios, or YouTube tutorials',
    'Affiliate marketing for recipes, DIY gear, fashion, home design, or digital templates',
    'Product discovery for e-commerce, handmade crafts, and visual services',
    'Lead magnets and email list growth from searchable evergreen pins',
  ],
};

function makeYouTubeVerifiedRecord(countryCode: string, countryName: string): CountryPlatformMonetization {
  return {
    countryCode,
    countryName,
    platform: 'YouTube',
    directAvailability: 'Officially available',
    directSummary: `The YouTube Partner Program (YPP) is officially available in ${countryName}. Eligible channels can apply directly inside YouTube Studio once they satisfy policy and watch-time/view thresholds.`,
    supportedFeatures: [
      'Watch Page & Shorts Feed Ad Revenue Sharing (Tier 2)',
      'YouTube Premium Revenue Share (Tier 2)',
      'Fan Funding features such as Channel Memberships, Super Chat, Super Stickers, and Super Thanks (subject to feature-level country rollout)',
    ],
    eligibilityRequirements: YOUTUBE_ELIGIBILITY_STANDARD,
    adRevenueExplanation:
      'Advertisers pay Google Ads to place ads before, during, or beside eligible videos. YouTube shares a portion of net ad revenue with Partner Program creators based on valid views, advertiser demand, viewer geography, and niche—views never translate into a fixed guaranteed payout.',
    indirectMethods: COMMON_INDIRECT_METHODS.YouTube,
    officialSources: YOUTUBE_OFFICIAL_SOURCES,
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  };
}

const VERIFIED_RECORDS: Record<string, CountryPlatformMonetization> = {
  // === UGANDA (UG) ===
  'UG:YouTube': makeYouTubeVerifiedRecord('UG', 'Uganda'),
  'UG:TikTok': {
    countryCode: 'UG',
    countryName: 'Uganda',
    platform: 'TikTok',
    directAvailability: 'Not directly available',
    directSummary:
      'TikTok’s Creator Rewards Program (direct view-based payouts for 1+ minute videos) is NOT officially available in Uganda. However, TikTok remains a powerful free discovery channel in Uganda for indirect income.',
    supportedFeatures: [
      'Organic short-form discovery via For You feed (no follower minimum required to get discovered)',
      'Business Account with contact links and campaign analytics',
    ],
    eligibilityRequirements: [
      'Creator Rewards Program currently supports select markets (such as US, UK, France, Germany, Japan, South Korea, Brazil, Mexico) — Uganda is not on the supported country list.',
      'For business/indirect use: follow TikTok Community Guidelines and switch to a Business or Creator account to access basic analytics and bio links.',
    ],
    adRevenueExplanation:
      'Because Uganda is not enrolled in TikTok Creator Rewards, views alone do not generate direct TikTok ad-share payouts. Instead, Ugandan creators and businesses monetize TikTok indirectly through customer inquiries, product sales, services, and brand sponsorships.',
    indirectMethods: COMMON_INDIRECT_METHODS.TikTok,
    officialSources: [
      {
        label: 'TikTok Creator Rewards Program Help Center',
        url: 'https://support.tiktok.com/en/business-and-creator/creator-rewards-program/creator-rewards-program',
      },
      {
        label: 'TikTok Community Guidelines',
        url: 'https://www.tiktok.com/community-guidelines/en/',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'UG:Facebook': {
    countryCode: 'UG',
    countryName: 'Uganda',
    platform: 'Facebook',
    directAvailability: 'Officially available',
    directSummary:
      'Uganda is included in Meta’s expanded Facebook Content Monetization eligibility list for compliant Pages and Professional Mode profiles, alongside strong indirect local business sales.',
    supportedFeatures: [
      'Facebook Content Monetization (performance-based earnings across Reels, videos, and posts for eligible accounts)',
      'Professional Mode & Facebook Business Pages with WhatsApp inquiry integration',
    ],
    eligibilityRequirements: [
      'Must reside in an eligible country (Uganda is supported on Meta’s expansion list) and be at least 18 years old.',
      'Strictly follow Facebook Partner Monetization Policies and Content Monetization Policies (original content only; no unoriginal re-uploads).',
      'Meet active account/Page invite or eligibility criteria inside Meta Business Suite / Professional Dashboard and link a supported payout account.',
    ],
    adRevenueExplanation:
      'Meta pays eligible creators based on authentic views, engagement, and advertiser placement across Reels, longer videos, and posts. Eligibility is evaluated inside Professional Dashboard and payout rates fluctuate by audience and advertiser demand.',
    indirectMethods: COMMON_INDIRECT_METHODS.Facebook,
    officialSources: [
      {
        label: 'Meta Partner Monetization Policies',
        url: 'https://www.facebook.com/business/help/169845596919485',
      },
      {
        label: 'Facebook Content Monetization Overview',
        url: 'https://creators.facebook.com/tools/facebook-content-monetization',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'UG:Instagram': {
    countryCode: 'UG',
    countryName: 'Uganda',
    platform: 'Instagram',
    directAvailability: 'Limited features',
    directSummary:
      'Uganda has limited native Instagram monetization (such as Instagram Gifts for eligible professional accounts), while the largest reliable earnings come from indirect client acquisition, brand deals, and visual product sales.',
    supportedFeatures: [
      'Instagram Gifts (eligible Professional accounts in supported rollout countries including Uganda)',
      'Professional Account insights, Reels discovery, and direct DM/WhatsApp inquiry buttons',
    ],
    eligibilityRequirements: [
      'Switch to a Professional Account (Creator or Business) and be at least 18 years old.',
      'Comply with Instagram Partner Monetization Policies and Community Standards.',
      'Feature-specific payout availability is confirmed directly inside Professional Dashboard → Monetization.',
    ],
    adRevenueExplanation:
      'Instagram does not offer a universal ad-share model like YouTube. Native creator payouts depend on select fan-support features like Gifts where rolled out, making indirect monetization (services, local sales, brand partnerships) the primary business strategy.',
    indirectMethods: COMMON_INDIRECT_METHODS.Instagram,
    officialSources: [
      {
        label: 'Instagram Partner Monetization Policies',
        url: 'https://help.instagram.com/512371932629820',
      },
      {
        label: 'Instagram Gifts Availability',
        url: 'https://help.instagram.com/523408036294825',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'UG:LinkedIn': {
    countryCode: 'UG',
    countryName: 'Uganda',
    platform: 'LinkedIn',
    directAvailability: 'Indirect business model',
    directSummary:
      'LinkedIn does not offer a YouTube-style direct ad-revenue payout program in Uganda (or globally). Its economic value is indirect: jobs, consulting clients, B2B sales, and professional reputation.',
    supportedFeatures: [
      'Full Professional Profile, Featured portfolio links, Newsletters, and Company Pages',
      'Direct B2B networking, service pages, and job discovery',
    ],
    eligibilityRequirements: [
      'No follower minimum is required to land a job interview, freelance contract, or B2B client on LinkedIn.',
      'Follow LinkedIn Professional Community Policies and maintain an authentic personal profile.',
    ],
    adRevenueExplanation:
      'LinkedIn earns revenue from recruiters and B2B advertisers rather than sharing ad payouts with general creators. Users earn directly from employers and clients who discover their expertise.',
    indirectMethods: COMMON_INDIRECT_METHODS.LinkedIn,
    officialSources: [
      {
        label: 'LinkedIn Professional Community Policies',
        url: 'https://www.linkedin.com/legal/professional-community-policies',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'UG:X': {
    countryCode: 'UG',
    countryName: 'Uganda',
    platform: 'X',
    directAvailability: 'Not directly available',
    directSummary:
      'Native automated payout integration for X Creator Revenue Sharing is currently limited/unsupported for Uganda compared to Stripe-supported markets. Use X primarily for indirect networking, tech visibility, and client leads.',
    supportedFeatures: [
      'Public threads, Communities, Spaces, and portfolio/product link sharing',
      'Direct networking with founders, employers, and global peers',
    ],
    eligibilityRequirements: [
      'Direct Creator Revenue Sharing requires X Premium, follower and 3-month impression thresholds, plus a supported payout country via X’s payment processor (Uganda payout availability is restricted — check X Monetization settings directly).',
    ],
    adRevenueExplanation:
      'X shares ad revenue from verified-user replies only in supported payout regions. Even without direct payouts, concise build-in-public updates and writing on X attract freelance work, beta users, and partnerships.',
    indirectMethods: COMMON_INDIRECT_METHODS.X,
    officialSources: [
      {
        label: 'X Creator Revenue Sharing Help Center',
        url: 'https://help.x.com/en/using-x/creator-revenue-sharing',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'UG:Pinterest': {
    countryCode: 'UG',
    countryName: 'Uganda',
    platform: 'Pinterest',
    directAvailability: 'Indirect business model',
    directSummary:
      'Pinterest retired its direct Creator Rewards payouts globally. In Uganda and worldwide, Pinterest generates income indirectly by sending evergreen visual search traffic to websites, online stores, YouTube videos, and affiliate offers.',
    supportedFeatures: [
      'Free Pinterest Business Account with Pin analytics and outbound destination links',
      'Evergreen search boards for products, tutorials, crafts, recipes, and design portfolios',
    ],
    eligibilityRequirements: [
      'Free Business Account setup; no follower minimum required to attach outbound links to Pins.',
      'Follow Pinterest Community Guidelines and disclose affiliate links transparently.',
    ],
    adRevenueExplanation:
      'Pinterest operates as a visual search engine rather than a direct creator payout network. Value comes from consistent outbound clicks to your products, services, YouTube channel, or affiliate pages.',
    indirectMethods: COMMON_INDIRECT_METHODS.Pinterest,
    officialSources: [
      {
        label: 'Pinterest Business & Creator Help',
        url: 'https://help.pinterest.com/en/business/article/get-a-business-account',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },

  // === KENYA (KE) ===
  'KE:YouTube': makeYouTubeVerifiedRecord('KE', 'Kenya'),
  'KE:TikTok': {
    countryCode: 'KE',
    countryName: 'Kenya',
    platform: 'TikTok',
    directAvailability: 'Not directly available',
    directSummary:
      'TikTok Creator Rewards Program is not currently available in Kenya. Kenyan creators and businesses earn primarily through indirect brand partnerships, local product sales, and client services.',
    supportedFeatures: ['Organic short-form reach', 'Business Account & campaign analytics'],
    eligibilityRequirements: [
      'Creator Rewards Program is restricted to select regions outside Kenya.',
      'Follow TikTok Community Guidelines and use clear bio/WhatsApp links for business inquiries.',
    ],
    adRevenueExplanation:
      'Without direct view-based Creator Rewards in Kenya, treat TikTok as a discovery funnel into WhatsApp orders, websites, consulting, or YouTube.',
    indirectMethods: COMMON_INDIRECT_METHODS.TikTok,
    officialSources: [
      {
        label: 'TikTok Creator Rewards Program Help Center',
        url: 'https://support.tiktok.com/en/business-and-creator/creator-rewards-program/creator-rewards-program',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'KE:Facebook': {
    countryCode: 'KE',
    countryName: 'Kenya',
    platform: 'Facebook',
    directAvailability: 'Officially available',
    directSummary:
      'Kenya is officially supported by Meta for Facebook creator monetization (Content Monetization / In-Stream Ads & Stars for eligible Pages and Professional Mode profiles).',
    supportedFeatures: [
      'Facebook Content Monetization & In-Stream Ads (for eligible Pages/Profiles)',
      'Facebook Business Pages and WhatsApp direct commerce',
    ],
    eligibilityRequirements: [
      'Reside in Kenya (supported country), be 18+, comply with Meta Partner Monetization Policies, and meet threshold/invite checks inside Professional Dashboard.',
    ],
    adRevenueExplanation:
      'Meta shares ad and performance revenue on compliant original Reels, videos, and posts once payout setup is approved.',
    indirectMethods: COMMON_INDIRECT_METHODS.Facebook,
    officialSources: [
      {
        label: 'Meta Partner Monetization Policies',
        url: 'https://www.facebook.com/business/help/169845596919485',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'KE:Instagram': {
    countryCode: 'KE',
    countryName: 'Kenya',
    platform: 'Instagram',
    directAvailability: 'Not directly available',
    directSummary:
      'Core native Instagram payout tools (Gifts/Subscriptions) are not broadly available in Kenya. Kenyan professionals monetize Instagram effectively through brand deals, client bookings, and shop inquiries.',
    supportedFeatures: ['Professional Account analytics', 'Reels discovery & DM commerce'],
    eligibilityRequirements: [
      'Switch to a Professional Account; check Professional Dashboard periodically for regional Meta rollouts.',
    ],
    adRevenueExplanation:
      'Instagram focuses on indirect commercial outcomes in Kenya rather than direct per-view ad payouts.',
    indirectMethods: COMMON_INDIRECT_METHODS.Instagram,
    officialSources: [
      {
        label: 'Instagram Partner Monetization Policies',
        url: 'https://help.instagram.com/512371932629820',
      },
    ],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'KE:LinkedIn': {
    ...({} as CountryPlatformMonetization),
    countryCode: 'KE',
    countryName: 'Kenya',
    platform: 'LinkedIn',
    directAvailability: 'Indirect business model',
    directSummary:
      'LinkedIn operates an indirect business model globally—no direct ad payouts, but strong ROI in Kenya for tech careers, consulting, and B2B client acquisition.',
    supportedFeatures: ['Professional Profile, Services, Newsletters, and Company Pages'],
    eligibilityRequirements: ['Authentic personal profile adhering to LinkedIn Professional Community Policies.'],
    adRevenueExplanation: 'LinkedIn does not share feed ad revenue with creators; revenue comes from clients, employers, and B2B buyers.',
    indirectMethods: COMMON_INDIRECT_METHODS.LinkedIn,
    officialSources: [{ label: 'LinkedIn Professional Community Policies', url: 'https://www.linkedin.com/legal/professional-community-policies' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'KE:X': {
    countryCode: 'KE',
    countryName: 'Kenya',
    platform: 'X',
    directAvailability: 'Officially available',
    directSummary:
      'Kenya is supported for X Creator Revenue Sharing for eligible Premium accounts meeting impression and follower requirements, alongside strong indirect networking opportunities.',
    supportedFeatures: ['Creator Revenue Sharing (with X Premium & thresholds)', 'Creator Subscriptions'],
    eligibilityRequirements: [
      'Active X Premium subscription, minimum verified follower & 3-month organic impression thresholds (check X Monetization tab for exact live figures), and verified payout account.',
    ],
    adRevenueExplanation:
      'Revenue share is derived from ads shown in replies to your posts from verified users—highly variable and never guaranteed.',
    indirectMethods: COMMON_INDIRECT_METHODS.X,
    officialSources: [{ label: 'X Creator Revenue Sharing', url: 'https://help.x.com/en/using-x/creator-revenue-sharing' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'KE:Pinterest': {
    countryCode: 'KE',
    countryName: 'Kenya',
    platform: 'Pinterest',
    directAvailability: 'Indirect business model',
    directSummary:
      'Pinterest does not pay creators directly per view in Kenya; it drives evergreen search traffic to online shops, blogs, tutorials, and affiliate offers.',
    supportedFeatures: ['Business Account analytics & outbound Pin links'],
    eligibilityRequirements: ['Free Business Account and compliance with Community Guidelines.'],
    adRevenueExplanation: 'Visual search traffic converts on your external website, store, or YouTube channel.',
    indirectMethods: COMMON_INDIRECT_METHODS.Pinterest,
    officialSources: [{ label: 'Pinterest Business Help', url: 'https://help.pinterest.com/en/business/article/get-a-business-account' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },

  // === RWANDA (RW) ===
  'RW:YouTube': makeYouTubeVerifiedRecord('RW', 'Rwanda'),
  'RW:TikTok': {
    countryCode: 'RW',
    countryName: 'Rwanda',
    platform: 'TikTok',
    directAvailability: 'Not directly available',
    directSummary:
      'TikTok Creator Rewards Program is not currently available in Rwanda. Use TikTok for rapid organic discovery into services, local businesses, and sponsorships.',
    supportedFeatures: ['Organic short-form discovery', 'Business Account analytics'],
    eligibilityRequirements: ['Creator Rewards is limited to select supported markets outside Rwanda.'],
    adRevenueExplanation: 'Views in Rwanda do not earn direct Creator Rewards payouts; focus on indirect conversions and brand work.',
    indirectMethods: COMMON_INDIRECT_METHODS.TikTok,
    officialSources: [{ label: 'TikTok Creator Rewards Program', url: 'https://support.tiktok.com/en/business-and-creator/creator-rewards-program/creator-rewards-program' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'RW:LinkedIn': {
    countryCode: 'RW',
    countryName: 'Rwanda',
    platform: 'LinkedIn',
    directAvailability: 'Indirect business model',
    directSummary:
      'LinkedIn monetizes indirectly in Rwanda through employment, regional tech consulting, B2B leads, and thought leadership.',
    supportedFeatures: ['Professional Profile, Services, Newsletters, Company Pages'],
    eligibilityRequirements: ['No follower minimum; adhere to LinkedIn Professional Community Policies.'],
    adRevenueExplanation: 'No direct creator ad payouts; users earn through employers, retainers, and B2B clients.',
    indirectMethods: COMMON_INDIRECT_METHODS.LinkedIn,
    officialSources: [{ label: 'LinkedIn Policies', url: 'https://www.linkedin.com/legal/professional-community-policies' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'RW:Pinterest': {
    countryCode: 'RW',
    countryName: 'Rwanda',
    platform: 'Pinterest',
    directAvailability: 'Indirect business model',
    directSummary:
      'Pinterest uses an indirect visual-search traffic model globally, including Rwanda—direct creator payouts are not offered.',
    supportedFeatures: ['Business Account analytics & outbound links'],
    eligibilityRequirements: ['Free Business Account; follow Pinterest Community Guidelines.'],
    adRevenueExplanation: 'Income comes from external website traffic, product orders, and affiliate links.',
    indirectMethods: COMMON_INDIRECT_METHODS.Pinterest,
    officialSources: [{ label: 'Pinterest Business Help', url: 'https://help.pinterest.com/en/business/article/get-a-business-account' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },

  // === NIGERIA (NG) ===
  'NG:YouTube': makeYouTubeVerifiedRecord('NG', 'Nigeria'),
  'NG:TikTok': {
    countryCode: 'NG',
    countryName: 'Nigeria',
    platform: 'TikTok',
    directAvailability: 'Not directly available',
    directSummary:
      'TikTok Creator Rewards Program is not currently available in Nigeria. Creators earn indirectly via sponsorships, digital/physical sales, and client inquiries.',
    supportedFeatures: ['Organic short-form discovery', 'Business Account tools'],
    eligibilityRequirements: ['Creator Rewards is unavailable in Nigeria; check TikTok Creator Center for any future regional rollout.'],
    adRevenueExplanation: 'No direct view-based Creator Rewards payout in Nigeria; prioritize indirect conversion paths.',
    indirectMethods: COMMON_INDIRECT_METHODS.TikTok,
    officialSources: [{ label: 'TikTok Creator Rewards Program', url: 'https://support.tiktok.com/en/business-and-creator/creator-rewards-program/creator-rewards-program' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'NG:Facebook': {
    countryCode: 'NG',
    countryName: 'Nigeria',
    platform: 'Facebook',
    directAvailability: 'Officially available',
    directSummary:
      'Nigeria is officially supported by Meta for Facebook creator monetization (Content Monetization / In-Stream Ads for eligible Pages and Professional Mode accounts).',
    supportedFeatures: ['Facebook Content Monetization & In-Stream Ads', 'Business Pages & WhatsApp inquiries'],
    eligibilityRequirements: ['Reside in Nigeria, be 18+, follow Meta Partner Monetization Policies, and meet Professional Dashboard eligibility checks.'],
    adRevenueExplanation: 'Meta pays eligible creators based on original content performance and advertiser demand.',
    indirectMethods: COMMON_INDIRECT_METHODS.Facebook,
    officialSources: [{ label: 'Meta Partner Monetization Policies', url: 'https://www.facebook.com/business/help/169845596919485' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'NG:Instagram': {
    countryCode: 'NG',
    countryName: 'Nigeria',
    platform: 'Instagram',
    directAvailability: 'Not directly available',
    directSummary:
      'Native Instagram Gifts and Subscriptions are not broadly supported in Nigeria, though Instagram is heavily used for indirect commerce, brand deals, and service bookings.',
    supportedFeatures: ['Professional Account insights', 'Reels discovery & DM sales'],
    eligibilityRequirements: ['Professional Account setup; check Professional Dashboard for feature availability.'],
    adRevenueExplanation: 'Monetization in Nigeria relies on indirect sponsorships, product sales, and client bookings.',
    indirectMethods: COMMON_INDIRECT_METHODS.Instagram,
    officialSources: [{ label: 'Instagram Partner Monetization Policies', url: 'https://help.instagram.com/512371932629820' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'NG:LinkedIn': {
    countryCode: 'NG',
    countryName: 'Nigeria',
    platform: 'LinkedIn',
    directAvailability: 'Indirect business model',
    directSummary: 'LinkedIn monetizes indirectly globally—no ad payout share, focused on careers, B2B consulting, and services.',
    supportedFeatures: ['Professional Profile, Services, Newsletters, Company Pages'],
    eligibilityRequirements: ['Authentic profile following LinkedIn policies.'],
    adRevenueExplanation: 'No direct creator ad payout; revenue comes from clients and employers.',
    indirectMethods: COMMON_INDIRECT_METHODS.LinkedIn,
    officialSources: [{ label: 'LinkedIn Policies', url: 'https://www.linkedin.com/legal/professional-community-policies' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'NG:X': {
    countryCode: 'NG',
    countryName: 'Nigeria',
    platform: 'X',
    directAvailability: 'Officially available',
    directSummary:
      'Nigeria is supported for X Creator Revenue Sharing for eligible Premium accounts meeting impression, follower, and payout setup requirements.',
    supportedFeatures: ['Creator Revenue Sharing (X Premium)', 'Creator Subscriptions'],
    eligibilityRequirements: ['X Premium subscription, verified impression & follower thresholds inside X Monetization settings, and linked payout account.'],
    adRevenueExplanation: 'Ad share comes from verified-user reply impressions and varies significantly by engagement and advertiser spend.',
    indirectMethods: COMMON_INDIRECT_METHODS.X,
    officialSources: [{ label: 'X Creator Revenue Sharing', url: 'https://help.x.com/en/using-x/creator-revenue-sharing' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'NG:Pinterest': {
    countryCode: 'NG',
    countryName: 'Nigeria',
    platform: 'Pinterest',
    directAvailability: 'Indirect business model',
    directSummary: 'Pinterest drives evergreen search traffic to external stores, blogs, and affiliate links—no direct view payouts.',
    supportedFeatures: ['Business Account analytics & outbound Pin links'],
    eligibilityRequirements: ['Free Business Account following Pinterest Community Guidelines.'],
    adRevenueExplanation: 'Income comes from external website conversions rather than platform view payouts.',
    indirectMethods: COMMON_INDIRECT_METHODS.Pinterest,
    officialSources: [{ label: 'Pinterest Business Help', url: 'https://help.pinterest.com/en/business/article/get-a-business-account' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },

  // === UNITED KINGDOM (GB) ===
  'GB:YouTube': makeYouTubeVerifiedRecord('GB', 'United Kingdom'),
  'GB:TikTok': {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    platform: 'TikTok',
    directAvailability: 'Officially available',
    directSummary:
      'The United Kingdom is officially supported for TikTok’s Creator Rewards Program for qualifying original videos longer than 1 minute.',
    supportedFeatures: ['TikTok Creator Rewards Program', 'TikTok Shop & Creator Marketplace'],
    eligibilityRequirements: [
      'Reside in the UK, be 18+, meet follower and 30-day qualified view requirements shown in TikTok Studio, and publish original 1+ minute videos following Community Guidelines.',
    ],
    adRevenueExplanation:
      'TikTok calculates rewards per 1,000 qualified views based on originality, watch time, search value, and audience engagement.',
    indirectMethods: COMMON_INDIRECT_METHODS.TikTok,
    officialSources: [{ label: 'TikTok Creator Rewards Program', url: 'https://support.tiktok.com/en/business-and-creator/creator-rewards-program/creator-rewards-program' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'GB:Facebook': {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    platform: 'Facebook',
    directAvailability: 'Officially available',
    directSummary: 'United Kingdom creators have access to Meta’s Facebook Content Monetization suite upon meeting eligibility criteria.',
    supportedFeatures: ['Facebook Content Monetization (Reels, Videos, Posts)', 'Stars & Subscriptions'],
    eligibilityRequirements: ['UK residency, 18+, Meta Partner Monetization compliance, and Professional Dashboard invite/eligibility verification.'],
    adRevenueExplanation: 'Performance-based payouts reflect authentic reach, retention, and ad placement across eligible formats.',
    indirectMethods: COMMON_INDIRECT_METHODS.Facebook,
    officialSources: [{ label: 'Meta Partner Monetization Policies', url: 'https://www.facebook.com/business/help/169845596919485' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'GB:Instagram': {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    platform: 'Instagram',
    directAvailability: 'Officially available',
    directSummary: 'United Kingdom creators can access native Instagram monetization tools including Subscriptions, Gifts, and Badges alongside indirect brand/business income.',
    supportedFeatures: ['Instagram Subscriptions', 'Instagram Gifts & Live Badges', 'Branded Content tools'],
    eligibilityRequirements: ['Professional Account, UK residency, 18+, and compliance with Instagram Partner Monetization Policies.'],
    adRevenueExplanation: 'Native tools center on fan subscriptions and gifts rather than direct feed ad sharing.',
    indirectMethods: COMMON_INDIRECT_METHODS.Instagram,
    officialSources: [{ label: 'Instagram Partner Monetization Policies', url: 'https://help.instagram.com/512371932629820' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'GB:LinkedIn': {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    platform: 'LinkedIn',
    directAvailability: 'Indirect business model',
    directSummary: 'LinkedIn monetizes indirectly in the UK via employment, B2B consulting, and client acquisition—not direct ad payouts.',
    supportedFeatures: ['Professional Profile, Services, Newsletters, Company Pages'],
    eligibilityRequirements: ['Authentic profile following LinkedIn policies.'],
    adRevenueExplanation: 'No direct creator ad payout program.',
    indirectMethods: COMMON_INDIRECT_METHODS.LinkedIn,
    officialSources: [{ label: 'LinkedIn Policies', url: 'https://www.linkedin.com/legal/professional-community-policies' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'GB:X': {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    platform: 'X',
    directAvailability: 'Officially available',
    directSummary: 'United Kingdom is officially supported for X Creator Revenue Sharing and Creator Subscriptions for qualifying Premium accounts.',
    supportedFeatures: ['Creator Revenue Sharing', 'Creator Subscriptions'],
    eligibilityRequirements: ['X Premium subscription, verified impression & follower criteria in X Monetization settings, and Stripe payout verification.'],
    adRevenueExplanation: 'Shares revenue from ads shown in replies from verified accounts; earnings fluctuate heavily.',
    indirectMethods: COMMON_INDIRECT_METHODS.X,
    officialSources: [{ label: 'X Creator Revenue Sharing', url: 'https://help.x.com/en/using-x/creator-revenue-sharing' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'GB:Pinterest': {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    platform: 'Pinterest',
    directAvailability: 'Indirect business model',
    directSummary: 'Pinterest drives visual search traffic to websites, online stores, and affiliate links—direct Creator Rewards payouts were retired.',
    supportedFeatures: ['Business Account analytics & Shopping/Product Pins'],
    eligibilityRequirements: ['Free Business Account following Pinterest Community Guidelines.'],
    adRevenueExplanation: 'Indirect traffic and commerce model.',
    indirectMethods: COMMON_INDIRECT_METHODS.Pinterest,
    officialSources: [{ label: 'Pinterest Business Help', url: 'https://help.pinterest.com/en/business/article/get-a-business-account' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },

  // === UNITED STATES (US) ===
  'US:YouTube': makeYouTubeVerifiedRecord('US', 'United States'),
  'US:TikTok': {
    countryCode: 'US',
    countryName: 'United States',
    platform: 'TikTok',
    directAvailability: 'Officially available',
    directSummary: 'The United States is officially supported for TikTok Creator Rewards Program for qualifying original 1+ minute videos.',
    supportedFeatures: ['TikTok Creator Rewards Program', 'TikTok Shop & Creator Marketplace'],
    eligibilityRequirements: ['US residency, 18+, follower & 30-day qualified view minimums in TikTok Studio, and original content compliance.'],
    adRevenueExplanation: 'Payouts depend on qualified views, retention, originality, and search relevance.',
    indirectMethods: COMMON_INDIRECT_METHODS.TikTok,
    officialSources: [{ label: 'TikTok Creator Rewards Program', url: 'https://support.tiktok.com/en/business-and-creator/creator-rewards-program/creator-rewards-program' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'US:Facebook': {
    countryCode: 'US',
    countryName: 'United States',
    platform: 'Facebook',
    directAvailability: 'Officially available',
    directSummary: 'United States creators have full access to Meta’s Facebook Content Monetization suite upon meeting eligibility checks.',
    supportedFeatures: ['Facebook Content Monetization', 'Stars & Subscriptions'],
    eligibilityRequirements: ['US residency, 18+, Meta Partner Monetization compliance, and Professional Dashboard approval.'],
    adRevenueExplanation: 'Performance payouts reflect ad placements and engagement across original Reels, videos, and posts.',
    indirectMethods: COMMON_INDIRECT_METHODS.Facebook,
    officialSources: [{ label: 'Meta Partner Monetization Policies', url: 'https://www.facebook.com/business/help/169845596919485' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'US:Instagram': {
    countryCode: 'US',
    countryName: 'United States',
    platform: 'Instagram',
    directAvailability: 'Officially available',
    directSummary: 'United States creators have access to Instagram Subscriptions, Gifts, and Live Badges alongside brand sponsorships and commerce.',
    supportedFeatures: ['Instagram Subscriptions', 'Gifts & Badges', 'Branded Content Marketplace'],
    eligibilityRequirements: ['Professional Account, US residency, 18+, and Partner Monetization Policy compliance.'],
    adRevenueExplanation: 'Native monetization focuses on fan subscriptions and gifts rather than direct feed ad-share.',
    indirectMethods: COMMON_INDIRECT_METHODS.Instagram,
    officialSources: [{ label: 'Instagram Partner Monetization Policies', url: 'https://help.instagram.com/512371932629820' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'US:LinkedIn': {
    countryCode: 'US',
    countryName: 'United States',
    platform: 'LinkedIn',
    directAvailability: 'Indirect business model',
    directSummary: 'LinkedIn monetizes indirectly in the US via careers, consulting, B2B sales, and brand partnerships—not ad-share payouts.',
    supportedFeatures: ['Professional Profile, Services, Newsletters, Company Pages'],
    eligibilityRequirements: ['Authentic personal profile adhering to LinkedIn Professional Community Policies.'],
    adRevenueExplanation: 'No direct creator ad payout program.',
    indirectMethods: COMMON_INDIRECT_METHODS.LinkedIn,
    officialSources: [{ label: 'LinkedIn Policies', url: 'https://www.linkedin.com/legal/professional-community-policies' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'US:X': {
    countryCode: 'US',
    countryName: 'United States',
    platform: 'X',
    directAvailability: 'Officially available',
    directSummary: 'United States is officially supported for X Creator Revenue Sharing and Creator Subscriptions for eligible Premium accounts.',
    supportedFeatures: ['Creator Revenue Sharing', 'Creator Subscriptions'],
    eligibilityRequirements: ['X Premium subscription, verified follower & impression thresholds in X Monetization settings, and Stripe payout setup.'],
    adRevenueExplanation: 'Shares ad revenue from verified-user replies; varies significantly and is never guaranteed.',
    indirectMethods: COMMON_INDIRECT_METHODS.X,
    officialSources: [{ label: 'X Creator Revenue Sharing', url: 'https://help.x.com/en/using-x/creator-revenue-sharing' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
  'US:Pinterest': {
    countryCode: 'US',
    countryName: 'United States',
    platform: 'Pinterest',
    directAvailability: 'Indirect business model',
    directSummary: 'Pinterest drives search traffic to external stores, blogs, and affiliate offers—direct Creator Rewards payouts were retired.',
    supportedFeatures: ['Business Account analytics & Product Pins'],
    eligibilityRequirements: ['Free Business Account following Pinterest Community Guidelines.'],
    adRevenueExplanation: 'Indirect traffic and e-commerce conversion model.',
    indirectMethods: COMMON_INDIRECT_METHODS.Pinterest,
    officialSources: [{ label: 'Pinterest Business Help', url: 'https://help.pinterest.com/en/business/article/get-a-business-account' }],
    lastVerifiedDate: LAST_VERIFIED_DATE,
    verificationStatus: 'Verified',
  },
};

export function getCountryByCode(code: string): CountryRecord {
  return (
    COUNTRIES.find((c) => c.code === code) ?? {
      code,
      name: code,
      region: 'Global',
      hasVerifiedData: false,
    }
  );
}

export function getCountryPlatformMonetization(
  countryCode: string,
  platform: SocialPlatform
): CountryPlatformMonetization {
  const key = `${countryCode}:${platform}`;
  if (VERIFIED_RECORDS[key]) {
    return VERIFIED_RECORDS[key];
  }

  const country = getCountryByCode(countryCode);
  return {
    countryCode: country.code,
    countryName: country.name,
    platform,
    directAvailability: 'Needs verification',
    directSummary: `Direct ${platform} creator payout availability for ${country.name} has not yet been verified in Kuzavane’s database. Check ${platform}’s official country eligibility documentation before relying on direct platform payouts. Indirect monetization (services, products, clients, sponsorships) remains viable anywhere.`,
    supportedFeatures: ['Needs verification — check official platform eligibility portal'],
    eligibilityRequirements: [
      `Needs verification for ${country.name}. Never assume direct payout availability without checking official ${platform} documentation inside your account dashboard.`,
    ],
    adRevenueExplanation:
      'Direct platform payout availability varies by country and payment processor coverage. Kuzavane displays "Needs verification" rather than guessing.',
    indirectMethods: COMMON_INDIRECT_METHODS[platform],
    officialSources:
      platform === 'YouTube'
        ? YOUTUBE_OFFICIAL_SOURCES
        : [
            {
              label: `${platform} Official Help & Policy Center`,
              url:
                platform === 'TikTok'
                  ? 'https://support.tiktok.com/'
                  : platform === 'Instagram'
                    ? 'https://help.instagram.com/'
                    : platform === 'Facebook'
                      ? 'https://www.facebook.com/business/help'
                      : platform === 'LinkedIn'
                        ? 'https://www.linkedin.com/help/linkedin'
                        : platform === 'X'
                          ? 'https://help.x.com/'
                          : 'https://help.pinterest.com/',
            },
          ],
    lastVerifiedDate: 'Not yet verified',
    verificationStatus: 'Needs verification',
  };
}
