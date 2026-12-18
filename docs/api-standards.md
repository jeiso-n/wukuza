# API Standards

## 1. Versioning

- Current versioned API: `/api/v1`.
- Breaking changes require `/api/v2`; `/api/v1` keeps working until a documented deprecation.
- **Legacy contract:** `/api/ai/status` and `/api/ai/chat` are preserved unchanged because
  `src/lib/aiClient.ts` depends on them. Their failure shape is `{ "error": "CODE", "message": "…" }`.
- `/api/v1/ai/*` mirrors the same functionality with schema validation and the standard envelope.

## 2. Request conventions

- `Content-Type: application/json` for JSON bodies.
- Body size limit: 64 kB.
- Every request receives a `X-Request-Id` response header (UUID).

## 3. Response envelope

Success responses are endpoint-specific JSON objects.

Errors on `/api/v1`:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "requestId": "3f0c…",
    "details": [{ "path": "message", "message": "String must contain at least 2 character(s)" }]
  }
}
```

| Code | HTTP | Meaning |
|---|---:|---|
| `VALIDATION_ERROR` | 422 | Body/query failed schema validation |
| `BAD_REQUEST` | 400 | Malformed request |
| `INVALID_JSON` | 400 | Body is not valid JSON |
| `NOT_FOUND` | 404 | Unknown route |
| `PAYLOAD_TOO_LARGE` | 413 | Body exceeds 64 kB |
| `RATE_LIMITED` | 429 | Too many requests (`Retry-After` header) |
| `AI_NOT_CONFIGURED` | 503 | `GEMINI_API_KEY` missing |
| `UPSTREAM_ERROR` | 502 | AI provider failure |
| `DATABASE_UNAVAILABLE` | 503 | Database error (details are logged only) |
| `INTERNAL_ERROR` | 500 | Unexpected error; generic message only |

## 4. Endpoints (Sprint 1)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Liveness + metadata |
| GET | `/api/v1/ready` | Dependency readiness (database) |
| GET | `/api/v1/ai/status` | AI configuration status |
| POST | `/api/v1/ai/chat` | AI coach request (validated) |
| GET | `/api/ai/status` | Legacy AI status (unchanged) |
| POST | `/api/ai/chat` | Legacy AI chat (unchanged) |

`POST /api/v1/ai/chat` body:

```json
{
  "mode": "coach | niche_guidance | lesson_help",
  "message": "2–1200 characters",
  "history": [{ "role": "user | assistant", "content": "≤600 characters" }],
  "context": {
    "countryName": "Uganda",
    "platform": "YouTube",
    "fieldLabel": "Technology & Software",
    "objective": "Find clients for my skills or services"
  }
}
```

Only whitelisted non-PII context keys are accepted; unknown keys are rejected with 422. The server
also re-sanitises the payload before sending it to the AI provider.

## 5. Security headers

Every response includes CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`,
`Cross-Origin-Resource-Policy`, and (production only) HSTS. No CORS headers are emitted:
the API is intended for same-origin use.

## 6. Rate limiting

`/api/*` is limited to `RATE_LIMIT_MAX` requests per `RATE_LIMIT_WINDOW_MS` per client IP
(default 60/minute). Exceeding it returns 429 with `Retry-After`. The limiter is in-memory and
per-process.

## 7. Adding an endpoint

1. Define the zod schema next to the route (or in a module `*.schemas.ts`).
2. Put business logic in a service, not the route handler.
3. Use `asyncHandler` for async handlers and `validate({ body, query })` for input.
4. Throw `AppError` (or helpers in `server/errors/AppError.ts`) for expected failures.
5. Add HTTP tests in `server/__tests__/`.
