# WUKUZA AI Intelligence Assessment

**Date:** 2026-12-18
**Branch:** `feature/wukuza-ai-intelligence`
**Base:** `feature/wukuza-learning-persistence` @ `f28d236` (inherits the backend foundation, authentication and learning persistence)
**Scope:** Step 1 audit only. No AI implementation was changed.

---

## 1. Existing AI Capabilities (verified)

| Capability | Status | Evidence |
|---|---|---|
| Server-side Gemini integration | Implemented | `server/aiService.ts` (268 lines), `@google/genai` 2.32.0 (`package-lock.json`) |
| Provider key never in the browser | Implemented | Key read from `process.env.GEMINI_API_KEY` (`aiService.ts:55,230`); no key string in `dist` bundle |
| Three coaching modes | Implemented | `coach`, `niche_guidance`, `lesson_help` (`aiService.ts:46`) |
| Personalised prompt context | Implemented | `buildSystemInstruction` (`aiService.ts:136-190`), context from `src/lib/aiClient.ts:27-53` |
| Input validation & PII whitelist | Implemented | `validateAiPayload` (`aiService.ts:70-134`), zod schema (`server/http/routes/ai.routes.ts`) |
| Honest unconfigured behaviour | Implemented | HTTP 503 `AI_NOT_CONFIGURED`, no fabricated reply (`aiService.ts:205-214`) |
| Legacy + versioned AI routes | Implemented | `/api/ai/status|chat` preserved; `/api/v1/ai/status|chat` added |
| AI Coach UI | Implemented | `src/components/AiCoachView.tsx` (525 lines): modes, quick prompts, context card, error/empty/loading states |
| Conversation persistence | **Missing** | Messages live in React state only (`AiCoachView.tsx:66`); the view is remounted with a new key on navigation (`src/App.tsx:293`), discarding history |
| Grounding / RAG / citations | **Missing** | No embedding, retrieval, vector store or citation code anywhere (`grep` over `src`/`server`) |
| Tool / function calling | **Missing** | No tool definitions or execution in the AI layer |
| Streaming, timeout, retry, abort | **Missing** | No occurrences in `aiService.ts`/`aiClient.ts` |
| AI evaluation harness | **Missing** | Only 2 AI tests: payload/PII validation and the unconfigured 503 (`server/__tests__/aiService.test.ts`) |
| Per-user AI quotas / usage tracking | **Missing** | Only the global `/api` rate limit applies |

## 2. How the Current AI Works

```text
AiCoachView (mode, prompt, context card)
  → buildNonPiiLearnerContext()  [country, platform, monetization status, field, skills,
                                 interests, goal, pathway, format, equipment, lesson context]
  → POST /api/v1/ai/chat (or legacy /api/ai/chat)
  → validateAiPayload(): mode allowlist, message ≤1200, history ≤6×600, strict context whitelist
  → buildSystemInstruction(): persona + strict principles + mode guidance + learner context
  → GoogleGenAI.models.generateContent({ model, contents, systemInstruction,
                                         temperature: 0.55, maxOutputTokens: 700 })
  → reply or typed error (400/502/503)
```

The frontend sends only non-PII context; the server re-sanitises it. The model is selected by
`GEMINI_MODEL` (default `gemini-2.5-flash`).

## 3. Reusable Components (preserve)

- **Deterministic engine** `src/lib/kuzavaneEngine.ts`: niche suggestion, beginner tool matching, learning progress, success-story matching, Growth Index, collaborator/opportunity filters. Unit-tested and explainable.
- **Reference data**: 8-level YouTube curriculum plus 6 platform guides, country×platform monetization records with verification dates and official sources, 8 fields, 7-platform data, success stories split into verified public vs illustrative.
- **AI plumbing**: server-side key handling, payload validation/PII whitelist, honest unconfigured errors, legacy contract, UI shell.
- **New backend foundation**: authenticated user identity, onboarding persistence, learning progress/assignments/outcomes in openGauss (`server/modules/*` repositories), which can feed a real user-context engine.
- **Prompt guardrails**: explicit no-income-promise and country-reality instructions.

## 4. Incomplete or Unreliable Components

1. **No grounding.** Viany has no access to WUKUZA's own curriculum, monetization registry or stories; answers are model-recalled, so country-specific claims can be wrong or stale.
2. **No user memory.** It cannot see saved onboarding or learning progress from the database (only what the client passes), and conversations vanish.
3. **No tools.** It cannot look up eligibility, the next lesson, or a user's progress through approved services.
4. **Weak observability.** Upstream errors are swallowed with no logging (`aiService.ts:259-267`); no latency, token, cost or failure metrics.
5. **No timeout/retry.** A hung upstream call hangs the request.
6. **No evaluation.** Quality, country accuracy and consistency are unmeasured.
7. **Prompt-injection surface.** Free-text context (`skills`, `interests`, goal, lesson summary) is interpolated into the system instruction (`aiService.ts:138-164`); there is no delimiter strategy or output moderation.
8. **Provider coupling.** Gemini types and calls are embedded in the service; no interface to swap providers.
9. **No quotas.** One key serves all users with no per-user usage accounting.

## 5. Architectural Weaknesses

- AI, HTTP, provider and prompt concerns all live in two files; there are no module boundaries.
- Context construction is duplicated between client and server, and the server trusts client-supplied context rather than loading it from the authenticated backend.
- The AI has no read path to application data, and conversely no permission model for tool access.
- Nothing measures whether the AI improves learning outcomes.

## 6. What Needs to Be Developed

- Provider-agnostic AI module with typed contracts, timeouts, retries, usage logging and tests.
- A server-built **User Context Engine** from authenticated repositories (profile, onboarding, learning progress, outcomes) with strict cross-user isolation.
- **Viany orchestration** with conversation persistence, continuity, approved read-only tools, permission checks and response guardrails.
- **Skills intelligence** (categorisation, gap analysis, evidence-based progression).
- **Learning personalisation** layered on the deterministic engine.
- **Country-aware opportunity intelligence** with source attribution and verification dates.
- **Explainable recommendations** and an **evaluation framework** with repeatable datasets and metrics.

## 7. What Should Remain Unchanged

- `server/aiService.ts` public exports and the legacy `/api/ai/*` response contract (frontend and tests depend on them) until an approved replacement exists.
- The deterministic engine and all curriculum/monetization data (AI augments, never replaces).
- Honest unconfigured behaviour, PII whitelisting and server-side key handling.
- Existing auth, session, CSRF and database layering (owned by the backend lead).
- No LLM authority over permissions, eligibility, completion or financial decisions.

## 8. Proposed Target AI Architecture

```text
┌────────────────────────────── Frontend (React) ──────────────────────────────┐
│ AiCoachView · context card · conversation UI · (future) saved history        │
│ src/lib/aiClient.ts ── HTTP-only session cookie ──►                           │
└───────────────────────────────────┬──────────────────────────────────────────┘
                                    │ /api/v1/ai/*
┌───────────────────────────────────▼──────────────────────────────────────────┐
│ server/modules/ai/  (new AI module inside the existing modular monolith)     │
│                                                                              │
│  ai.routes.ts ── auth + CSRF + rate limit + zod validation                    │
│       │                                                                      │
│  context/userContext.service.ts   ← authenticated repos only                 │
│       │   profile · onboarding · learning progress · outcomes · platform     │
│       │   (no PII; never another user's rows)                                 │
│       ▼                                                                      │
│  orchestration/viany.service.ts ──► guardrails/promptGuard (delimited data)   │
│       │                         └─► toolRegistry (allowlisted read-only)     │
│       │                               ├ getMonetizationReality              │
│       │                               ├ getNextLesson                        │
│       │                               ├ getProgressSummary                   │
│       │                               └ getNicheSuggestions (engine)         │
│       ▼                                                                      │
│  providers/aiProvider.ts  (interface: generate, generateWithTools, stream?)  │
│       ├─ providers/gemini.provider.ts   (existing integration)               │
│       └─ providers/<future>.provider.ts (Huawei/others; only if verified)    │
│       ▼                                                                      │
│  observability: usage log (latency, tokens, outcome, requestId), retries,     │
│                 timeout, quotas; errors logged, never leaked to the client    │
└───────────────────────────────────┬──────────────────────────────────────────┘
                                    │
              openGauss: application data + (proposed) ai_conversations,
              ai_messages, ai_usage_events  ← requires backend-lead approval
```

Key principle: **AI proposes, deterministic code decides.** Tools are read-only allowlisted
functions; the model never issues SQL and never overrides permissions, eligibility or
completion.

## 9. Huawei Technology Integration Assessment (preliminary)

Verified environment facts:

- `HUAWEICLOUD_SDK_AK`, `HUAWEICLOUD_SDK_SK`, `MODELARTS_ENDPOINT` are unset.
- No Huawei, ModelArts or MindSpore packages are installed in `node_modules`.
- No Huawei credentials, endpoints or SDKs exist in the repository.

Therefore no Huawei AI service can be called or verified in this environment. Assessment:

| Technology | Possible role | Current verdict |
|---|---|---|
| **ModelArts** | Model hosting/inference endpoint | Cannot verify availability or API without credentials and official documentation access. Defer to the approved Huawei step; would plug into the provider interface as a new provider. |
| **MindSpore** | Training a custom WUKUZA model | Not justified yet: no dataset, no model requirement, no hardware. The deterministic engines cover most needs. Recommend proving value before adopting. |
| **Huawei Cloud** | Deployment/infrastructure | Outside the AI layer; belongs to the backend/infrastructure owner. |
| **openGauss** | Persistence for context/conversations | Already the target database through the existing `pg` layer (unverified on real openGauss). AI must consume it only through backend repositories. |

Recommendation: build the provider abstraction now so a verified Huawei provider can be added
later without rewriting application logic. Do **not** claim Huawei AI integration until it is
implemented and tested.

## 10. Recommended Development Sequence

1. AI module foundation: contracts, provider abstraction (Gemini adapter), config, timeout/retry, usage logging, error handling, tests.
2. User Context Engine from authenticated repositories with cross-user isolation tests.
3. Viany orchestration: conversation persistence (after backend-lead approval of the migration), approved tools, guardrails, fallback.
4. Skills intelligence (categorisation, gap analysis, evidence-based levels).
5. Learning personalisation on top of the deterministic engine.
6. Country-aware opportunity intelligence with sources and verification dates.
7. Evaluation framework and datasets, then measured iteration.
8. Huawei integration only if access and a concrete advantage are demonstrated.

## 11. Risk Assessment

| Risk | Severity | Mitigation |
|---|---|---|
| Hallucinated monetization eligibility or opportunities | High | Ground answers in the country registry, cite sources, label unverified |
| Cross-user context leakage through tools | Critical if implemented wrong | Tools close over `req.auth.userId`; repository-level isolation tests |
| Prompt injection via onboarding free text | Medium | Delimit untrusted data, keep instructions separate, output checks |
| Cost abuse / runaway usage | Medium | Per-user quotas, usage events, rate limits |
| Upstream hang or outage | Medium | Timeouts, retries with backoff, typed fallback |
| Huawei integration unverifiable | High for competition claims | Provider abstraction + honest documentation |
| Breaking the existing AI contract | Medium | Keep legacy routes until an approved migration |
| Provider lock-in | Medium | Interface-first design |

## 12. Git

- Branch `feature/wukuza-ai-intelligence` created from `feature/wukuza-learning-persistence`
  (`f28d236`) after confirming a clean working tree (only the unrelated untracked prior audit
  report).
- No existing local or remote branch was overwritten.
- This document is the only change in Step 1.

---

**Awaiting approval before Step 2 (AI architecture foundation).**
