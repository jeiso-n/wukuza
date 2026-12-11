export type NavSection =
  | 'home'
  | 'learn'
  | 'discover'
  | 'connections'
  | 'progress'
  | 'ai_coach'
  | 'profile';

export type DiscoverSubTab = 'platforms' | 'niche' | 'stories';
export type ConnectionsSubTab = 'experts' | 'opportunities' | 'workspace' | 'network';

export type ThemeMode = 'light' | 'dark';

export type ActiveRolePerspective = 'owner' | 'creator';

export type UserRoleType = 'product_owner' | 'content_creator' | 'dual_role';

export type ExperienceLevel = 'Beginner' | 'Developing' | 'Intermediate' | 'Advanced';

export type SocialPlatform =
  | 'YouTube'
  | 'TikTok'
  | 'Instagram'
  | 'Facebook'
  | 'LinkedIn'
  | 'X'
  | 'Pinterest';

export type UserFieldId =
  | 'technology'
  | 'business'
  | 'education'
  | 'entertainment'
  | 'creative_media'
  | 'agriculture'
  | 'professional'
  | 'trades_crafts';

export interface FieldDefinition {
  id: UserFieldId;
  label: string;
  shortLabel: string;
  summary: string;
  subfields: string[];
  exampleOutcome: string;
  keywords: string[];
}

export type CompensationType =
  | 'Paid collaboration'
  | 'Revenue sharing'
  | 'Skill exchange'
  | 'Learning partnership';

export type ChannelConnectionState =
  | 'Not connected'
  | 'Connection available'
  | 'Connection planned'
  | 'Demo data';

export type DirectMonetizationAvailability =
  | 'Officially available'
  | 'Limited features'
  | 'Not directly available'
  | 'Indirect business model'
  | 'Needs verification';

export type VerificationStatus = 'Verified' | 'Needs verification';

export type ContentProductionPreference = 'face' | 'faceless' | 'both' | 'unsure';

export type ParticipationPathway = 'create' | 'commission' | 'coordinate';

export type UserMainObjective =
  | 'Earn directly from content'
  | 'Attract customers to an existing business'
  | 'Find clients for my skills or services'
  | 'Build a professional reputation'
  | 'Teach people what I know'
  | 'Showcase my products'
  | 'Build an audience around an interest or passion'
  | 'Explore opportunities before deciding';

export interface EquipmentInventory {
  smartphone: boolean;
  camera: boolean;
  microphone: boolean;
  lighting: boolean;
  canEditVideos: boolean;
  canDesignGraphics: boolean;
  computer: boolean;
  uploadInternet: boolean;
}

export interface OnboardingProfile {
  completed: boolean;
  displayName: string;
  countryCode: string;
  primaryPlatform: SocialPlatform;
  addedPlatforms: SocialPlatform[];
  hasUsedPlatform: boolean;
  hasExistingAccount: boolean;
  hasExistingAudience: boolean;
  platformInterestNote: string;
  selectedField: UserFieldId;
  selectedSubfield?: string;
  skills: string;
  passions: string;
  askedForHelpWith: string;
  canTeach: string;
  mainObjective: UserMainObjective;
  linkedinGoals: string[];
  participationPathway: ParticipationPathway;
  contentPreference: ContentProductionPreference;
  equipment: EquipmentInventory;
  selectedNiche: {
    title: string;
    angle: string;
    audience: string;
  } | null;
}

export interface CountryRecord {
  code: string;
  name: string;
  region: string;
  hasVerifiedData: boolean;
}

export interface MonetizationSourceLink {
  label: string;
  url: string;
}

export interface CountryPlatformMonetization {
  countryCode: string;
  countryName: string;
  platform: SocialPlatform;
  directAvailability: DirectMonetizationAvailability;
  directSummary: string;
  supportedFeatures: string[];
  eligibilityRequirements: string[];
  adRevenueExplanation: string;
  indirectMethods: string[];
  officialSources: MonetizationSourceLink[];
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
}

export interface BeginnerTool {
  name: string;
  category: string;
  pricing: 'Free' | 'Freemium' | 'Paid';
  bestFor: string;
  requiresComputer: boolean;
  fitsFaceless: boolean;
  fitsFace: boolean;
}

export interface CurriculumLesson {
  id: string;
  title: string;
  durationMinutes: number;
  summary: string;
  keyPoints: string[];
  checklist: { id: string; text: string }[];
  officialReference?: MonetizationSourceLink;
  track?: 'all' | 'face' | 'faceless';
}

export interface LearningLevelModule {
  levelNumber: number;
  id: string;
  platform: SocialPlatform;
  title: string;
  subtitle: string;
  focusSummary: string;
  lessons: CurriculumLesson[];
  practicalAssignment: {
    id: string;
    title: string;
    prompt: string;
    placeholder: string;
  };
  greenFlags?: string[];
  redFlags?: string[];
  policyLinks?: MonetizationSourceLink[];
}

export interface PlatformGuideOverview {
  platform: SocialPlatform;
  tagline: string;
  usefulFor: string;
  whoBenefits: string;
  howItWorks: string;
  skillsNeeded: string[];
  howToStart: string[];
  whatContentWorks: string[];
  commonMistakes: string[];
  policySummary: string;
  policyUrl: string;
  alternativeBusinessOpportunities: string[];
  starterAssignment: string;
}

export interface SuccessStory {
  id: string;
  name: string;
  countryCode: string;
  countryName: string;
  scope: 'Local' | 'Regional' | 'International';
  platform: SocialPlatform;
  field: UserFieldId;
  category: string;
  niche: string;
  imageUrl?: string;
  imagePosition?: 'top' | 'center';
  headlinePrompt?: string;
  knownFor: string;
  contentType: string;
  skillsDemonstrated: string[];
  professionalUse: string;
  publicUrl: string;
  beginnerLesson: string;
  alternativeApproach: string;
  shortWho?: string;
  shortDiff?: string;
  shortLesson?: string;
  verificationStatus: 'Verified Public Example' | 'Illustrative Sample';
  sourceLabel: string;
  lastVerifiedDate: string;
}

export interface ManualOutcomeLog {
  id: string;
  date: string;
  platform: SocialPlatform;
  note: string;
  linkClicks: number;
  inquiries: number;
  leads: number;
  sales: number;
}

export interface CollaboratorProfile {
  id: string;
  name: string;
  headline: string;
  roleType: UserRoleType;
  roleLabel: string;
  experienceLevel: ExperienceLevel;
  location: string;
  fields?: UserFieldId[];
  avatarUrl?: string;
  initials: string;
  skills: string[];
  productsOrServices: string[];
  platforms: SocialPlatform[];
  collaborationInterests: CompensationType[];
  serviceRateNote?: string;
  lookingFor: string;
  bio: string;
  portfolioHighlight: string;
  metrics: {
    completedCollabs: number;
    reliabilityRate: number;
    avgEngagementRate: string;
    verifiedOutcomes: string;
  };
  connected: boolean;
  isCurrentUser?: boolean;
}

export interface OpportunityApplication {
  id: string;
  applicantName: string;
  applicantRole: string;
  note: string;
  proposedFormat: string;
  submittedAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  ownerId: string;
  ownerName: string;
  ownerLocation: string;
  productOrService: string;
  problemSolved: string;
  targetAudience: string;
  contentNeeded: string;
  preferredPlatforms: SocialPlatform[];
  experienceLevel: ExperienceLevel;
  expectedDeliverables: string[];
  campaignObjective: string;
  compensationType: CompensationType;
  compensationDetails: string;
  timeline: string;
  status: 'Open' | 'In discussion' | 'Matched';
  createdAt: string;
  applications: OpportunityApplication[];
}

export interface WorkflowStep {
  stepNumber: number;
  title: string;
  description: string;
  ownerAction: string;
  status: 'completed' | 'active' | 'upcoming';
  completedDate?: string;
}

export interface DeliverableItem {
  id: string;
  title: string;
  platform: SocialPlatform;
  format: string;
  dueDate: string;
  owner: string;
  completed: boolean;
}

export interface ScheduleSlot {
  id: string;
  date: string;
  platform: SocialPlatform;
  title: string;
  objective: string;
  status: 'Published' | 'Scheduled' | 'In production';
}

export interface CampaignResultEntry {
  id: string;
  date: string;
  channel: SocialPlatform;
  deliverableTitle: string;
  views: number;
  meaningfulEngagements: number;
  linkClicks: number;
  inquiries: number;
  conversions: number;
  conversionLabel: string;
}

export interface CollaborationProject {
  id: string;
  title: string;
  productName: string;
  summary: string;
  productOwnerId: string;
  contentCreatorId: string;
  compensationSummary: string;
  growthPathNote: string;
  sharedObjectives: string[];
  workflow: WorkflowStep[];
  deliverables: DeliverableItem[];
  schedule: ScheduleSlot[];
  results: CampaignResultEntry[];
  reviewNotes: {
    ownerReflection: string;
    creatorReflection: string;
  };
}

export interface ChannelAnalytics {
  id: string;
  platform: SocialPlatform;
  handle: string;
  connectionState: ChannelConnectionState;
  oauthPermissionsSummary: string;
  apiLimitationsNote: string;
  platformMeasurementNote: string;
  attention: {
    followers: number;
    followerDeltaPct: number;
    views: number;
    reach: number;
    likes: number;
    comments: number;
    shares: number;
    saves: number;
    engagementRatePct: number;
  };
  business: {
    linkClicks: number;
    inquiries: number;
    qualifiedLeads: number;
    registrations: number;
    appDownloads: number;
    sales: number;
    revenueUsd: number;
  };
  weeklyTrend: {
    week: string;
    views: number;
    businessActions: number;
  }[];
}

export interface GrowthIndexWeights {
  businessOutcomes: number;
  meaningfulEngagement: number;
  collaborationReliability: number;
  consistentAudienceGrowth: number;
}

export interface GrowthIndexComponent {
  key: keyof GrowthIndexWeights;
  label: string;
  score: number;
  weight: number;
  weightedContribution: number;
  evidence: string;
}

export interface GrowthIndexResult {
  hasEnoughData: boolean;
  totalScore: number | null;
  statusLabel: string;
  components: GrowthIndexComponent[];
}

export type EcosystemNodeCategory =
  | 'hub'
  | 'developer'
  | 'creator'
  | 'business'
  | 'product'
  | 'campaign'
  | 'audience'
  | 'platform';

export interface EcosystemNode {
  id: string;
  label: string;
  subtitle: string;
  category: EcosystemNodeCategory;
  x: number;
  y: number;
  description: string;
  highlights: string[];
  linkedSection?: NavSection;
  linkedEntityId?: string;
}

export interface EcosystemEdge {
  id: string;
  from: string;
  to: string;
  relationship: string;
  accent?: 'mint' | 'cyan' | 'neutral';
}

export type InteractiveActivityKind =
  | 'audience_match'
  | 'content_choice'
  | 'feature_match'
  | 'create_or_collaborate'
  | 'order_strategy'
  | 'spot_improvement';

export interface InteractiveActivityOption {
  id: string;
  label: string;
  detail?: string;
  isCorrect: boolean;
  feedback: string;
}

export interface InteractiveOrderItem {
  id: string;
  label: string;
  correctPosition: number;
}

export interface InteractiveMatchPair {
  id: string;
  feature: string;
  purpose: string;
}

export interface InteractiveActivity {
  id: string;
  levelId: string;
  kind: InteractiveActivityKind;
  badge: string;
  title: string;
  scenario: string;
  prompt: string;
  xpReward: number;
  options?: InteractiveActivityOption[];
  orderItems?: InteractiveOrderItem[];
  orderSuccessFeedback?: string;
  orderHintFeedback?: string;
  matchPairs?: InteractiveMatchPair[];
  matchSuccessFeedback?: string;
  takeaway: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'coach' | 'niche_guidance' | 'lesson_help';
  model?: string;
}

export interface KuzavaneState {
  onboarding: OnboardingProfile;
  activePlatform: SocialPlatform;
  activePerspective: ActiveRolePerspective;
  theme: ThemeMode;
  completedLessonIds: string[];
  completedChecklistIds: string[];
  completedActivityIds: string[];
  assignmentResponses: Record<string, string>;
  manualOutcomeLogs: ManualOutcomeLog[];
  profiles: CollaboratorProfile[];
  opportunities: Opportunity[];
  collaborations: CollaborationProject[];
  channels: ChannelAnalytics[];
  growthWeights: GrowthIndexWeights;
  simulateInsufficientData: boolean;
}
