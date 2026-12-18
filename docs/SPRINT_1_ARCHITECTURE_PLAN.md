# WUKUZA — Sprint 1 Backend Architecture Plan

**Date:** 2026-12-17
**Branch:** `feature/wukuza-backend`
**Base commit:** `4be2abf`
**Status:** Plan approved for implementation (modular monolith, no microservices)

This document describes the backend foundation to be implemented in Sprint 1. It is written
against the actual repository documented in `docs/SPRINT_1_SYSTEM_DISCOVERY.md`, not against an
imagined system.

---

## 1. Architectural Style

**Modular monolith.** One Express application, one process, one deployable, internally divided
into modules with explicit boundaries. No microservices, no message broker, no separate
deployment units. This matches the product stage, the existing single-process serving model
(`server/index.ts`), and the openGauss single-database target.

```text
server/
├── index.ts                     # Bootstrap only: config → logger → db → app → listen → signals
├── app.ts                       # createApp(deps): middleware pipeline + routers; no listening
├── aiService.ts                 # EXISTING Gemini integration (preserved in place)
├── config/
│   └── env.ts                   # loadConfig(): zod-validated, typed AppConfig
├── logging/
│   └── logger.ts                # Structured JSON logger, redaction, child bindings
├── errors/
│   └── AppError.ts              # Operational error class + helpers
├── db/
│   ├── pool.ts                  # createDatabase(): pg Pool lifecycle, query, transaction, health
│   └── errors.ts                # Database error normalisation (PG error codes)
├── migrations/
│   └── runner.ts                # Versioned runner + CLI (up | status | --dry-run)
├── http/
│   ├── middleware/
│   │   ├── requestId.ts          # crypto.randomUUID, X-Request-Id response header
│   │   ├── requestLogger.ts      # method, path, status, duration, requestId (no secrets)
│   │   ├── securityHeaders.ts    # CSP, X-Content-Type-Options, frame/referrer/permissions
│   │   ├── rateLimit.ts          # Fixed-window in-memory limiter (single-instance foundation)
│   │   ├── validate.ts           # zod body/query validation → 422 VALIDATION_ERROR
│   │   ├── notFound.ts          # JSON 404 with requestId
│   │   └── errorHandler.ts      # Central error boundary → consistent envelope
│   └── routes/
│       ├── index.ts             # v1 router composition
│       ├── health.routes.ts     # GET /api/v1/health, GET /api/v1/ready
│       └── ai.routes.ts         # Legacy /api/ai/* (contract preserved) + /api/v1/ai/*
└── __tests__/                   # node:test suites (unit + HTTP + DB integration)
```

**Keeping `server/aiService.ts` in place** is deliberate: `src/lib/aiClient.ts` depends on the
HTTP contract, `vite.config.ts:6` imports the module directly, and `server/__tests__/aiService.test.ts`
imports its exports. Moving it would create churn with no product value.

**No empty repository layers.** Repository interfaces will be introduced with the first
DB-backed domain module (Sprint 2 auth). Sprint 1 ships the primitives repositories will use
(`db.query`, `db.withTransaction`) rather than placeholder files that do nothing.

---

## 2. Application Startup Lifecycle

```text
1. loadConfig()                 zod-validated env; throws ConfigError on invalid values
2. createLogger(config)         JSON logger (level from LOG_LEVEL; silent-ish in test)
3. createDatabase(config, log)  pg Pool if DATABASE_URL set; null otherwise (explicit degraded)
4. database.checkHealth()      logged, non-fatal in Sprint 1 (readiness endpoint reports truth)
5. createApp({config, logger, db})
6. server = app.listen(port, host)
     └── server.on('error')     EADDRINUSE → clear message + exit(1) (no raw stack, no silent success)
7. SIGINT/SIGTERM → stop accepting → close idle connections → close pool → exit
```

- The app never reports "running" before `listen` resolves.
- A port conflict produces a human-readable error and a non-zero exit code (fixes the observed
  `EADDRINUSE` crash).
- Database unavailability does not kill the process in Sprint 1 (DB is not yet required to serve
  the existing frontend/AI), but it is **never hidden**: a startup warning is logged and
  `/api/v1/ready` returns 503 when the database is configured but down.

---

## 3. Database Connection Lifecycle

- Driver: `pg` (`node-postgres`) over the openGauss PostgreSQL wire protocol
  (`DBCOMPATIBILITY='PG'`). No ORM: the schema is hand-authored SQL; the app needs pooling,
  parameterised queries and transactions, which `pg` provides directly.
- Pool configuration: `max` (default 10), `idleTimeoutMillis` (30 s),
  `connectionTimeoutMillis` (5 s), `application_name='wukuza-api'`, optional `ssl`.
- `DATABASE_URL` is optional in Sprint 1. When absent, `db === null`, the pool is not created, and
  readiness reports `database: "not_configured"`. When present but unreachable, readiness is 503.
- `db.query(text, params)` is parameterised only; no string interpolation of user values.
- `db.withTransaction(fn)` acquires one client, `BEGIN` / `COMMIT` / `ROLLBACK` on throw, always
  releases.
- `db.close()` is called during graceful shutdown.
- Errors are normalised (code, constraint, detail) and never returned raw to clients.

**Verified limitation:** openGauss itself is unavailable in this environment. The layer is
verified against PostgreSQL 18.7 (wire-compatible in PG mode) and must be re-validated against a
real openGauss instance before production claims.

---

## 4. Configuration Management

`server/config/env.ts` validates with zod at the process boundary:

| Variable | Rules | Default |
|---|---|---|
| `NODE_ENV` | `development \| test \| production` | `development` |
| `PORT` | integer 0–65535 | `3000` |
| `HOST` | non-empty string | `0.0.0.0` |
| `DATABASE_URL` | optional URL, scheme `postgres`/`postgresql` | unset |
| `DATABASE_SSL` | `true \| false` | `false` |
| `DATABASE_POOL_MAX` | integer 1–50 | `10` |
| `GEMINI_API_KEY` | optional string | unset |
| `GEMINI_MODEL` | non-empty string | `gemini-2.5-flash` |
| `LOG_LEVEL` | `debug \| info \| warn \| error` | `info` (`error` in test) |
| `RATE_LIMIT_WINDOW_MS` | integer ≥ 1000 | `60000` |
| `RATE_LIMIT_MAX` | integer ≥ 1 | `60` |
| `MIGRATIONS_DIR` | non-empty string | `database/opengauss` |

- Invalid values fail fast with a message naming the variable and the reason (never printing its
  secret value).
- `loadConfig(env)` takes an injectable environment object, so it is unit-testable.
- `.env.example` is updated with names and safe placeholders only.

---

## 5. API Versioning Strategy

- New API surface lives under `/api/v1`.
- **Legacy `/api/ai/*` is preserved unchanged** (paths, success body, `{error, message}` error
  shape) because the current frontend depends on it (`src/lib/aiClient.ts`).
- `/api/v1/ai/*` is the forward-looking equivalent with the standard response envelope and zod
  validation; both delegate to the same `server/aiService.ts`, so there is no duplicated AI logic.
- Breaking changes go to `/api/v2`; `/api/v1` remains supported. Deprecation policy is documented
  in `docs/api-standards.md`.

---

## 6. Middleware Responsibilities (order matters)

```text
requestId → securityHeaders → requestLogger → route-scoped json({limit:'64kb'})
          → rateLimit (API paths) → routes → notFound → errorHandler
```

| Middleware | Responsibility | Failure mode |
|---|---|---|
| requestId | generate UUID, attach to `req`, set `X-Request-Id` | never fails |
| securityHeaders | CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` | never fails |
| requestLogger | one structured line per request (method, path, status, ms, requestId) | never fails |
| rateLimit | fixed-window per IP on `/api/*`, `429` + `Retry-After` | configurable limit |
| validate | zod schema for body/query, 422 with field errors | invalid input |
| notFound | JSON 404 envelope | unknown path |
| errorHandler | single error boundary | logs details, returns safe message |

`express.json` raw body errors (`SyntaxError` → 400, `entity.too.large` → 413) are mapped in the
error handler rather than leaking Express HTML pages.

---

## 7. Error-Handling Strategy

- `AppError` (operational): `statusCode`, `code`, `message`, optional safe `details`.
- Unknown errors → `500 INTERNAL_ERROR` with a generic message; full stack logged server-side
  only.
- Response envelope for v1:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable, safe message.",
    "requestId": "uuid",
    "details": [{ "path": "message", "message": "Too short" }]
  }
}
```

- Legacy `/api/ai/*` keeps its existing `{ "error": "CODE", "message": "..." }` shape.
- Async handlers are wrapped (`asyncHandler`) so rejected promises always reach the handler
  (Express 4 does not catch them).

---

## 8. Logging & Observability

- Structured JSON lines to stdout: `{ time, level, msg, requestId?, method?, path?, status?,
  durationMs?, ...context }`.
- Redaction of keys matching `authorization`, `cookie`, `apiKey`, `api_key`, `password`, `secret`,
  `token` at any depth.
- Errors serialise `name`, `message`, `code`, and `stack` (server-side logs only).
- Request log on response finish, including status and duration.
- Operational events: startup, database connected/unavailable, migrations applied, shutdown.
- No request/response bodies are logged (PII protection).

---

## 9. Validation Strategy

- `zod` schemas as the single source of truth for runtime input shapes.
- `validate({ body, query })` middleware parses and *replaces* input with the typed output.
- v1 AI chat validates `{ mode, message ≤1200, history ≤6, context (strict object) }`; the
  existing `aiService` remains the second line of defence (PII whitelist).
- Environment variables are validated by the same library.
- Database values always bound as parameters, never interpolated.

---

## 10. Repository & Service Responsibilities

- **Services:** business/orchestration logic; no HTTP types; testable in isolation.
  `server/aiService.ts` is the existing example.
- **Repositories (Sprint 2+):** SQL ownership per aggregate, returning domain types; only they
  touch `db.query`.
- **Controllers/routes:** HTTP mapping only (parse → call service → respond). No SQL, no business
  rules in route definitions.
- Sprint 1 implements the primitives (`db.query`, `db.withTransaction`, migration runner) that
  these patterns will use, without speculative empty classes.

---

## 11. Testing Strategy

Framework: `node:test` + `node:assert/strict` via `tsx` (existing convention; no new framework).

| Layer | What | How |
|---|---|---|
| Unit | config parsing, logger redaction, rate limiter, error mapping, migration planning/checksums | pure functions |
| HTTP | health, readiness, 404, error envelope, request ID, security headers, rate-limit 429, v1 AI validation + honest 503 | `createApp()` on an ephemeral port (`listen(0)`) + native `fetch` |
| DB integration | pool query, transaction rollback, migration apply/idempotency/checksum-mismatch | requires `TEST_DATABASE_URL`; skipped otherwise; throwaway schema, dropped after |
| Regression | the 16 existing engine/AI tests | unchanged command |

No destructive test may touch a real user database. Integration tests create and drop an
isolated schema (`wukuza_test_<random>`) and never run against the configured production URL.

---

## 12. Security Baseline

- Secrets only in `.env` (gitignored); `.env.example` holds placeholders.
- Parameterised SQL only.
- Security headers incl. a CSP compatible with the Vite-built SPA (no inline script requirement;
  inline styles are used by React, so `style-src 'unsafe-inline'` is required and documented).
- Rate limiting on `/api/*` (in-memory, single instance — documented limitation).
- Body size limit 64 kB; AI message/history/token caps already enforced.
- Safe error responses (no stack traces, no SQL details).
- No secrets or bodies in logs.
- No CORS headers are emitted (same-origin deployment); a deliberate default, documented.
- `npm audit` executed once network is available; results recorded.
- **Out of scope (documented):** authentication/authorisation, CSRF (no cookie auth yet),
  multi-instance rate limiting, WAF.

---

## 13. Migration Strategy

- Source of truth: the existing SQL files in `database/opengauss/` (never edited once applied).
- Tracking table: `wukuza_schema_migrations(version varchar PK, checksum varchar(64),
  applied_at timestamptz, execution_ms int)`.
- Runner: sort files lexicographically, compute SHA-256 checksums, compare with applied records,
  refuse to run if an applied file changed, apply pending files each inside a transaction while
  holding a `pg_advisory_lock`, then record.
- Commands: `npm run db:migrate` (apply), `npm run db:migrate:status`, `--dry-run`.
- Corrections to existing schema happen only through new forward migrations (e.g. a future
  `003_...sql` for the level-range and Pinterest enum inconsistencies), never by editing 001/002.
- Destructive changes require explicit review; the runner does not drop anything.

---

## 14. Deployment Considerations

- Unchanged deployment model: one Node process serving `dist/` + API. `npm run build` then
  `npm run start`.
- Required env in production: `NODE_ENV=production`, `PORT`, and (once data features land)
  `DATABASE_URL` and `GEMINI_API_KEY`.
- Documentation covers openGauss setup, migration execution, and common failures.
- CI/CD, containers, monitoring and backups remain future work (documented as limitations in the
  completion report).

---

## 15. Scope Boundaries (explicit)

**In Sprint 1:** configuration, logging, app factory/bootstrap, DB layer, migration runner,
API v1 foundation, shared middleware, security baseline, tests, docs.

**Not in Sprint 1:** authentication/authorisation, onboarding APIs, learning/XP APIs, Viany RAG or
conversation persistence, country intelligence administration, connections/matching, frontend
changes, microservices. The foundation is shaped so these can be added as modules without a
rewrite.
