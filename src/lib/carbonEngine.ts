import type {
  CarbonState,
  ChannelAnalytics,
  CollaborationProject,
  CollaboratorProfile,
  CompensationType,
  ExperienceLevel,
  GrowthIndexComponent,
  GrowthIndexResult,
  GrowthIndexWeights,
  Opportunity,
  ProgressionCriterion,
  ProgressionTier,
  SocialPlatform,
  UserRoleType,
} from '../types/carbon';

export const DEFAULT_GROWTH_WEIGHTS: GrowthIndexWeights = {
  businessOutcomes: 35,
  meaningfulEngagement: 25,
  collaborationReliability: 20,
  consistentAudienceGrowth: 20,
};

export const PROGRESSION_TIERS: ProgressionTier[] = [
  {
    level: 1,
    name: 'Starter',
    minPoints: 0,
    focus: 'Learn fundamentals, define your skill or product offer, and publish a clear profile.',
    requirements: [
      'Complete at least 2 foundational lessons',
      'Define a clear skill, product, or content format',
      'Publish or express interest in 1 opportunity',
    ],
    outcomeUnlocked: 'Verified beginner readiness for learning partnerships',
  },
  {
    level: 2,
    name: 'Builder',
    minPoints: 35,
    focus: 'Ship consistent demo content and complete structured collaboration deliverables on time.',
    requirements: [
      'Complete 4+ practical learning lessons',
      'Deliver 50%+ of an active collaboration schedule',
      'Record measurable clicks or inquiries beyond raw views',
    ],
    outcomeUnlocked: 'Portfolio proof with documented deliverables and peer review',
  },
  {
    level: 3,
    name: 'Market Ready',
    minPoints: 60,
    focus: 'Convert attention into reliable leads, signups, and transparent paid or revenue-share terms.',
    requirements: [
      'Complete 7+ lessons across strategy & conversion',
      'Maintain >= 80% collaboration deliverable reliability',
      'Demonstrate verified leads, registrations, or app downloads',
    ],
    outcomeUnlocked: 'Eligibility for paid brand campaigns and long-term product leads',
  },
  {
    level: 4,
    name: 'Growth Partner',
    minPoints: 80,
    focus: 'Lead multi-channel product growth independently or guide recurring product launches.',
    requirements: [
      'Complete 10+ practical lessons',
      'Complete multiple collaborations with documented revenue/conversion impact',
      'Sustain multi-week audience and conversion consistency',
    ],
    outcomeUnlocked: 'Lead product growth partner badge and revenue-share templates',
  },
  {
    level: 5,
    name: 'Impact Leader',
    minPoints: 95,
    focus: 'Mentor new builders and creators while operating a sustainable skill-driven business.',
    requirements: [
      'Complete full CARBON curriculum',
      'Mentor beginners through structured learning partnerships',
      'Verified repeatable business revenue across channels',
    ],
    outcomeUnlocked: 'Community mentor status and ecosystem showcase leadership',
  },
];

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function normalizeWeights(
  current: GrowthIndexWeights,
  changedKey: keyof GrowthIndexWeights,
  rawValue: number
): GrowthIndexWeights {
  const clampedValue = Math.max(0, Math.min(100, Math.round(rawValue)));
  const otherKeys = (Object.keys(current) as (keyof GrowthIndexWeights)[]).filter(
    (k) => k !== changedKey
  );
  const remaining = 100 - clampedValue;
  const currentOtherSum = otherKeys.reduce((sum, key) => sum + current[key], 0);

  const next: GrowthIndexWeights = { ...current, [changedKey]: clampedValue };

  if (currentOtherSum === 0) {
    const base = Math.floor(remaining / otherKeys.length);
    let leftover = remaining - base * otherKeys.length;
    for (const key of otherKeys) {
      next[key] = base + (leftover > 0 ? 1 : 0);
      leftover = Math.max(0, leftover - 1);
    }
    return next;
  }

  let allocated = 0;
  otherKeys.forEach((key, index) => {
    if (index === otherKeys.length - 1) {
      next[key] = Math.max(0, remaining - allocated);
    } else {
      const share = Math.round((current[key] / currentOtherSum) * remaining);
      next[key] = Math.max(0, share);
      allocated += next[key];
    }
  });

  return next;
}

export function computeCollaborationProgress(collab: CollaborationProject): {
  completedDeliverables: number;
  totalDeliverables: number;
  deliverablePct: number;
  completedSteps: number;
  totalSteps: number;
} {
  const totalDeliverables = collab.deliverables.length;
  const completedDeliverables = collab.deliverables.filter((d) => d.completed).length;
  const deliverablePct =
    totalDeliverables === 0 ? 0 : Math.round((completedDeliverables / totalDeliverables) * 100);
  const totalSteps = collab.workflow.length;
  const completedSteps = collab.workflow.filter((s) => s.status === 'completed').length;

  return {
    completedDeliverables,
    totalDeliverables,
    deliverablePct,
    completedSteps,
    totalSteps,
  };
}

export function calculateGrowthIndex(
  channels: ChannelAnalytics[],
  collaborations: CollaborationProject[],
  weights: GrowthIndexWeights,
  simulateInsufficientData: boolean
): GrowthIndexResult {
  const connectedChannels = channels.filter((c) => c.connectionState === 'Demo connected');
  const totalDeliverables = collaborations.reduce((sum, c) => sum + c.deliverables.length, 0);

  if (simulateInsufficientData || connectedChannels.length === 0 || totalDeliverables === 0) {
    return {
      hasEnoughData: false,
      totalScore: null,
      statusLabel: 'Not enough data yet',
      components: [
        {
          key: 'businessOutcomes',
          label: 'Business outcomes',
          score: 0,
          weight: weights.businessOutcomes,
          weightedContribution: 0,
          evidence: 'Connect at least one demo channel and log campaign outcomes to compute.',
        },
        {
          key: 'meaningfulEngagement',
          label: 'Meaningful engagement',
          score: 0,
          weight: weights.meaningfulEngagement,
          weightedContribution: 0,
          evidence: 'Requires comments, saves, and shares across active content.',
        },
        {
          key: 'collaborationReliability',
          label: 'Collaboration reliability & delivery',
          score: 0,
          weight: weights.collaborationReliability,
          weightedContribution: 0,
          evidence: 'Requires agreed collaboration deliverables.',
        },
        {
          key: 'consistentAudienceGrowth',
          label: 'Consistent audience growth',
          score: 0,
          weight: weights.consistentAudienceGrowth,
          weightedContribution: 0,
          evidence: 'Requires multi-week channel snapshots.',
        },
      ],
    };
  }

  // 1. Business outcomes sub-score (clicks, inquiries, qualified leads, registrations, downloads, sales)
  const totalBusinessActions = connectedChannels.reduce(
    (sum, c) =>
      sum +
      c.business.inquiries * 2 +
      c.business.qualifiedLeads * 4 +
      c.business.registrations * 3 +
      c.business.appDownloads * 2 +
      c.business.sales * 6,
    0
  );
  const totalClicks = connectedChannels.reduce((sum, c) => sum + c.business.linkClicks, 0);
  const businessScore = clampScore(Math.min(100, (totalBusinessActions / 1600) * 80 + (totalClicks / 2000) * 20));

  // 2. Meaningful engagement sub-score (weighted toward comments, shares, saves rather than passive views)
  const avgEngagementRate =
    connectedChannels.reduce((sum, c) => sum + c.attention.engagementRatePct, 0) /
    connectedChannels.length;
  const totalDepthActions = connectedChannels.reduce(
    (sum, c) => sum + c.attention.comments * 3 + c.attention.shares * 4 + c.attention.saves * 3,
    0
  );
  const engagementScore = clampScore(
    Math.min(100, avgEngagementRate * 9.5 + Math.min(28, totalDepthActions / 900))
  );

  // 3. Collaboration reliability & delivery
  const completedDeliverables = collaborations.reduce(
    (sum, c) => sum + c.deliverables.filter((d) => d.completed).length,
    0
  );
  const reliabilityScore = clampScore((completedDeliverables / totalDeliverables) * 100);

  // 4. Consistent audience growth (averaged per-platform growth %, never summed raw followers)
  const avgGrowthDelta =
    connectedChannels.reduce((sum, c) => sum + c.attention.followerDeltaPct, 0) /
    connectedChannels.length;
  const growthScore = clampScore(Math.min(100, 42 + avgGrowthDelta * 3.1));

  const weightSum =
    weights.businessOutcomes +
    weights.meaningfulEngagement +
    weights.collaborationReliability +
    weights.consistentAudienceGrowth;
  const divisor = weightSum > 0 ? weightSum : 100;

  const components: GrowthIndexComponent[] = [
    {
      key: 'businessOutcomes',
      label: 'Business outcomes',
      score: businessScore,
      weight: weights.businessOutcomes,
      weightedContribution: Number(((businessScore * weights.businessOutcomes) / divisor).toFixed(1)),
      evidence: `${totalClicks.toLocaleString()} link clicks and ${connectedChannels.reduce((s, c) => s + c.business.qualifiedLeads + c.business.registrations + c.business.appDownloads, 0).toLocaleString()} leads, signups & downloads (demo)`,
    },
    {
      key: 'meaningfulEngagement',
      label: 'Meaningful engagement',
      score: engagementScore,
      weight: weights.meaningfulEngagement,
      weightedContribution: Number(((engagementScore * weights.meaningfulEngagement) / divisor).toFixed(1)),
      evidence: `${avgEngagementRate.toFixed(1)}% average channel engagement with saves, comments & shares prioritized`,
    },
    {
      key: 'collaborationReliability',
      label: 'Collaboration reliability & delivery',
      score: reliabilityScore,
      weight: weights.collaborationReliability,
      weightedContribution: Number(((reliabilityScore * weights.collaborationReliability) / divisor).toFixed(1)),
      evidence: `${completedDeliverables} of ${totalDeliverables} agreed collaboration deliverables completed`,
    },
    {
      key: 'consistentAudienceGrowth',
      label: 'Consistent audience growth',
      score: growthScore,
      weight: weights.consistentAudienceGrowth,
      weightedContribution: Number(((growthScore * weights.consistentAudienceGrowth) / divisor).toFixed(1)),
      evidence: `+${avgGrowthDelta.toFixed(1)}% average period growth across ${connectedChannels.length} demo-connected channels`,
    },
  ];

  const totalScore = Math.round(
    components.reduce((sum, item) => sum + item.weightedContribution, 0)
  );

  let statusLabel = 'Early traction (Demo)';
  if (totalScore >= 80) statusLabel = 'Strong business alignment (Demo)';
  else if (totalScore >= 65) statusLabel = 'Steady market progress (Demo)';
  else if (totalScore >= 45) statusLabel = 'Building consistency (Demo)';

  return {
    hasEnoughData: true,
    totalScore,
    statusLabel,
    components,
  };
}

export function computeProgression(state: CarbonState, totalLessons: number): {
  points: number;
  currentTier: ProgressionTier;
  nextTier: ProgressionTier | null;
  progressToNextPct: number;
  criteria: ProgressionCriterion[];
} {
  const completedLessons = state.completedLessonIds.length;
  const allDeliverables = state.collaborations.flatMap((c) => c.deliverables);
  const completedDeliverables = allDeliverables.filter((d) => d.completed).length;
  const reliabilityPct =
    allDeliverables.length > 0
      ? Math.round((completedDeliverables / allDeliverables.length) * 100)
      : 0;

  const connectedChannels = state.channels.filter((c) => c.connectionState === 'Demo connected');
  const verifiedBusinessConversions = connectedChannels.reduce(
    (sum, c) =>
      sum + c.business.qualifiedLeads + c.business.registrations + c.business.appDownloads + c.business.sales,
    0
  );
  const publishedSlots = state.collaborations
    .flatMap((c) => c.schedule)
    .filter((slot) => slot.status === 'Published').length;
  const avgEngagement =
    connectedChannels.length > 0
      ? Number(
          (
            connectedChannels.reduce((sum, c) => sum + c.attention.engagementRatePct, 0) /
            connectedChannels.length
          ).toFixed(1)
        )
      : 0;

  // Points are explicitly computed without raw follower counts
  const learningPoints = Math.min(25, Math.round((completedLessons / Math.max(1, totalLessons)) * 25));
  const deliveryPoints = Math.min(25, Math.round((reliabilityPct / 100) * 25));
  const outcomePoints = Math.min(30, Math.round(Math.min(1, verifiedBusinessConversions / 450) * 30));
  const consistencyPoints = Math.min(10, publishedSlots * 3);
  const engagementQualityPoints = Math.min(10, Math.round(Math.min(1, avgEngagement / 6) * 10));

  const points = Math.min(
    100,
    learningPoints + deliveryPoints + outcomePoints + consistencyPoints + engagementQualityPoints
  );

  let currentTier = PROGRESSION_TIERS[0];
  for (const tier of PROGRESSION_TIERS) {
    if (points >= tier.minPoints) {
      currentTier = tier;
    }
  }

  const nextTier = PROGRESSION_TIERS.find((t) => t.level === currentTier.level + 1) ?? null;
  const progressToNextPct = nextTier
    ? clampScore(((points - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100)
    : 100;

  const criteria: ProgressionCriterion[] = [
    {
      id: 'learning',
      label: 'Completed learning milestones',
      current: completedLessons,
      target: totalLessons,
      unit: 'lessons',
      note: 'Practical lessons finished in the Learning Hub',
    },
    {
      id: 'reliability',
      label: 'Collaboration delivery reliability',
      current: reliabilityPct,
      target: 100,
      unit: '%',
      note: `${completedDeliverables} of ${allDeliverables.length} agreed deliverables completed`,
    },
    {
      id: 'outcomes',
      label: 'Verified business outcomes (Demo)',
      current: verifiedBusinessConversions,
      target: 450,
      unit: 'conversions',
      note: 'Qualified leads, product registrations, app downloads & sales',
    },
    {
      id: 'consistency',
      label: 'Publishing consistency',
      current: publishedSlots,
      target: 4,
      unit: 'published deliverables',
      note: 'Scheduled campaign assets shipped on calendar',
    },
    {
      id: 'engagement',
      label: 'Meaningful engagement quality',
      current: avgEngagement,
      target: 6,
      unit: '% avg rate',
      note: 'Weighted by comments, shares & saves — never raw follower totals',
    },
  ];

  return {
    points,
    currentTier,
    nextTier,
    progressToNextPct,
    criteria,
  };
}

export interface CollaboratorFilters {
  query: string;
  roleType: 'all' | UserRoleType;
  experienceLevel: 'all' | ExperienceLevel;
  platform: 'all' | SocialPlatform;
  interest: 'all' | CompensationType;
}

export function filterCollaborators(
  profiles: CollaboratorProfile[],
  filters: CollaboratorFilters
): CollaboratorProfile[] {
  const q = filters.query.trim().toLowerCase();
  return profiles.filter((p) => {
    if (filters.roleType !== 'all' && p.roleType !== filters.roleType) return false;
    if (filters.experienceLevel !== 'all' && p.experienceLevel !== filters.experienceLevel)
      return false;
    if (filters.platform !== 'all' && !p.platforms.includes(filters.platform)) return false;
    if (filters.interest !== 'all' && !p.collaborationInterests.includes(filters.interest))
      return false;
    if (q) {
      const haystack = [
        p.name,
        p.headline,
        p.location,
        p.lookingFor,
        ...p.skills,
        ...p.productsOrServices,
        ...p.platforms,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export interface OpportunityFilters {
  query: string;
  compensation: 'all' | CompensationType;
  platform: 'all' | SocialPlatform;
  experienceLevel: 'all' | ExperienceLevel;
}

export function filterOpportunities(
  opportunities: Opportunity[],
  filters: OpportunityFilters
): Opportunity[] {
  const q = filters.query.trim().toLowerCase();
  return opportunities.filter((opp) => {
    if (filters.compensation !== 'all' && opp.compensationType !== filters.compensation)
      return false;
    if (filters.platform !== 'all' && !opp.preferredPlatforms.includes(filters.platform))
      return false;
    if (filters.experienceLevel !== 'all' && opp.experienceLevel !== filters.experienceLevel)
      return false;
    if (q) {
      const haystack = [
        opp.title,
        opp.productOrService,
        opp.problemSolved,
        opp.targetAudience,
        opp.ownerName,
        opp.contentNeeded,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}
