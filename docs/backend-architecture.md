# WUKUZA Backend Architecture

**Status:** implemented in Sprint 1 (branch `feature/wukuza-backend`)
**Style:** modular monolith (single Express process, no microservices)

This document describes the backend as it actually exists in the repository.

---

## 1. Structure

```text
server/
├── index.ts                  # Bootstrap: config → logger → db → app → listen → graceful shutdown
├── app.ts                    # createApp(deps): middleware pipeline, routers, optional static frontend
├── aiService.ts              # Existing Gemini integration (unchanged contract)
├── config/env.ts             # loadConfig(): zod-validated, typed AppConfig
├── logging/logger.ts         # Structured JSON logger with redaction
├── errors/AppError.ts        # Operational error type
├── db/pool.ts                # pg Pool lifecycle: query, transaction, health, close
├── db/errors.ts              # PG error normalisation → DatabaseError (503, safe message)
├── migrations/runner.ts      # Versioned migration runner + CLI
└── http/
    ├── middleware/           # requestId, securityHeaders, requestLogger, rateLimit,
    │                         # validate, notFound (+asyncHandler), errorHandler
    └── routes/               # health.routes, ai.routes (legacy + v1), index (v1 router)
```

Frontend code (`src/`) is untouched by the backend foundation.

## 2. Startup lifecycle (`server/index.ts`)

1. `loadConfig()` validates the environment; invalid values throw `ConfigError` and exit with code 1.
2. Logger is created (`LOG_LEVEL`).
3. If `DATABASE_URL` is set, a pooled database is created and `checkHealth()` is attempted. Failure is logged as a warning and exposed via readiness; it does not crash the process in Sprint 1.
4. `createApp()` builds the Express app (static frontend served only when `dist/` exists).
5. The server listens; `EADDRINUSE`/`EACCES` produce a clear one-line message and exit code 1 (no raw stack trace).
6. `SIGINT`/`SIGTERM` stop accepting connections, close idle connections, close the database pool, with a 10 s forced-shutdown guard.

## 3. Middleware order (`server/app.ts`)

```text
requestId → securityHeaders → requestLogger → rateLimit (/api)
          → express.json 64kb (per API mount) → routes → notFound → errorHandler
```

- **requestId**: UUID per request, returned as `X-Request-Id` and included in error envelopes.
- **securityHeaders**: CSP (strict in production, relaxed for Vite HMR in development), `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, HSTS in production only.
- **requestLogger**: one structured line per finished request (method, path, status, durationMs, requestId). No bodies are logged.
- **rateLimit**: fixed-window, in-memory, keyed by client IP. Single-instance only (see limitations).
- **errorHandler**: maps `AppError`, JSON parse errors (400), oversized bodies (413) and unknown errors (500). Stack traces are logged server-side, never returned.

## 4. Error contract

New (`/api/v1`):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "requestId": "…",
    "details": [{ "path": "mode", "message": "Invalid option" }]
  }
}
```

Legacy (`/api/ai/*`) is unchanged: `{ "error": "AI_NOT_CONFIGURED", "message": "…" }` so the
existing frontend keeps working.

## 5. Database layer

- Driver: `pg` (node-postgres) over openGauss's PostgreSQL wire protocol (`DBCOMPATIBILITY='PG'`). No ORM.
- `createDatabase({ url, ssl, poolMax, logger })` returns `Database` with `query`, `withTransaction`, `checkHealth`, `close`.
- All queries are parameterised (`$1`, `$2`, …). Values are never interpolated into SQL.
- Failures are wrapped in `DatabaseError` (HTTP 503, safe message); details stay in server logs.
- Repositories will be introduced with the first DB-backed domain module (Sprint 2). They will be
  the only code allowed to call `db.query`.

## 6. Health endpoints

| Endpoint | Meaning |
|---|---|
| `GET /api/v1/health` | Process liveness: status, version, environment, uptime, requestId |
| `GET /api/v1/ready` | Dependency readiness: 200 with `database: not_configured` (degraded) or `up`; 503 when configured but down |

## 7. Testing

`node:test` via `tsx` (project convention). Unit/HTTP tests run everywhere; database and
migration integration tests run only when `TEST_DATABASE_URL` is set and use a throwaway schema.

```bash
npm test                                                   # unit + HTTP (+ DB if env set)
TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:5432/postgres npm test
npm run lint                                               # root + strict server typecheck
```

## 8. Known limitations (Sprint 1)

- No authentication/authorisation yet (Sprint 2).
- In-memory rate limiting is per-process only.
- openGauss is not available in this environment; the DB layer is verified against PostgreSQL 18.7
  (wire-compatible in PG mode) and must be re-validated on a real openGauss instance.
- No containerisation, CI/CD, or external monitoring yet.
