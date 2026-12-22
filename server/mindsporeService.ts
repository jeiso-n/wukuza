import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  CollaboratorProfile,
  ContentProductionPreference,
  EquipmentInventory,
  ParticipationPathway,
  SocialPlatform,
  UserFieldId,
} from '../src/types/kuzavane';
import { getCountryByCode, getCountryPlatformMonetization } from '../src/data/monetizationData';

interface MindSporeWeightArtifact {
  model_id: string;
  framework: string;
  architecture: {
    input_dim: number;
    hidden_dim: number;
    output_dim: number;
    activations: string[];
  };
  training: {
    seed: number;
    samples: number;
    epochs: number;
    final_mse: number;
  };
  feature_names: string[];
  output_names: string[];
  weights: {
    w1: number[][];
    b1: number[];
    w2: number[][];
    b2: number[];
  };
}

export interface MindSporeRecommendationInput {
  countryCode?: string;
  platform?: SocialPlatform;
  selectedField?: UserFieldId;
  participationPathway?: ParticipationPathway;
  contentPreference?: ContentProductionPreference;
  equipment?: Partial<EquipmentInventory>;
  completedLessonsCount?: number;
  totalLessonsCount?: number;
  totalXp?: number;
  hasSavedNiche?: boolean;
  manualOutcomesCount?: number;
  collaborationsCount?: number;
}

export interface MindSporeCollaboratorMatch {
  id: string;
  name: string;
  roleLabel: string;
  location: string;
  experienceLevel: string;
  platforms: SocialPlatform[];
  matchScorePct: number;
  matchReasons: string[];
  serviceRateNote?: string;
}

export interface MindSporeRecommendationResult {
  modelMeta: {
    modelId: string;
    framework: string;
    dimensions: string;
    inferenceLatencyMs: number;
    deterministic: true;
    finalMse: number;
  };
  readinessScore: number;
  readinessTier: 'Starter' | 'Building Momentum' | 'Market Ready' | 'Impact Leader';
  recommendedTrack: 'face' | 'faceless' | 'hybrid';
  nextStageFocus: string;
  heads: {
    pathwayReadiness: number;
    directPayoutFit: number;
    indirectBusinessFit: number;
    facelessProductionFit: number;
    onCameraFit: number;
    collaborationLeverage: number;
  };
  monetizationMix: {
    directPayoutWeightPct: number;
    indirectBusinessWeightPct: number;
    primaryChannels: string[];
    countryPolicyNote: string;
  };
  featureAttributions: { signal: string; impact: 'high' | 'medium'; explanation: string }[];
  collaboratorMatches: MindSporeCollaboratorMatch[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEIGHTS_FILE = path.resolve(__dirname, '../ai/model_weights/wukuza_mindspore_v1.json');

let cachedArtifact: MindSporeWeightArtifact | null = null;

function clamp(v: number, lo = 0, hi = 1): number {
  return Math.max(lo, Math.min(hi, v));
}

function relu(x: number): number {
  return x > 0 ? x : 0;
}

function sigmoid(x: number): number {
  if (x >= 35) return 1;
  if (x <= -35) return 0;
  return 1 / (1 + Math.exp(-x));
}

export function loadMindSporeArtifact(): MindSporeWeightArtifact {
  if (cachedArtifact) return cachedArtifact;
  const raw = fs.readFileSync(WEIGHTS_FILE, 'utf8');
  cachedArtifact = JSON.parse(raw) as MindSporeWeightArtifact;
  return cachedArtifact;
}

export function runMindSporeForward(features: number[]): {
  outputs: number[];
  latencyMs: number;
} {
  const artifact = loadMindSporeArtifact();
  const { input_dim, hidden_dim, output_dim } = artifact.architecture;
  if (features.length !== input_dim) {
    throw new Error(`Expected ${input_dim} features, received ${features.length}`);
  }
  const t0 = performance.now();
  const x = features.map((v) => clamp(Number.isFinite(v) ? v : 0));
  const { w1, b1, w2, b2 } = artifact.weights;

  const h = new Array<number>(hidden_dim);
  for (let j = 0; j < hidden_dim; j += 1) {
    let sum = b1[j];
    for (let i = 0; i < input_dim; i += 1) {
      sum += x[i] * w1[i][j];
    }
    h[j] = relu(sum);
  }

  const out = new Array<number>(output_dim);
  for (let k = 0; k < output_dim; k += 1) {
    let sum = b2[k];
    for (let j = 0; j < hidden_dim; j += 1) {
      sum += h[j] * w2[j][k];
    }
    out[k] = sigmoid(sum);
  }

  const latencyMs = Number((performance.now() - t0).toFixed(3));
  return { outputs: out, latencyMs };
}

function encodeDirectPayout(availability: string): number {
  if (availability === 'Officially available') return 1.0;
  if (availability === 'Limited features') return 0.55;
  if (availability === 'Needs verification') return 0.35;
  return 0.0;
}

export function computeHuaweiMindSporeRecommendations(
  input: MindSporeRecommendationInput,
  candidateProfiles: CollaboratorProfile[]
): MindSporeRecommendationResult {
  const artifact = loadMindSporeArtifact();
  const countryCode = (input.countryCode || 'UG').toUpperCase();
  const country = getCountryByCode(countryCode);
  const platform: SocialPlatform = input.platform || 'YouTube';
  const monetization = getCountryPlatformMonetization(countryCode, platform);
  const pathway: ParticipationPathway = input.participationPathway || 'create';
  const pref: ContentProductionPreference = input.contentPreference || 'unsure';
  const equip = input.equipment ?? {};

  const totalLessons = Math.max(1, input.totalLessonsCount ?? 18);
  const completionRatio = clamp((input.completedLessonsCount ?? 0) / totalLessons);
  const xpNorm = clamp((input.totalXp ?? 0) / 600);
  const hasSavedNiche = input.hasSavedNiche ? 1 : 0;
  const outcomesNorm = clamp((input.manualOutcomesCount ?? 0) / 10);
  const collabNorm = clamp((input.collaborationsCount ?? 0) / 3);

  const isShortVideo = platform === 'TikTok' || platform === 'Instagram' ? 1 : 0;
  const isProfessional = platform === 'LinkedIn' || platform === 'X' ? 1 : 0;
  const hasMicOrLight = equip.microphone || equip.lighting ? 1 : 0;
  const canEditOrDesign = equip.canEditVideos || equip.canDesignGraphics ? 1 : 0;

  const features: number[] = [
    encodeDirectPayout(monetization.directAvailability),
    monetization.verificationStatus === 'Verified' ? 1 : 0,
    isShortVideo,
    isProfessional,
    pathway === 'create' ? 1 : 0,
    pathway === 'commission' ? 1 : 0,
    pathway === 'coordinate' ? 1 : 0,
    pref === 'face' ? 1 : 0,
    pref === 'faceless' ? 1 : 0,
    equip.smartphone === false ? 0 : 1,
    equip.computer ? 1 : 0,
    hasMicOrLight,
    canEditOrDesign,
    completionRatio,
    xpNorm,
    hasSavedNiche,
    outcomesNorm,
    collabNorm,
  ];

  const { outputs, latencyMs } = runMindSporeForward(features);
  const [
    pathwayReadiness,
    directPayoutFit,
    indirectBusinessFit,
    facelessProductionFit,
    onCameraFit,
    collaborationLeverage,
  ] = outputs;

  const readinessScore = Math.round(clamp(pathwayReadiness) * 100);
  const readinessTier: MindSporeRecommendationResult['readinessTier'] =
    readinessScore >= 80
      ? 'Impact Leader'
      : readinessScore >= 60
        ? 'Market Ready'
        : readinessScore >= 38
          ? 'Building Momentum'
          : 'Starter';

  const trackDiff = facelessProductionFit - onCameraFit;
  const recommendedTrack: 'face' | 'faceless' | 'hybrid' =
    Math.abs(trackDiff) < 0.08 ? 'hybrid' : trackDiff > 0 ? 'faceless' : 'face';

  const sumMix = Math.max(0.01, directPayoutFit + indirectBusinessFit);
  const directPayoutWeightPct = Math.round((directPayoutFit / sumMix) * 100);
  const indirectBusinessWeightPct = 100 - directPayoutWeightPct;

  const nextStageFocus =
    completionRatio < 0.25
      ? `Complete ${platform} fundamentals & confirm ${country.name} monetization rules before publishing.`
      : !hasSavedNiche
        ? `Lock a sharp niche angle in Discover to align your ${pathway === 'commission' ? 'creator briefs' : 'weekly content'} with real buyers.`
        : outcomesNorm < 0.2
          ? `Log your first 2 real-world outcomes (WhatsApp inquiries, clicks, or bookings) to measure business traction.`
          : `Scale with consistent weekly publishing and targeted collaborator partnerships (${Math.round(collaborationLeverage * 100)}% leverage score).`;

  const featureAttributions: MindSporeRecommendationResult['featureAttributions'] = [
    {
      signal: `${country.name} · ${platform} policy`,
      impact: 'high',
      explanation: `Direct monetization status is "${monetization.directAvailability}" (${monetization.verificationStatus}), weighting indirect income at ${indirectBusinessWeightPct}%.`,
    },
    {
      signal: `Participation pathway (${pathway})`,
      impact: 'high',
      explanation:
        pathway === 'commission'
          ? 'Prioritizes creator briefing, compensation transparency, and collaborator matches.'
          : pathway === 'coordinate'
            ? 'Prioritizes workflow deliverables, outcome attribution, and cross-platform coordination.'
            : 'Prioritizes sustainable smartphone-first or faceless production cadence.',
    },
    {
      signal: `Curriculum completion (${Math.round(completionRatio * 100)}%)`,
      impact: completionRatio >= 0.35 ? 'high' : 'medium',
      explanation: `${input.completedLessonsCount ?? 0} lessons completed and ${input.totalXp ?? 0} XP contribute directly to your readiness score (${readinessScore}/100).`,
    },
    {
      signal: equip.computer ? 'Smartphone + Computer setup' : 'Smartphone-first setup',
      impact: 'medium',
      explanation: equip.computer
        ? 'Unlocks desktop workflows (OBS Studio, Audacity, DaVinci Resolve) supporting faceless tutorials.'
        : 'Focuses on mobile-first editing and concise vertical formats without requiring studio gear.',
    },
  ];

  // Rank collaborators using MindSpore output heads + complementary skills
  const field = input.selectedField || 'technology';
  const eligibleCandidates = candidateProfiles.filter((p) => !p.isCurrentUser);

  const rankedMatches: MindSporeCollaboratorMatch[] = eligibleCandidates
    .map((profile) => {
      let score = 58;
      const reasons: string[] = [];

      if (profile.platforms.includes(platform)) {
        score += 14;
        reasons.push(`Active on ${platform}`);
      }
      if ((profile.fields ?? []).includes(field)) {
        score += 10;
        reasons.push(`Aligned with ${field.replace('_', ' ')}`);
      }
      if (
        (pathway === 'commission' || pathway === 'coordinate' || collaborationLeverage > 0.55) &&
        (profile.roleType === 'content_creator' || profile.roleType === 'dual_role')
      ) {
        score += 11;
        reasons.push('Complementary production & storytelling skill');
      } else if (pathway === 'create' && profile.roleType === 'product_owner') {
        score += 9;
        reasons.push('Potential client / product partner');
      }
      if (profile.location.toLowerCase().includes(country.name.toLowerCase())) {
        score += 6;
        reasons.push(`Local context (${country.name})`);
      }
      if (profile.metrics.reliabilityRate >= 95) {
        score += 3;
        reasons.push(`${profile.metrics.reliabilityRate}% delivery reliability`);
      }

      const matchScorePct = Math.max(60, Math.min(99, Math.round(score)));
      return {
        id: profile.id,
        name: profile.name,
        roleLabel: profile.roleLabel,
        location: profile.location,
        experienceLevel: profile.experienceLevel,
        platforms: profile.platforms,
        matchScorePct,
        matchReasons: reasons.length > 0 ? reasons.slice(0, 3) : ['Strong cross-disciplinary fit'],
        serviceRateNote: profile.serviceRateNote,
      };
    })
    .sort((a, b) => b.matchScorePct - a.matchScorePct)
    .slice(0, 4);

  return {
    modelMeta: {
      modelId: artifact.model_id,
      framework: artifact.framework,
      dimensions: `${artifact.architecture.input_dim} -> ${artifact.architecture.hidden_dim} (ReLU) -> ${artifact.architecture.output_dim} (Sigmoid)`,
      inferenceLatencyMs: latencyMs,
      deterministic: true,
      finalMse: artifact.training.final_mse,
    },
    readinessScore,
    readinessTier,
    recommendedTrack,
    nextStageFocus,
    heads: {
      pathwayReadiness: Number(pathwayReadiness.toFixed(4)),
      directPayoutFit: Number(directPayoutFit.toFixed(4)),
      indirectBusinessFit: Number(indirectBusinessFit.toFixed(4)),
      facelessProductionFit: Number(facelessProductionFit.toFixed(4)),
      onCameraFit: Number(onCameraFit.toFixed(4)),
      collaborationLeverage: Number(collaborationLeverage.toFixed(4)),
    },
    monetizationMix: {
      directPayoutWeightPct,
      indirectBusinessWeightPct,
      primaryChannels: monetization.indirectMethods.slice(0, 3),
      countryPolicyNote: monetization.directSummary,
    },
    featureAttributions,
    collaboratorMatches: rankedMatches,
  };
}
