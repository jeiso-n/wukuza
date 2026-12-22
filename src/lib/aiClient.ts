import type { OnboardingProfile, SocialPlatform } from '../types/kuzavane';
import { getFieldById } from '../data/fieldsData';
import { getCountryByCode, getCountryPlatformMonetization } from '../data/monetizationData';

export type AiRequestMode = 'coach' | 'niche_guidance' | 'lesson_help';

export interface AiStatusResponse {
  configured: boolean;
  provider: string;
  model: string;
  activeProviderId?: 'huawei_maas' | 'gemini' | 'none';
  huaweiMaasConfigured?: boolean;
  geminiConfigured?: boolean;
  supportedProviders?: string[];
}

export interface AiReplyResponse {
  ok: true;
  reply: string;
  model: string;
  provider?: string;
  providerId?: 'huawei_maas' | 'gemini';
  mode: AiRequestMode;
  disclaimer: string;
}

export interface AiClientError {
  ok: false;
  code: string;
  message: string;
}

export function buildNonPiiLearnerContext(
  onboarding: OnboardingProfile,
  activePlatform: SocialPlatform,
  lessonContext?: { stageTitle?: string; lessonTitle?: string; lessonSummary?: string }
) {
  const country = getCountryByCode(onboarding.countryCode);
  const field = getFieldById(onboarding.selectedField);
  const monetization = getCountryPlatformMonetization(onboarding.countryCode, activePlatform);

  return {
    countryName: country.name,
    platform: activePlatform,
    directMonetizationStatus: `${monetization.directAvailability} (${monetization.verificationStatus})`,
    fieldLabel: field.label,
    subfield: onboarding.selectedSubfield,
    skills: onboarding.skills,
    interests: onboarding.passions,
    objective: onboarding.mainObjective,
    participationPathway: onboarding.participationPathway || 'create',
    contentPreference: onboarding.contentPreference,
    hasComputer: onboarding.equipment.computer,
    hasSmartphone: onboarding.equipment.smartphone,
    stageTitle: lessonContext?.stageTitle,
    lessonTitle: lessonContext?.lessonTitle,
    lessonSummary: lessonContext?.lessonSummary,
  };
}

export async function fetchAiStatus(): Promise<AiStatusResponse> {
  try {
    const res = await fetch('/api/ai/status');
    if (!res.ok) {
      return {
        configured: false,
        provider: 'Unconfigured (Huawei ModelArts MaaS / Google Gemini)',
        model: 'DeepSeek-V3',
        activeProviderId: 'none',
        supportedProviders: ['Huawei Cloud ModelArts Studio (MaaS)', 'Google Gemini (@google/genai)'],
      };
    }
    return (await res.json()) as AiStatusResponse;
  } catch {
    return {
      configured: false,
      provider: 'Unconfigured (Huawei ModelArts MaaS / Google Gemini)',
      model: 'DeepSeek-V3',
      activeProviderId: 'none',
      supportedProviders: ['Huawei Cloud ModelArts Studio (MaaS)', 'Google Gemini (@google/genai)'],
    };
  }
}

export async function requestKuzavaneAi(params: {
  mode: AiRequestMode;
  message: string;
  history?: { role: 'user' | 'assistant'; content: string }[];
  context: ReturnType<typeof buildNonPiiLearnerContext>;
}): Promise<AiReplyResponse | AiClientError> {
  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        code: typeof data.error === 'string' ? data.error : 'REQUEST_FAILED',
        message:
          typeof data.message === 'string'
            ? data.message
            : 'Viany could not complete this request right now.',
      };
    }
    return data as unknown as AiReplyResponse;
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Could not reach the WUKUZA AI endpoint. Ensure the local server is running.',
    };
  }
}
