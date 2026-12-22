import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Compass,
  Cpu,
  Info,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useKuzavane } from '../context/KuzavaneContext';
import { getFieldById } from '../data/fieldsData';
import { getCountryByCode, getCountryPlatformMonetization } from '../data/monetizationData';
import {
  buildNonPiiLearnerContext,
  fetchAiStatus,
  requestKuzavaneAi,
  type AiRequestMode,
  type AiStatusResponse,
} from '../lib/aiClient';
import {
  fetchMindSporeRecommendations,
  type MindSporeRecommendationResponse,
} from '../lib/backendClient';
import type { AiChatMessage } from '../types/kuzavane';

interface AiCoachViewProps {
  initialPrompt?: string;
  initialMode?: AiRequestMode;
  lessonContext?: {
    stageTitle: string;
    lessonTitle: string;
    lessonSummary: string;
  } | null;
  onClearLessonContext?: () => void;
}

const MODE_META: { id: AiRequestMode; label: string; desc: string; icon: typeof Sparkles }[] = [
  {
    id: 'coach',
    label: 'Strategy Coach',
    desc: 'Platform strategy, pathways & next steps',
    icon: Sparkles,
  },
  {
    id: 'niche_guidance',
    label: 'Skill & Niche Guidance',
    desc: 'Realistic positioning from your onboarding profile',
    icon: Compass,
  },
  {
    id: 'lesson_help',
    label: 'Lesson Support',
    desc: 'Simplified explanations, examples & exercises',
    icon: BookOpen,
  },
];

export function AiCoachView({
  initialPrompt,
  initialMode = 'coach',
  lessonContext,
  onClearLessonContext,
}: AiCoachViewProps) {
  const { state, learningProgress, totalXp } = useKuzavane();
  const [mode, setMode] = useState<AiRequestMode>(initialMode);
  const [input, setInput] = useState<string>(initialPrompt ?? '');
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [status, setStatus] = useState<AiStatusResponse | null>(null);
  const [msReport, setMsReport] = useState<MindSporeRecommendationResponse | null>(null);
  const [msLoading, setMsLoading] = useState(false);
  const [msError, setMsError] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  const runMindSporeDiagnostic = async () => {
    setMsLoading(true);
    setMsError(null);
    const res = await fetchMindSporeRecommendations({
      countryCode: state.onboarding.countryCode,
      platform: state.activePlatform,
      selectedField: state.onboarding.selectedField,
      participationPathway: state.onboarding.participationPathway || 'create',
      contentPreference: state.onboarding.contentPreference,
      equipment: state.onboarding.equipment,
      completedLessonsCount: learningProgress.completedLessons,
      totalLessonsCount: learningProgress.totalLessons,
      totalXp,
      hasSavedNiche: Boolean(state.onboarding.selectedNiche),
      manualOutcomesCount: state.manualOutcomeLogs.length,
      collaborationsCount: state.collaborations.length,
    });
    setMsLoading(false);
    if (!res.ok) {
      setMsError(res.message);
      return;
    }
    setMsReport(res.data);
  };

  const country = getCountryByCode(state.onboarding.countryCode);
  const field = getFieldById(state.onboarding.selectedField);
  const monetization = getCountryPlatformMonetization(
    state.onboarding.countryCode,
    state.activePlatform
  );

  const effectiveLessonContext = lessonContext ?? {
    stageTitle: `Stage ${learningProgress.currentLevel.levelNumber}: ${learningProgress.currentLevel.title}`,
    lessonTitle:
      learningProgress.nextLesson?.lesson.title ?? learningProgress.currentLevel.lessons[0]?.title,
    lessonSummary:
      learningProgress.nextLesson?.lesson.summary ??
      learningProgress.currentLevel.lessons[0]?.summary,
  };

  useEffect(() => {
    fetchAiStatus().then(setStatus);
  }, []);

  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialPrompt) setInput(initialPrompt);
  }, [initialPrompt]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const pathway = state.onboarding.participationPathway || 'create';
  const pathwayLabel =
    pathway === 'commission'
      ? 'Work with a creator'
      : pathway === 'coordinate'
        ? 'Manage & coordinate creators'
        : 'Create yourself';

  const quickPrompts: Record<AiRequestMode, string[]> = {
    coach:
      pathway === 'commission'
        ? [
            `How do I write a clear creative brief for a ${state.activePlatform} creator in ${country.name} for ${field.shortLabel}?`,
            `What should I look for before commissioning a creator to promote my business on ${state.activePlatform}?`,
            `How should I measure business results on ${state.activePlatform} instead of just views?`,
          ]
        : pathway === 'coordinate'
          ? [
              `How do I organize a weekly ${state.activePlatform} workflow when coordinating creators for a client in ${country.name}?`,
              `What deliverables and metrics should a creator coordinator track on ${state.activePlatform}?`,
              `How can I start offering creator coordination for small businesses in ${field.shortLabel}?`,
            ]
          : [
              `How can I use ${state.activePlatform} in ${country.name} to reach my goal (${state.onboarding.mainObjective}) in ${field.shortLabel}?`,
              `Explain direct vs. indirect income on ${state.activePlatform} in ${country.name}.`,
              `Should I create content myself on my phone or collaborate with a creator?`,
            ],
    niche_guidance: [
      `Suggest 3 realistic ${state.activePlatform} angles for ${field.label} in ${country.name} that fit my "${pathwayLabel}" pathway.`,
      `How can I stand out in ${field.label} (${state.onboarding.selectedSubfield || field.shortLabel}) without copying generic trends?`,
    ],
    lesson_help: [
      `Explain "${effectiveLessonContext.lessonTitle}" in simple terms with one example for ${field.shortLabel}.`,
      `Give me a 5-minute practical exercise for "${effectiveLessonContext.lessonTitle}" I can try today.`,
    ],
  };

  const handleSend = async (promptOverride?: string) => {
    const trimmed = (promptOverride ?? input).trim();
    if (trimmed.length < 2 || loading) return;

    setErrorMsg(null);
    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode,
    };

    const historyForApi = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    if (!promptOverride) setInput('');
    setLoading(true);

    const context = buildNonPiiLearnerContext(
      state.onboarding,
      state.activePlatform,
      mode === 'lesson_help' ? effectiveLessonContext : undefined
    );

    const result = await requestKuzavaneAi({
      mode,
      message: trimmed,
      history: historyForApi,
      context,
    });

    setLoading(false);

    if (!result.ok) {
      setErrorMsg(result.message);
      return;
    }

    const assistantMsg: AiChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: result.reply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: result.mode,
      model: result.model,
    };
    setMessages((prev) => [...prev, assistantMsg]);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="kz-section-label">VIANY · WUKUZA AI COACH</span>
          <h1
            className="mt-2 font-display font-medium tracking-[-0.045em]"
            style={{ fontSize: 'clamp(30px, 3.8vw, 46px)', lineHeight: 1.08 }}
          >
            Viany{' '}
            <em className="not-italic" style={{ color: 'var(--muted)' }}>
              AI Coach
            </em>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Practical guidance grounded in your country ({country.name}), platform (
            {state.activePlatform}), field ({field.shortLabel}), and pathway ({pathwayLabel})—with
            zero false income promises.
          </p>
        </div>

        {/* Live Server Configuration Status Pill */}
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold self-start sm:self-auto"
          style={{
            borderColor: status?.configured ? 'var(--success)' : 'var(--warning)',
            background: status?.configured ? 'var(--success-soft)' : 'var(--warning-soft)',
            color: status?.configured ? 'var(--success)' : 'var(--warning)',
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: status?.configured ? 'var(--success)' : 'var(--warning)' }}
          />
          <span>
            {status === null
              ? 'Checking AI backend...'
              : status.configured
                ? `Live AI Ready · ${status.activeProviderId === 'huawei_maas' ? 'Huawei MaaS' : 'Gemini'} (${status.model})`
                : 'LLM Key Not Configured (MindSpore Ready)'}
          </span>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {MODE_META.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className="rounded-2xl border p-4 text-left transition-all cursor-pointer"
              style={{
                borderColor: active ? 'var(--primary)' : 'var(--line)',
                background: active ? 'var(--primary-soft)' : 'var(--surface)',
              }}
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4" style={{ color: 'var(--primary)' }} />
                <span className="font-display text-sm font-semibold">{item.label}</span>
              </div>
              <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                {item.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Honest Server-Side Credential Notice (if no LLM key is configured) */}
      {status && !status.configured && (
        <div
          className="rounded-2xl border p-4 sm:p-5 flex items-start gap-3 text-xs leading-relaxed"
          style={{ borderColor: 'var(--warning)', background: 'var(--warning-soft)' }}
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--warning)' }} />
          <div className="space-y-1">
            <p className="font-bold" style={{ color: 'var(--warning)' }}>
              Live LLM chat credentials are not configured on the server yet
            </p>
            <p>
              To protect credentials, WUKUZA never embeds API keys in the browser and never fakes
              chat replies. Set <code className="font-mono font-semibold">HUAWEI_MAAS_API_KEY</code>{' '}
              (Huawei Cloud ModelArts Studio MaaS · DeepSeek-V3) or{' '}
              <code className="font-mono font-semibold">GEMINI_API_KEY</code> in{' '}
              <code className="font-mono">.env</code> and restart the server. Below, you can run
              the live <strong>Huawei MindSpore Adaptive Diagnostic</strong> 100% offline.
            </p>
          </div>
        </div>
      )}

      {/* Huawei MindSpore Adaptive Pathway Diagnostic (100% Live Offline Inference) */}
      <section className="kz-card p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-xl"
              style={{ background: 'var(--primary-soft)', color: 'var(--accent)' }}
            >
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-semibold">
                  Huawei MindSpore Adaptive Diagnostic
                </h2>
                <span
                  className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                  style={{ background: 'var(--success-soft)', color: 'var(--success)' }}
                >
                  18→24→6 MLP · Live
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Real deterministic neural forward pass scoring your readiness, country monetization
                mix, production track, and collaborator matches.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={runMindSporeDiagnostic}
            disabled={msLoading}
            className="kz-btn kz-btn-sm self-start sm:self-auto"
          >
            {msLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Cpu className="h-3.5 w-3.5" />}
            <span>{msReport ? 'Re-run Diagnostic' : 'Run MindSpore Diagnostic'}</span>
          </button>
        </div>

        {msError && (
          <p className="text-xs" style={{ color: 'var(--danger)' }}>
            {msError}
          </p>
        )}

        {msReport && (
          <div className="space-y-4 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border p-3.5" style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}>
                <span className="kz-section-label">Readiness Score</span>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
                  {msReport.readinessScore}/100
                </p>
                <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                  {msReport.readinessTier} · {msReport.modelMeta.inferenceLatencyMs}ms
                </p>
              </div>
              <div className="rounded-xl border p-3.5" style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}>
                <span className="kz-section-label">Recommended Track</span>
                <p className="mt-1 font-display text-xl font-semibold capitalize">
                  {msReport.recommendedTrack === 'face' ? 'On-camera' : msReport.recommendedTrack}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                  Collab leverage: {Math.round(msReport.heads.collaborationLeverage * 100)}%
                </p>
              </div>
              <div className="rounded-xl border p-3.5" style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}>
                <span className="kz-section-label">{country.name} Monetization Mix</span>
                <p className="mt-1 font-display text-sm font-semibold tabular-nums">
                  {msReport.monetizationMix.directPayoutWeightPct}% Direct ·{' '}
                  {msReport.monetizationMix.indirectBusinessWeightPct}% Indirect
                </p>
                <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full" style={{ background: 'var(--surface-2)' }}>
                  <div
                    style={{
                      width: `${msReport.monetizationMix.directPayoutWeightPct}%`,
                      background: 'var(--accent)',
                    }}
                  />
                  <div
                    style={{
                      width: `${msReport.monetizationMix.indirectBusinessWeightPct}%`,
                      background: 'var(--success)',
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <span className="kz-section-label">Top Feature Attributions</span>
                {msReport.featureAttributions.map((attr) => (
                  <div
                    key={attr.signal}
                    className="rounded-xl border px-3 py-2 text-xs"
                    style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                  >
                    <p className="font-semibold">{attr.signal}</p>
                    <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                      {attr.explanation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <span className="kz-section-label">MindSpore-Matched Collaborators</span>
                {msReport.collaboratorMatches.map((match) => (
                  <div
                    key={match.id}
                    className="rounded-xl border px-3 py-2.5 flex items-start justify-between gap-2 text-xs"
                    style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold truncate">
                        {match.name}{' '}
                        <span className="font-normal" style={{ color: 'var(--muted)' }}>
                          · {match.roleLabel}
                        </span>
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
                        {match.matchReasons.join(' · ')}
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold"
                      style={{ background: 'var(--primary-soft)', color: 'var(--accent)' }}
                    >
                      {match.matchScorePct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Active Non-PII Context Card */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="kz-card p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="kz-section-label">Context Shared With AI</span>
              <ShieldCheck className="h-4 w-4" style={{ color: 'var(--success)' }} />
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
              Only non-personal learning context is sent to our server-side AI endpoint—never your
              name, email, or credentials.
            </p>

            <dl className="space-y-2 border-t pt-3 text-xs" style={{ borderColor: 'var(--line)' }}>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--muted)' }}>Country</dt>
                <dd className="font-semibold text-right">{country.name}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--muted)' }}>Platform</dt>
                <dd className="font-semibold text-right">{state.activePlatform}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--muted)' }}>Monetization</dt>
                <dd className="font-semibold text-right">{monetization.directAvailability}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--muted)' }}>Field</dt>
                <dd className="font-semibold text-right">{field.shortLabel}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--muted)' }}>Pathway</dt>
                <dd className="font-semibold text-right">{pathwayLabel}</dd>
              </div>
              {pathway === 'create' && (
                <div className="flex justify-between gap-2">
                  <dt style={{ color: 'var(--muted)' }}>Format</dt>
                  <dd className="font-semibold text-right capitalize">{state.onboarding.contentPreference}</dd>
                </div>
              )}
            </dl>

            {mode === 'lesson_help' && effectiveLessonContext.lessonTitle && (
              <div
                className="rounded-xl border p-3 text-xs space-y-1"
                style={{ borderColor: 'var(--primary)', background: 'var(--primary-soft)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold" style={{ color: 'var(--primary)' }}>
                    Active Lesson Context
                  </span>
                  {lessonContext && onClearLessonContext && (
                    <button
                      type="button"
                      onClick={onClearLessonContext}
                      className="text-[11px] underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <p className="font-semibold">{effectiveLessonContext.lessonTitle}</p>
              </div>
            )}
          </div>

          {/* Starter Prompts */}
          <div className="kz-card p-5 space-y-2.5">
            <span className="kz-section-label">Suggested Prompts</span>
            <div className="space-y-2 pt-1">
              {quickPrompts[mode].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  disabled={loading}
                  className="w-full rounded-xl border p-3 text-left text-xs leading-snug transition-all hover:opacity-90 cursor-pointer disabled:opacity-50"
                  style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right: Interactive Conversation Workspace */}
        <section className="kz-card lg:col-span-8 flex flex-col min-h-[480px] overflow-hidden">
          <div
            className="flex items-center justify-between gap-3 border-b px-5 py-3.5"
            style={{ borderColor: 'var(--line)' }}
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="h-4 w-4" style={{ color: 'var(--primary)' }} />
              <span>
                {MODE_META.find((m) => m.id === mode)?.label} · {state.activePlatform} ({country.code})
              </span>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
                style={{ color: 'var(--muted)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Message Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[440px]">
            {messages.length === 0 ? (
              <div className="py-12 text-center space-y-3 max-w-md mx-auto">
                <span
                  className="inline-grid h-12 w-12 place-items-center rounded-2xl"
                  style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}
                >
                  <Sparkles className="h-6 w-6" />
                </span>
                <h2 className="font-display text-lg font-semibold">
                  Ask Viany about your next step
                </h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Choose a suggested prompt on the left or type your own question below. Responses
                  adapt to {country.name} and your {pathwayLabel.toLowerCase()} pathway.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className="max-w-[88%] rounded-2xl border px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap"
                    style={
                      msg.role === 'user'
                        ? {
                            background: 'var(--primary)',
                            borderColor: 'var(--primary)',
                            color: 'var(--primary-ink)',
                          }
                        : {
                            background: 'var(--bg)',
                            borderColor: 'var(--line)',
                            color: 'var(--ink)',
                          }
                    }
                  >
                    {msg.role === 'assistant' && (
                      <div
                        className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em]"
                        style={{ color: 'var(--primary)' }}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>AI-Generated Guidance · {msg.model ?? 'Gemini'}</span>
                      </div>
                    )}
                    {msg.content}
                  </div>
                  <span className="mt-1 px-1 text-[10px]" style={{ color: 'var(--muted)' }}>
                    {msg.role === 'user' ? 'You' : 'Viany'} · {msg.timestamp}
                  </span>
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2.5 text-xs font-medium" style={{ color: 'var(--primary)' }}>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Viany is thinking...</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5"
                style={{
                  borderColor: 'var(--danger)',
                  background: 'var(--danger-soft)',
                  color: 'var(--danger)',
                }}
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="border-t p-4 space-y-2"
            style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
          >
            <div className="flex items-center gap-2.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask Viany about ${state.activePlatform}, ${field.shortLabel}, or ${country.name}...`}
                aria-label="Ask Viany"
                maxLength={1200}
                className="h-11 flex-1 rounded-xl border px-3.5 text-sm"
                style={{ background: 'var(--bg)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
              <button
                type="submit"
                disabled={loading || input.trim().length < 2}
                className="kz-btn kz-btn-sm shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </button>
            </div>
            <p className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--muted)' }}>
              <Info className="h-3 w-3 shrink-0" />
              <span>
                AI responses are educational guidance only and never guarantee views or monetization.
              </span>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
