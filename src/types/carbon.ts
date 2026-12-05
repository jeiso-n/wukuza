export type NavSection =
  | 'overview'
  | 'discover'
  | 'opportunities'
  | 'workspace'
  | 'learning'
  | 'analytics'
  | 'progression';

export type ActiveRolePerspective = 'owner' | 'creator';

export type UserRoleType = 'product_owner' | 'content_creator' | 'dual_role';

export type ExperienceLevel = 'Beginner' | 'Developing' | 'Intermediate' | 'Advanced';

export type SocialPlatform =
  | 'YouTube'
  | 'TikTok'
  | 'Instagram'
  | 'Facebook'
  | 'LinkedIn'
  | 'X';

export type CompensationType =
  | 'Paid collaboration'
  | 'Revenue sharing'
  | 'Skill exchange'
  | 'Learning partnership';

export type ChannelConnectionState =
  | 'Demo connected'
  | 'Not connected'
  | 'Connection planned';

export interface CollaboratorProfile {
  id: string;
  name: string;
  headline: string;
  roleType: UserRoleType;
  roleLabel: string;
  experienceLevel: ExperienceLevel;
  location: string;
  avatarUrl?: string;
  initials: string;
  skills: string[];
  productsOrServices: string[];
  platforms: SocialPlatform[];
  collaborationInterests: CompensationType[];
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

export type LearningCategory =
  | 'All'
  | 'YouTube'
  | 'TikTok'
  | 'Instagram'
  | 'Facebook'
  | 'LinkedIn'
  | 'X'
  | 'General digital marketing'
  | 'Content strategy'
  | 'Audience development'
  | 'Product marketing'
  | 'Converting attention into customers';

export interface LearningLesson {
  id: string;
  title: string;
  category: Exclude<LearningCategory, 'All'>;
  level: ExperienceLevel;
  durationMinutes: number;
  summary: string;
  whatToDo: string[];
  whyItWorks: string;
  howToMeasure: string[];
  checklist: { id: string; text: string }[];
  recommendedFor: string;
}

export interface ChannelAnalytics {
  id: string;
  platform: SocialPlatform;
  handle: string;
  connectionState: ChannelConnectionState;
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

export type ProgressionTierName =
  | 'Starter'
  | 'Builder'
  | 'Market Ready'
  | 'Growth Partner'
  | 'Impact Leader';

export interface ProgressionCriterion {
  id: string;
  label: string;
  current: number;
  target: number;
  unit: string;
  note: string;
}

export interface ProgressionTier {
  level: number;
  name: ProgressionTierName;
  minPoints: number;
  focus: string;
  requirements: string[];
  outcomeUnlocked: string;
}

export interface CarbonState {
  activePerspective: ActiveRolePerspective;
  profiles: CollaboratorProfile[];
  opportunities: Opportunity[];
  collaborations: CollaborationProject[];
  completedLessonIds: string[];
  completedChecklistIds: string[];
  channels: ChannelAnalytics[];
  growthWeights: GrowthIndexWeights;
  simulateInsufficientData: boolean;
}
