# WUKUZA — Sprint 1 System Discovery

**Date:** 2026-12-17
**Branch at investigation start:** `main`
**Starting commit:** `4be2abf` (refactor(ui): declutter Home dashboard and move mobile Viany to subtle floating button)
**Remote:** `origin` → `git@github.com:jeiso-n/kuzavane.git` (private)
**Auditor:** implementation engineer, WUKUZA backend foundation sprint

This report is based on direct source inspection, not on documentation alone. Every claim is
labelled as **Verified**, **Partial**, **Disconnected** (code exists but is not wired to the product),
**Missing**, or **Unverified**.

---

## 1. Working Tree & Git State (Part 1.5)

**Verified** via `git status`, `git branch -a`, `git remote -v`, `git log --oneline -15`, `git stash list`:

- Branch: `main`, up to date with `origin/main`. No other local or remote branches exist.
- Pre-existing uncommitted change: `M package-lock.json`. Its diff is **only** the package rename
  `carbon-prototype@0.1.0` → `wukuza-app@1.0.0` (4 lines changed). This change predates this sprint
  and must be preserved.
- Untracked file present before the sprint: `WUKUZA_COMPREHENSIVE_AUDIT_REPORT.md` (produced by the
  preceding independent audit). It is not part of Sprint 1 and must not be deleted.
- No stashes. No unmerged or in-progress git operations.
- Last 4 commits are WUKUZA rebrand/UI work; history is linear and clean.

**Risk assessment:** creating a feature branch from HEAD is safe. Nothing is discarded, reset,
stashed, or cleaned. The uncommitted `package-lock.json` rename will travel with the working tree
into the new branch.

---

## 2. Technology Stack (Part 1.2) — Verified

| Area | Actual |
|---|---|
| Runtime | Node.js **v26.15.0**, npm **11.17.0** |
| Language | TypeScript **7.0.2** (`npx tsc -v`) |
| Frontend | React **19.0.1**, Vite **8.3.0 declared / 8.4.1 installed**, Tailwind CSS **4.3.3**, Lucide icons, `motion` 12 |
| Backend | Express **4.21.2**, `dotenv` 17.2.3, `tsx` 4.21 as runner |
| AI | `@google/genai` **2.4.0** → Google Gemini (`gemini-2.5-flash` default) |
| Database driver / ORM | **None installed** (no `pg`, no `zod`, no `helmet`, no `pino`, no auth libraries in `node_modules`) |
| Database target | Huawei openGauss, **version unverified** — no instance reachable in this environment (no `gsql`, no `OPENGAUSS_*` env vars) |
| Testing | `node:test` + `node:assert/strict` via `tsx --test` (no Jest/Vitest, no supertest) |
| Deployment | None configured (no Dockerfile, CI/CD, proxy, or hosting manifests) |
| Local PG-compatible server | PostgreSQL **18.7** listens on `127.0.0.1:5432`; `postgres` role connects without a password. Used only for PG-compatibility integration tests, **not** as proof of openGauss behaviour. |

`package.json` declares `vite ^8.3.0`; the lockfile/installed tree is 8.4.1. Minor drift, not a blocker.

---

## 3. Existing Application Architecture (Part 1.1 / 1.3)

### 3.1 Frontend (Verified)

- Entry: `index.html` → `src/main.tsx` → `src/App.tsx`.
- `src/App.tsx` (392 lines): single shell with 7 sections (`home`, `learn`, `discover`,
  `connections`, `progress`, `ai_coach`, `profile`), sidebar + mobile bottom nav + floating Viany
  button (`src/App.tsx:176-380`).
- State: `src/context/KuzavaneContext.tsx` (490 lines). Whole app state is persisted to
  `localStorage['wukuza_state_v1']` (`KuzavaneContext.tsx:21,153-159`), with one-time migration
  from `kuzavane_state_v1` and `carbon_prototype_state_v2` (`:126-147`).
- Domain engine: `src/lib/kuzavaneEngine.ts` (723 lines) — deterministic, pure, unit-tested.
- Static reference data: `src/data/` (curriculum 919 lines, monetization 812, seedData 826,
  success stories 534, interactive activities 439, fields 145).
- 25 view components under `src/components/`.

### 3.2 Backend (Verified)

The **entire backend** is:

1. `server/aiService.ts` (268 lines) — payload validation, PII whitelist, prompt construction,
   Gemini call. Reads `GEMINI_API_KEY` server-side only (`:55-57,230`).
2. `server/index.ts` (53 lines) — `createAiRouter()` with `GET /status` and `POST /chat`
   (`:10-31`); production bootstrap on port 3000 serving `dist/` (`:36-52`).
3. A duplicated dev-only implementation of the same two routes as hand-written Vite middleware in
   `vite.config.ts:16-52`.

There are **no other API routes, no middleware stack beyond `express.json({limit:'64kb'})`
(`server/index.ts:12`), no controllers/services/repositories, no auth, no sessions, no database
connection.**

### 3.3 Frontend ↔ Backend contract (Verified)

`src/lib/aiClient.ts` calls exactly two endpoints:

- `GET /api/ai/status` → `{ configured, provider, model }`
- `POST /api/ai/chat` → `{ ok, reply, model, mode, disclaimer }` on success, or
  `{ error, message }` with 400/502/503 on failure (`aiClient.ts:74-90`,
  `server/aiService.ts:196-267`).

**These two paths and their response shapes must be preserved**; the frontend has no fallback if
they change. The dev middleware and the Express router must stay behaviourally identical.

### 3.4 Error handling (Verified)

- AI service returns typed union `AiServiceResult | AiServiceError`; upstream exceptions are
  swallowed with a generic 502 and **no logging** (`server/aiService.ts:259-267`).
- No central error middleware exists. No request IDs. No structured logs (only one `console.log`
  at startup, `server/index.ts:49`).
- No React error boundary in the frontend (verified by search).

### 3.5 Environment configuration (Verified)

- `.env.example` documents only `GEMINI_API_KEY`, `GEMINI_MODEL`, `PORT`, `APP_URL`.
- `dotenv/config` is imported in `server/index.ts:1` and `server/aiService.ts:1`.
- `APP_URL` is not read anywhere in code. There is no validation of any env value; `PORT` falls
  back with `Number(process.env.PORT) || 3000` (`server/index.ts:38`), which silently accepts
  invalid values like `abc` as 3000.

### 3.6 Production start (Verified)

`npm run start` → `tsx server/index.ts` → Express on `0.0.0.0:3000`, serving `dist/` plus the AI
router. During the preceding audit, starting it while the Vite dev server held port 3000 crashed
with an unhandled `EADDRINUSE` stack trace (`server/index.ts` has no `error` listener on the HTTP
server). **This is the port-conflict weakness Sprint 1 must fix without masking real errors.**

---

## 4. Database Architecture (Part 1.4) — Verified

- `database/opengauss/001_initial_schema.sql` — 240 lines, **15 tables**: `users`, `profiles`,
  `skills`, `profile_skills`, `social_channel_connections`, `social_channel_metrics`,
  `products_and_services`, `opportunities`, `applications`, `collaborations`, `campaigns`,
  `campaign_deliverables`, `leads_and_conversions`, `learning_progress`, `growth_milestones`.
  (Counted per `CREATE TABLE` statements.)
- `database/opengauss/002_education_monetization_expansion.sql` — 213 lines, **13 tables**:
  `countries`, `social_platforms`, `country_platform_monetization`, `user_onboarding_profiles`,
  `user_platforms`, `learning_paths`, `learning_levels`, `learning_lessons`,
  `practical_assignments`, `user_assignment_submissions`, `success_stories`,
  `manual_business_outcome_logs`, `expert_service_listings`.
- **28 tables total confirmed by execution** (15 + 13 `CREATE TABLE` statements; README and
  `docs/architecture.md` state 27 / "14 core tables", which is documentation drift discovered
  during Sprint 1 implementation and corrected in this report).
- Referential integrity: explicit FKs with `ON DELETE CASCADE/RESTRICT/SET NULL`, `CHECK`
  constraints on enums and counters, composite `UNIQUE` keys, and a weight-sum `CHECK (=100)`
  (`001_initial_schema.sql:227-229`). 10 indexes across both files.
- **Disconnected:** no application code references these tables; no driver is installed; no
  migration runner exists. The DDL has never been executed by this project.
- **Inconsistencies found:**
  - `profiles.current_level CHECK BETWEEN 1 AND 5` (`001:39`) vs. the implemented 8-level
    curriculum.
  - Platform enums omit `Pinterest` (`001:62,181,194`) although the product supports 7 platforms.
  - `docs/data-model.md` names tables (`opportunity_applications`, `collaboration_workflow_steps`,
    `growth_index_snapshots`, `campaign_results`) that do not exist under those names in the SQL;
    the concepts are modelled differently.
- **Compatibility note:** the DDL uses standard PostgreSQL-compatible constructs (`JSONB`,
  `TIMESTAMPTZ`, `NUMERIC`, partial-free indexes, `DEFAULT '[]'::jsonb`) that should run on
  openGauss in `DBCOMPATIBILITY='PG'`, but **this has not been verified against a real openGauss
  instance** (none available). It is verified against PostgreSQL 18.7 in this sprint.

---

## 5. AI Architecture (Verified)

- Server-side only. Key never reaches the browser (confirmed by searching `dist/assets/*.js` for
  `GEMINI_API_KEY`/`apiKey` → no matches).
- Three modes: `coach`, `niche_guidance`, `lesson_help` (`server/aiService.ts:46`).
- Payload validation: message ≤1200 chars, history ≤6 items of 600 chars, strict context whitelist
  that drops PII (`:70-134`). Covered by tests.
- System instruction includes country, platform, monetization status, field, skills, interests,
  goal, pathway, format, equipment, stage/lesson context (`:136-190`).
- Honest unconfigured behaviour: HTTP 503 `AI_NOT_CONFIGURED`, never a fake reply (`:205-214`).
- **Gaps:** no auth, no rate limiting, no logging, no timeout/abort, no retries, no grounding/RAG,
  no evaluation suite, no conversation persistence (history is in-memory and lost on navigation
  because `AiCoachView` is remounted with a new key, `src/App.tsx:291-301`).

---

## 6. Authentication & User Management (Verified)

**Missing entirely.** No accounts, no login, no sessions, no JWT, no RBAC, no password handling.
The `users`/`profiles` tables exist only as DDL. The product runs as one anonymous browser profile.
This is consistent with the documented Milestone plan (`docs/architecture.md:54-57`) but means
multi-user features (Connections) are simulated.

---

## 7. Testing Infrastructure (Verified)

- `npm test` = `tsx --test src/lib/__tests__/kuzavaneEngine.test.ts server/__tests__/aiService.test.ts`
- **16 tests, 2 suites, 16 pass, 0 fail** (reproduced in this sprint: 1374 ms).
- Engine suite (14 tests) covers monetization fallback, tools, niches, learning progress, story
  matching, Growth Index, filters, Entertainment, activities, legacy migration, fresh onboarding.
- AI service suite (2 tests) covers PII stripping/prompt content and honest 503.
- **Missing:** API/HTTP tests, middleware tests, database tests, migration tests, configuration
  tests, auth tests, E2E, accessibility, performance, security tests.

---

## 8. Deployment Architecture (Verified)

- No CI/CD, Dockerfile, compose file, reverse-proxy config, or cloud manifests anywhere in the repo.
- Build artefacts: `dist/` (gitignored, present locally).
- Production serving: Express static + SPA fallback (`server/index.ts:41-45`).
- Dev serving: Vite on port 3000 with the AI middleware; `allowedHosts` permits
  `*.trycloudflare.com` tunnels (`vite.config.ts:86`), indicating demos are exposed via a
  Cloudflare quick tunnel.
- No monitoring, error tracking, backups, or health checks.

---

## 9. Existing Technical Debt

1. No backend data layer; all persistence is single-browser `localStorage`.
2. Unauthenticated AI endpoint; unlimited cost exposure once a key is configured.
3. No rate limiting, request IDs, structured logging, or central error handling.
4. `EADDRINUSE` crashes the production server (no HTTP server error listener).
5. `tsconfig.json` does **not** enable `strict`, although the README calls the lint a "TypeScript
   strict check".
6. Single 644 kB JS chunk; unoptimised 588–708 kB avatar JPEGs and a 1 MB story image; root-relative
   `/src/assets` URLs require a custom copy plugin (`vite.config.ts:55-72`).
7. Documentation drift: README advertises a "Skip to Demo" onboarding shortcut that no longer
   exists in code (removed in commit `9cbde29`); `docs/architecture.md` still describes KUZAVANE
   with a light/dark theme; the presentation deck is still CARBON-branded and proposes
   MindSpore/ModelArts while the implementation uses Gemini.
8. Duplicated AI route logic between `server/index.ts` and `vite.config.ts`.
9. No error boundary in the frontend.

---

## 10. Integration Risks for Sprint 1

- **Preserve the `/api/ai/*` contract and exact error body shape** (`{error, message}`) or the
  frontend breaks (`src/lib/aiClient.ts:74-90`).
- **Preserve `localStorage` keys and migration** (`wukuza_state_v1`, legacy keys) or users lose
  progress.
- The engine tests import `hydrateStateFromStorage` from `src/context/KuzavaneContext.tsx`; that
  module must remain importable in Node (it currently is, since it only uses React APIs at
  runtime behind browser guards).
- `vite.config.ts` imports `./server/aiService`; moving or renaming that file requires updating the
  Vite config at the same time.
- Enabling TypeScript `strict` globally could surface many frontend errors; backend strictness must
  be scoped (see architecture plan) to avoid destabilising the working frontend.
- The local PostgreSQL 18.7 server may be used for PG-compatibility tests; it is **not** openGauss
  and must never be claimed as such. Tests must be isolated (throwaway schema) and non-destructive.
- Installing new npm packages modifies `package.json`/`package-lock.json`; the pre-existing
  lockfile rename diff must be preserved (do not revert it).

---

## 11. What Must Be Preserved

- All existing frontend behaviour, views, and design system.
- `/api/ai/status` and `/api/ai/chat` paths and response/error shapes.
- `localStorage` persistence keys and legacy migration.
- `server/aiService.ts` public exports used by tests and `vite.config.ts`.
- The deterministic engine and all six data modules.
- The existing migration history (never rewritten).
- The 16 existing tests, all still passing.
- The pre-existing `package-lock.json` change and the untracked audit report.

---

## 12. What Sprint 1 Must Establish

1. A typed, validated configuration layer (env parsing, explicit errors, safe logging).
2. A modular Express application bootstrap separated from the HTTP listener, with graceful
   startup/shutdown and correct port-conflict handling.
3. An openGauss-compatible database layer: pooled connections, lifecycle management,
   parameterised queries, transactions, health checks, consistent errors, graceful shutdown.
4. A versioned migration runner with a tracking table, checksum detection, advisory locking,
   transactional application, and status/dry-run commands.
5. `/api/v1` API foundation with request IDs, structured logging, security headers, rate limiting,
   central error handling, 404 handling, and health/readiness endpoints.
6. A backend test suite covering config, bootstrap, middleware, API, migrations, and database
   integration (skipped when no database is configured).
7. Documentation of the actual implementation.

---

## 13. Recommended Implementation Sequence

1. Feature branch `feature/wukuza-backend` from `4be2abf`.
2. Configuration + logging primitives (pure, testable).
3. Application factory + bootstrap (`app.ts` / `index.ts`) with lifecycle handling.
4. Database layer (`pg` pool, transactions, health, shutdown).
5. Migration runner + CLI + tests against an isolated schema.
6. API v1 router, shared middleware, AI route migration with legacy compatibility.
7. Test suite expansion and full verification (`npm test`, `npm run lint`, `npm run build`).
8. Documentation set + completion report.

---

## 14. Assumptions Still Requiring Verification

- **openGauss version and driver compatibility** cannot be verified here (no instance, no client).
  The `pg` driver is assumed compatible via openGauss's PostgreSQL wire protocol in
  `DBCOMPATIBILITY='PG'`, per `docs/architecture.md` and openGauss documentation. This must be
  validated on a real openGauss instance before claiming production database support.
- **Gemini live behaviour** cannot be exercised without `GEMINI_API_KEY` (unset here). Only the
  unconfigured path is verified.
- **Remote push access** depends on SSH credentials for `git@github.com:jeiso-n/kuzavane.git`;
  push success will be attempted and reported honestly.
