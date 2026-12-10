import { BEGINNER_TOOLS, PLATFORM_CURRICULA } from '../data/curriculumData';
import { SUCCESS_STORIES } from '../data/successStoriesData';
import type {
  BeginnerTool,
  ChannelAnalytics,
  CollaborationProject,
  CollaboratorProfile,
  CompensationType,
  ContentProductionPreference,
  CurriculumLesson,
  EquipmentInventory,
  ExperienceLevel,
  GrowthIndexComponent,
  GrowthIndexResult,
  GrowthIndexWeights,
  LearningLevelModule,
  Opportunity,
  SocialPlatform,
  SuccessStory,
  UserFieldId,
  UserMainObjective,
  UserRoleType,
} from '../types/kuzavane';

export const DEFAULT_GROWTH_WEIGHTS: GrowthIndexWeights = {
  businessOutcomes: 35,
  meaningfulEngagement: 25,
  collaborationReliability: 20,
  consistentAudienceGrowth: 20,
};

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

export function recommendBeginnerTools(
  equipment: EquipmentInventory,
  preference: ContentProductionPreference
): BeginnerTool[] {
  return BEGINNER_TOOLS.filter((tool) => {
    if (tool.requiresComputer && !equipment.computer) return false;
    if (preference === 'faceless' && !tool.fitsFaceless) return false;
    if (preference === 'face' && !tool.fitsFace) return false;
    return true;
  });
}

export interface NicheSuggestion {
  id: string;
  title: string;
  angle: string;
  audience: string;
  formatFit: string;
  earningPaths: string[];
  evaluationNotes: string[];
}

export function generateNicheSuggestions(input: {
  selectedField?: UserFieldId;
  selectedSubfield?: string;
  skills: string;
  passions: string;
  askedForHelpWith: string;
  canTeach: string;
  objective: UserMainObjective;
  preference: ContentProductionPreference;
}): NicheSuggestion[] {
  const combined =
    `${input.selectedSubfield ?? ''} ${input.skills} ${input.passions} ${input.askedForHelpWith} ${input.canTeach}`.toLowerCase();
  const formatHint =
    input.preference === 'faceless'
      ? 'Faceless screen recordings, overhead hands-on demos, or narrated slides'
      : input.preference === 'face'
        ? 'Direct-to-camera practical explanations and live walk-throughs'
        : 'Mix of direct explanations and hands-on demonstrations';

  const suggestions: NicheSuggestion[] = [];

  if (
    input.selectedField === 'entertainment' ||
    /music|musician|singer|dj|producer|comedy|comedian|skit|dance|dancer|gaming|gamer|esports|film|acting|actor|event|mc|entertain/.test(
      combined
    )
  ) {
    suggestions.push({
      id: 'niche-entertainment-showcase',
      title: 'Performance Showcase & Audience-to-Bookings',
      angle:
        'Turn short rehearsals, acoustic hooks, comedy punchlines, dance clips, or live event moments into discoverable content that drives bookings and fan loyalty.',
      audience: 'Fans, event promoters, venue managers, and brand partners',
      formatFit:
        input.preference === 'faceless'
          ? 'Beat-making screen captures, gameplay highlights, or behind-the-scenes stage edits'
          : '30–60s performance highlights, behind-the-scenes stories, and full YouTube sets',
      earningPaths: [
        'Live show & event bookings',
        'Ticket sales, streams & fan support',
        'Brand collaborations & YouTube Partner Program',
      ],
      evaluationNotes: [
        'Every performance clip doubles as a living press kit for promoters',
        'Works globally while celebrating authentic local culture',
      ],
    });
    if (/gaming|gamer|esports|stream/.test(combined)) {
      suggestions.push({
        id: 'niche-entertainment-gaming',
        title: 'Gaming Tutorials, Highlights & Community',
        angle:
          'Combine tight gameplay highlights with beginner guides, commentary, or tournament breakdowns.',
        audience: 'Mobile and PC gamers looking for skill tips and entertaining commentary',
        formatFit: 'Faceless screen gameplay + clear voice commentary',
        earningPaths: [
          'YouTube ad revenue & memberships',
          'Tournament & brand sponsorships',
          'Coaching or digital guides',
        ],
        evaluationNotes: ['Zero studio camera required—strong commentary and editing win'],
      });
    } else {
      suggestions.push({
        id: 'niche-entertainment-behind-scenes',
        title: 'Behind-the-Scenes Craft & Collaborations',
        angle:
          'Show how you write a song, direct a skit, organize an event, or choreograph a routine so fans invest in your journey.',
        audience: 'Core fans, fellow artists, and prospective collaborators',
        formatFit: formatHint,
        earningPaths: [
          'Paid features, production/MC services',
          'Merch & ticket launches',
          'Creator collaborations',
        ],
        evaluationNotes: ['Builds deeper trust than posting finished releases alone'],
      });
    }
  }

  if (/code|software|app|dev|web|data|tech|computer|it|program/.test(combined)) {
    suggestions.push({
      id: 'niche-tech-tutorials',
      title: 'Practical Software & Tech Tutorials',
      angle:
        'Show beginners and small businesses how to solve real everyday problems using software tools.',
      audience: 'Students, junior developers, and small business owners',
      formatFit: formatHint,
      earningPaths: [
        'YouTube Partner Program (where eligible)',
        'Freelance dev/consulting clients',
        'Digital templates & software demos',
      ],
      evaluationNotes: [
        'Strong global & local search demand',
        'Works exceptionally well faceless via screen recording',
      ],
    });
  }

  if (/farm|agri|coffee|poultry|crop|livestock|garden|soil/.test(combined)) {
    suggestions.push({
      id: 'niche-agribusiness',
      title: 'Modern Agribusiness & Practical Farming',
      angle:
        'Document real crop/livestock techniques, cost breakdowns, and seasonal lessons from the field.',
      audience: 'Youth farmers, diaspora investors, and rural agribusiness owners',
      formatFit: formatHint,
      earningPaths: [
        'Farm inputs & seedling sales',
        'Paid farm visits/advisory',
        'YouTube ad revenue & agribusiness sponsors',
      ],
      evaluationNotes: [
        'High regional interest in East Africa',
        'Clear local context creates natural differentiation',
      ],
    });
  }

  if (/cook|food|bake|recipe|kitchen|meal|roast/.test(combined)) {
    suggestions.push({
      id: 'niche-cooking',
      title: 'Accessible Everyday Cooking & Food Skills',
      angle:
        'Teach affordable, repeatable home or small-catering recipes with clear overhead filming.',
      audience: 'Busy families, students, and aspiring food entrepreneurs',
      formatFit: formatHint,
      earningPaths: [
        'Catering or packaged food orders',
        'Digital recipe guides',
        'Kitchen brand sponsorships & YPP',
      ],
      evaluationNotes: [
        'Works smoothly with just a smartphone overhead setup',
        'Easy to produce weekly without running out of topics',
      ],
    });
  }

  if (/photo|video|design|edit|camera|graphic|art|draw/.test(combined)) {
    suggestions.push({
      id: 'niche-creative-craft',
      title: 'Visual Craft, Editing & Design Breakdowns',
      angle:
        'Show before-and-after transformations and practical mobile/desktop workflow tips.',
      audience: 'Small businesses needing media help and aspiring creatives',
      formatFit: formatHint,
      earningPaths: [
        'Direct client shoots, editing, or design retainers',
        'Template packs',
        'Creator tool affiliates',
      ],
      evaluationNotes: ['Every video doubles as your living client portfolio'],
    });
  }

  if (/teach|tutor|school|math|science|english|finance|account|bookkeep|business|shop/.test(combined)) {
    suggestions.push({
      id: 'niche-practical-education',
      title: 'Clear Practical Education & Business Literacy',
      angle:
        'Break down confusing school, personal finance, or small-business concepts into 5-minute plain-language lessons.',
      audience: 'Learners, young professionals, and small business founders',
      formatFit: formatHint,
      earningPaths: [
        'Online tutoring or paid cohorts',
        'Consulting & bookkeeping services',
        'Search-driven YouTube tutorials',
      ],
      evaluationNotes: ['High search longevity—good lessons get watched for years'],
    });
  }

  const customTopic =
    input.canTeach.trim() ||
    input.skills.trim() ||
    input.askedForHelpWith.trim() ||
    input.passions.trim();

  if (customTopic && suggestions.length < 3) {
    suggestions.push({
      id: 'niche-custom-skill',
      title: `Practical Guide to ${customTopic.split(',')[0].trim()}`,
      angle: `Turn what people already ask you about (${customTopic.slice(0, 80)}) into step-by-step beginner explainers.`,
      audience: 'Beginners and local buyers searching for trustworthy guidance',
      formatFit: formatHint,
      earningPaths: [
        '1-on-1 services or mentoring',
        'Starter digital checklist/guide',
        'Long-term audience growth',
      ],
      evaluationNotes: ['Grounded directly in knowledge you already hold—no fake persona required'],
    });
  }

  if (suggestions.length < 3) {
    suggestions.push({
      id: 'niche-local-problem-solver',
      title: 'Local Problem-Solving & Career Skills',
      angle:
        'Document honest step-by-step solutions to everyday work, study, or small-business obstacles in your community.',
      audience: 'Students, job seekers, and everyday problem solvers',
      formatFit: formatHint,
      earningPaths: [
        'Professional reputation & job opportunities',
        'Workshop invitations',
        'Affiliate tools & brand partnerships',
      ],
      evaluationNotes: ['Sustainable because every real problem you solve becomes a new lesson'],
    });
  }

  if (suggestions.length < 3) {
    suggestions.push({
      id: 'niche-document-journey',
      title: 'Learning & Building in Public',
      angle:
        'Share honest weekly progress as you learn a craft, build a product, or grow a small venture from scratch.',
      audience: 'Peers starting from zero who relate to realistic progress',
      formatFit: formatHint,
      earningPaths: ['Early product/service customers', 'Peer collaborations & brand tools', 'Portfolio proof'],
      evaluationNotes: ['Removes pressure to pretend to be an expert on day one'],
    });
  }

  return suggestions.slice(0, 4);
}

export interface LearningPathSummary {
  platform: SocialPlatform;
  levels: LearningLevelModule[];
  totalLessons: number;
  completedLessons: number;
  completedAssignments: number;
  completionPct: number;
  currentLevel: LearningLevelModule;
  nextLesson: { level: LearningLevelModule; lesson: CurriculumLesson } | null;
}

export function computeLearningPathProgress(
  platform: SocialPlatform,
  completedLessonIds: string[],
  assignmentResponses: Record<string, string>
): LearningPathSummary {
  const levels = PLATFORM_CURRICULA[platform] ?? PLATFORM_CURRICULA.YouTube;
  const allLessons = levels.flatMap((lvl) => lvl.lessons.map((lesson) => ({ level: lvl, lesson })));
  const totalLessons = allLessons.length;
  const completedLessons = allLessons.filter(({ lesson }) =>
    completedLessonIds.includes(lesson.id)
  ).length;
  const completedAssignments = levels.filter(
    (lvl) => (assignmentResponses[lvl.practicalAssignment.id] ?? '').trim().length >= 10
  ).length;

  const totalUnits = totalLessons + levels.length;
  const completedUnits = completedLessons + completedAssignments;
  const completionPct = totalUnits === 0 ? 0 : Math.round((completedUnits / totalUnits) * 100);

  const nextLesson =
    allLessons.find(({ lesson }) => !completedLessonIds.includes(lesson.id)) ?? null;

  let currentLevel = levels[levels.length - 1];
  for (const lvl of levels) {
    const allLevelLessonsDone = lvl.lessons.every((l) => completedLessonIds.includes(l.id));
    if (!allLevelLessonsDone) {
      currentLevel = lvl;
      break;
    }
  }

  return {
    platform,
    levels,
    totalLessons,
    completedLessons,
    completedAssignments,
    completionPct,
    currentLevel,
    nextLesson,
  };
}

export interface MatchedStoriesResult {
  stories: SuccessStory[];
  matchScope: 'exact_verified_local' | 'illustrative_local' | 'regional_global_fallback';
  contextNote: string;
}

export function getRecommendedSuccessStories(
  countryCode: string,
  platform: SocialPlatform,
  preferredField?: UserFieldId
): SuccessStory[] {
  const scoreStory = (story: SuccessStory) => {
    let score = 0;
    if (story.platform === platform) score += 100;
    if (story.countryCode === countryCode) score += 60;
    else if (story.scope === 'Regional') score += 25;
    else if (story.scope === 'International') score += 10;
    if (preferredField && story.field === preferredField) score += 35;
    if (story.verificationStatus === 'Verified Public Example') score += 20;
    if (story.imageUrl) score += 12;
    return score;
  };

  return [...SUCCESS_STORIES].sort((a, b) => scoreStory(b) - scoreStory(a));
}

export function getMatchedSuccessStories(
  countryCode: string,
  countryName: string,
  platform: SocialPlatform,
  limit = 3
): MatchedStoriesResult {
  const exactVerifiedLocal = SUCCESS_STORIES.filter(
    (s) =>
      s.countryCode === countryCode &&
      s.platform === platform &&
      s.verificationStatus === 'Verified Public Example'
  );

  if (exactVerifiedLocal.length > 0) {
    const prioritized = [...exactVerifiedLocal].sort((a, b) => {
      if (a.imageUrl && !b.imageUrl) return -1;
      if (!a.imageUrl && b.imageUrl) return 1;
      return 0;
    });
    const combined = [...prioritized];
    if (combined.length < limit) {
      const samePlatformFallback = SUCCESS_STORIES.filter(
        (s) =>
          s.platform === platform &&
          !combined.some((c) => c.id === s.id) &&
          s.verificationStatus === 'Verified Public Example'
      );
      combined.push(...samePlatformFallback);
    }
    return {
      stories: combined.slice(0, limit),
      matchScope: 'exact_verified_local',
      contextNote: `Showing verified public ${platform} examples from ${countryName} to illustrate different creative and professional paths.`,
    };
  }

  const exactPlatformIllustrative = SUCCESS_STORIES.filter(
    (s) => s.platform === platform && s.verificationStatus === 'Illustrative Sample'
  );
  const samePlatformVerified = SUCCESS_STORIES.filter(
    (s) => s.platform === platform && s.verificationStatus === 'Verified Public Example'
  );

  if (samePlatformVerified.length > 0) {
    return {
      stories: samePlatformVerified.slice(0, limit),
      matchScope: 'regional_global_fallback',
      contextNote: `Verified ${countryName}-specific ${platform} examples are not yet cataloged. Showing verified regional and international ${platform} benchmarks instead.`,
    };
  }

  if (exactPlatformIllustrative.length > 0) {
    const regionalSupplement = SUCCESS_STORIES.filter(
      (s) =>
        (s.countryCode === countryCode || s.scope === 'Regional') &&
        s.verificationStatus === 'Verified Public Example'
    ).slice(0, Math.max(0, limit - exactPlatformIllustrative.length));

    return {
      stories: [...exactPlatformIllustrative, ...regionalSupplement].slice(0, limit),
      matchScope: 'illustrative_local',
      contextNote: `Verified public ${platform} creator profiles for ${countryName} are still being compiled. Below is a clearly labeled illustrative ${platform} pattern alongside verified regional examples.`,
    };
  }

  return {
    stories: getRecommendedSuccessStories(countryCode, platform).slice(0, limit),
    matchScope: 'regional_global_fallback',
    contextNote: `Showing verified regional and international examples while ${countryName}-specific ${platform} examples are verified.`,
  };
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
  const activeChannels = channels.filter((c) => c.connectionState === 'Demo data');
  const totalDeliverables = collaborations.reduce((sum, c) => sum + c.deliverables.length, 0);

  if (simulateInsufficientData || activeChannels.length === 0 || totalDeliverables === 0) {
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
          evidence: 'Enable demo metrics or log manual business outcomes to calculate.',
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
          label: 'Consistency & delivery reliability',
          score: 0,
          weight: weights.collaborationReliability,
          weightedContribution: 0,
          evidence: 'Requires completed learning/project deliverables.',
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

  const totalBusinessActions = activeChannels.reduce(
    (sum, c) =>
      sum +
      c.business.inquiries * 2 +
      c.business.qualifiedLeads * 4 +
      c.business.registrations * 3 +
      c.business.appDownloads * 2 +
      c.business.sales * 6,
    0
  );
  const totalClicks = activeChannels.reduce((sum, c) => sum + c.business.linkClicks, 0);
  const businessScore = clampScore(
    Math.min(100, (totalBusinessActions / 1600) * 80 + (totalClicks / 2000) * 20)
  );

  const avgEngagementRate =
    activeChannels.reduce((sum, c) => sum + c.attention.engagementRatePct, 0) /
    activeChannels.length;
  const totalDepthActions = activeChannels.reduce(
    (sum, c) => sum + c.attention.comments * 3 + c.attention.shares * 4 + c.attention.saves * 3,
    0
  );
  const engagementScore = clampScore(
    Math.min(100, avgEngagementRate * 9.5 + Math.min(28, totalDepthActions / 900))
  );

  const completedDeliverables = collaborations.reduce(
    (sum, c) => sum + c.deliverables.filter((d) => d.completed).length,
    0
  );
  const reliabilityScore = clampScore((completedDeliverables / totalDeliverables) * 100);

  const avgGrowthDelta =
    activeChannels.reduce((sum, c) => sum + c.attention.followerDeltaPct, 0) /
    activeChannels.length;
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
      evidence: `${totalClicks.toLocaleString()} link clicks and ${activeChannels.reduce((s, c) => s + c.business.qualifiedLeads + c.business.registrations + c.business.appDownloads, 0).toLocaleString()} leads, signups & downloads (demo)`,
    },
    {
      key: 'meaningfulEngagement',
      label: 'Meaningful engagement',
      score: engagementScore,
      weight: weights.meaningfulEngagement,
      weightedContribution: Number(((engagementScore * weights.meaningfulEngagement) / divisor).toFixed(1)),
      evidence: `${avgEngagementRate.toFixed(1)}% average engagement weighted toward comments, shares & saves`,
    },
    {
      key: 'collaborationReliability',
      label: 'Consistency & delivery reliability',
      score: reliabilityScore,
      weight: weights.collaborationReliability,
      weightedContribution: Number(((reliabilityScore * weights.collaborationReliability) / divisor).toFixed(1)),
      evidence: `${completedDeliverables} of ${totalDeliverables} tracked deliverables completed`,
    },
    {
      key: 'consistentAudienceGrowth',
      label: 'Consistent audience growth',
      score: growthScore,
      weight: weights.consistentAudienceGrowth,
      weightedContribution: Number(((growthScore * weights.consistentAudienceGrowth) / divisor).toFixed(1)),
      evidence: `+${avgGrowthDelta.toFixed(1)}% average period growth across ${activeChannels.length} demo-data channels`,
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

export interface CollaboratorFilters {
  query: string;
  roleType: 'all' | UserRoleType;
  experienceLevel: 'all' | ExperienceLevel;
  platform: 'all' | SocialPlatform;
  interest: 'all' | CompensationType;
  field?: 'all' | UserFieldId;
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
    if (filters.field && filters.field !== 'all' && !(p.fields ?? []).includes(filters.field))
      return false;
    if (q) {
      const haystack = [
        p.name,
        p.headline,
        p.location,
        p.lookingFor,
        p.serviceRateNote ?? '',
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
