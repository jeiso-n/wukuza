import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

export type AiRequestMode = 'coach' | 'niche_guidance' | 'lesson_help';

export interface SanitizedLearnerContext {
  countryName?: string;
  platform?: string;
  directMonetizationStatus?: string;
  fieldLabel?: string;
  subfield?: string;
  skills?: string;
  interests?: string;
  objective?: string;
  participationPathway?: string;
  contentPreference?: string;
  hasComputer?: boolean;
  hasSmartphone?: boolean;
  lessonTitle?: string;
  lessonSummary?: string;
  stageTitle?: string;
}

export interface AiRequestPayload {
  mode: AiRequestMode;
  message: string;
  history?: { role: 'user' | 'assistant'; content: string }[];
  context?: SanitizedLearnerContext;
}

export interface AiServiceResult {
  ok: true;
  reply: string;
  model: string;
  mode: AiRequestMode;
  disclaimer: string;
}

export interface AiServiceError {
  ok: false;
  status: number;
  code: 'AI_NOT_CONFIGURED' | 'INVALID_INPUT' | 'UPSTREAM_ERROR';
  message: string;
}

const VALID_MODES: AiRequestMode[] = ['coach', 'niche_guidance', 'lesson_help'];
const MAX_MESSAGE_LEN = 1200;
const MAX_HISTORY_ITEMS = 6;

export function getAiConfigurationStatus(): {
  configured: boolean;
  provider: string;
  model: string;
} {
  const key = (process.env.GEMINI_API_KEY ?? '').trim();
  const configured = key.length >= 10 && key !== 'MY_GEMINI_API_KEY';
  const model = (process.env.GEMINI_MODEL ?? 'gemini-2.5-flash').trim() || 'gemini-2.5-flash';
  return {
    configured,
    provider: 'Google Gemini (@google/genai)',
    model,
  };
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function validateAiPayload(
  raw: unknown
): { valid: true; payload: AiRequestPayload } | { valid: false; message: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, message: 'Request body must be a JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  const mode = obj.mode as AiRequestMode;
  if (!VALID_MODES.includes(mode)) {
    return {
      valid: false,
      message: 'Invalid mode. Expected one of: coach, niche_guidance, lesson_help.',
    };
  }
  const message = cleanText(obj.message, MAX_MESSAGE_LEN);
  if (message.length < 2) {
    return { valid: false, message: 'Please enter a question or prompt (at least 2 characters).' };
  }

  const rawHistory = Array.isArray(obj.history) ? obj.history : [];
  const history = rawHistory
    .slice(-MAX_HISTORY_ITEMS)
    .filter(
      (item): item is { role: 'user' | 'assistant'; content: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as Record<string, unknown>).role === 'user' ||
          (item as Record<string, unknown>).role === 'assistant') &&
        typeof (item as Record<string, unknown>).content === 'string'
    )
    .map((item) => ({
      role: item.role,
      content: cleanText(item.content, 600),
    }))
    .filter((item) => item.content.length > 0);

  const rawCtx =
    obj.context && typeof obj.context === 'object'
      ? (obj.context as Record<string, unknown>)
      : {};

  // Strictly whitelist non-PII educational context only (never transmit user name, email, or phone)
  const context: SanitizedLearnerContext = {
    countryName: cleanText(rawCtx.countryName, 60) || undefined,
    platform: cleanText(rawCtx.platform, 40) || undefined,
    directMonetizationStatus: cleanText(rawCtx.directMonetizationStatus, 60) || undefined,
    fieldLabel: cleanText(rawCtx.fieldLabel, 80) || undefined,
    subfield: cleanText(rawCtx.subfield, 80) || undefined,
    skills: cleanText(rawCtx.skills, 200) || undefined,
    interests: cleanText(rawCtx.interests, 200) || undefined,
    objective: cleanText(rawCtx.objective, 120) || undefined,
    participationPathway: cleanText(rawCtx.participationPathway, 40) || undefined,
    contentPreference: cleanText(rawCtx.contentPreference, 40) || undefined,
    hasComputer: typeof rawCtx.hasComputer === 'boolean' ? rawCtx.hasComputer : undefined,
    hasSmartphone: typeof rawCtx.hasSmartphone === 'boolean' ? rawCtx.hasSmartphone : undefined,
    lessonTitle: cleanText(rawCtx.lessonTitle, 140) || undefined,
    lessonSummary: cleanText(rawCtx.lessonSummary, 300) || undefined,
    stageTitle: cleanText(rawCtx.stageTitle, 120) || undefined,
  };

  return {
    valid: true,
    payload: { mode, message, history, context },
  };
}

export function buildSystemInstruction(payload: AiRequestPayload): string {
  const ctx = payload.context ?? {};
  const contextLines = [
    ctx.countryName ? `- Country: ${ctx.countryName}` : null,
    ctx.platform ? `- Active platform: ${ctx.platform}` : null,
    ctx.directMonetizationStatus
      ? `- Country direct monetization status: ${ctx.directMonetizationStatus}`
      : null,
    ctx.fieldLabel ? `- Field: ${ctx.fieldLabel}${ctx.subfield ? ` (${ctx.subfield})` : ''}` : null,
    ctx.skills ? `- Existing skills: ${ctx.skills}` : null,
    ctx.interests ? `- Interests: ${ctx.interests}` : null,
    ctx.objective ? `- Primary goal: ${ctx.objective}` : null,
    ctx.participationPathway
      ? `- Participation pathway: ${
          ctx.participationPathway === 'commission'
            ? 'Work with a creator (commissions creators for brand/business)'
            : ctx.participationPathway === 'coordinate'
              ? 'Manage & coordinate creators (social media operations & coordination)'
              : 'Create yourself (produces content directly)'
        }`
      : null,
    ctx.contentPreference ? `- Format preference: ${ctx.contentPreference}` : null,
    ctx.hasComputer !== undefined || ctx.hasSmartphone !== undefined
      ? `- Equipment: ${ctx.hasSmartphone ? 'Smartphone' : 'Limited phone'}${ctx.hasComputer ? ' + Computer' : ' (phone-first, no computer)'}`
      : null,
    ctx.stageTitle ? `- Current roadmap stage: ${ctx.stageTitle}` : null,
    ctx.lessonTitle ? `- Current lesson: ${ctx.lessonTitle}` : null,
    ctx.lessonSummary ? `- Lesson focus: ${ctx.lessonSummary}` : null,
  ].filter(Boolean);

  const modeGuidance =
    payload.mode === 'niche_guidance'
      ? 'Focus on generating 2–3 concrete, realistic niche/positioning directions tailored to the learner’s skills, country, equipment, and format preference. Explain WHY each direction fits and name practical indirect and direct opportunity paths.'
      : payload.mode === 'lesson_help'
        ? 'Act as a contextual tutor for the learner’s current lesson. Give a clear plain-language explanation, one realistic local or global example matching their field, and one 5-minute practical exercise they can try today.'
        : 'Act as Viany, Kuzavane’s AI Coach. Give practical, concise guidance on social media platforms, country-aware monetization, content positioning, commissioning or coordinating creators, and platform policies.';

  return [
    'You are Viany, Kuzavane’s AI Coach (Kuzavane — "Grow with Direction. Learn. Connect. Grow. Earn.").',
    'Kuzavane is NOT a social network; it helps skilled people, creators, students, and businesses turn existing skills into visibility, connections, and sustainable opportunities on platforms like YouTube, TikTok, Instagram, LinkedIn, Facebook, X, and Pinterest.',
    '',
    'Strict Principles:',
    '1. Be concise, structured, and easy to understand (short paragraphs or bullet points; avoid walls of text).',
    '2. NEVER promise guaranteed income, viral views, or automatic monetization eligibility.',
    '3. Respect country monetization reality: clearly distinguish direct platform payouts from indirect business income (clients, bookings, services, products, employment, collaborations).',
    '4. Never require expensive cameras or fame; respect smartphone-first and faceless preferences.',
    '5. Remind users they can either create content themselves or collaborate with creators.',
    '',
    `Task Mode (${payload.mode}): ${modeGuidance}`,
    '',
    contextLines.length > 0
      ? `Learner Context (non-PII):\n${contextLines.join('\n')}`
      : 'Learner Context: General beginner learner.',
  ].join('\n');
}

export async function generateKuzavaneAiReply(
  rawPayload: unknown
): Promise<AiServiceResult | AiServiceError> {
  const validation = validateAiPayload(rawPayload);
  if (!validation.valid) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_INPUT',
      message: validation.message,
    };
  }

  const config = getAiConfigurationStatus();
  if (!config.configured) {
    return {
      ok: false,
      status: 503,
      code: 'AI_NOT_CONFIGURED',
      message:
        'Viany (live AI Coach) is not configured yet. Add a valid GEMINI_API_KEY in your server environment (.env) and restart the server. All Kuzavane lessons, roadmaps, niche tools, and examples continue working normally.',
    };
  }

  const { payload } = validation;
  const systemInstruction = buildSystemInstruction(payload);
  const contents = [
    ...(payload.history ?? []).map((h) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }],
    })),
    {
      role: 'user',
      parts: [{ text: payload.message }],
    },
  ];

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: config.model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.55,
        maxOutputTokens: 700,
      },
    });

    const text = (response.text ?? '').trim();
    if (!text) {
      return {
        ok: false,
        status: 502,
        code: 'UPSTREAM_ERROR',
        message: 'The AI provider returned an empty response. Please try rephrasing your question.',
      };
    }

    return {
      ok: true,
      reply: text,
      model: config.model,
      mode: payload.mode,
      disclaimer:
        'AI-generated educational guidance. Always verify official platform monetization policies for your country.',
    };
  } catch {
    return {
      ok: false,
      status: 502,
      code: 'UPSTREAM_ERROR',
      message:
        'Unable to reach the Google Gemini service right now. Check your network connection or GEMINI_API_KEY configuration and try again.',
    };
  }
}
