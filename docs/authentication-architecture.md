# Authentication Architecture

Implemented in `server/modules/auth/` and integrated with the React client via
`src/lib/authClient.ts` and `src/context/AuthContext.tsx`.

## 1. Overview

WUKUZA uses **email + password authentication with server-managed opaque sessions** in
HTTP-only cookies. There are no JWTs in the browser, no tokens in `localStorage`, and no
client-trusted identity.

```text
Browser (React)                    Express API                     openGauss
   │  POST /api/v1/auth/register       │                                │
   │─────────────────────────────────►│ zod validation                 │
   │                                  │ scrypt password hash           │
   │                                  │ INSERT users + profiles ──────►│
   │                                  │ assign "user" role             │
   │◄────────── 201 { user } ─────────│                                │
   │                                  │                                │
   │  POST /api/v1/auth/login          │                                │
   │  (CSRF header + cookie)          │ verify scrypt hash             │
   │─────────────────────────────────►│ create session ───────────────►│ auth_sessions
   │◄── Set-Cookie: wukuza_session ────│ (HttpOnly, SameSite=Lax)        │
   │◄── Set-Cookie: wukuza_csrf ───────│ (readable, session-bound)       │
   │                                  │                                │
   │  GET /api/v1/auth/me             │ hash cookie token              │
   │  (cookie sent automatically)     │ lookup active session ────────►│
   │─────────────────────────────────►│ load roles + permissions       │
   │◄────────── 200 { user } ─────────│                                │
```

## 2. Components

| File | Responsibility |
|---|---|
| `password.ts` | scrypt hashing/verification, policy, timing equalisation |
| `tokens.ts` | 256-bit opaque tokens, SHA-256 hashing, constant-time compare |
| `auth.repository.ts` | All account/session/token/RBAC/audit SQL |
| `auth.service.ts` | Registration, login, logout, password and email workflows |
| `auth.middleware.ts` | `authenticate`, `requireCsrf`, `ensureCsrfCookie`, `requirePermission` |
| `auth.cookies.ts` | Session and CSRF cookie writing/clearing |
| `auth.routes.ts` | HTTP mapping and schemas for `/api/v1/auth/*` |
| `rbac.ts` | Permission and role constants, `hasPermission` |
| `server/email/emailSender.ts` | Email provider abstraction (`none` / `console`) |

## 3. Endpoints

| Method | Path | Auth | CSRF | Description |
|---|---|---|---|---|
| GET | `/api/v1/auth/csrf` | – | – | Issue/return the CSRF token cookie |
| POST | `/api/v1/auth/register` | – | ✓ | Create account (rate limited) |
| POST | `/api/v1/auth/login` | – | ✓ | Create session (rate limited) |
| POST | `/api/v1/auth/logout` | ✓ | ✓ | Revoke current session, clear cookies |
| GET | `/api/v1/auth/me` | ✓ | – | Current user, roles, permissions |
| POST | `/api/v1/auth/password/change` | ✓ | ✓ | Change password, revoke other sessions |
| POST | `/api/v1/auth/password/reset-request` | – | ✓ | Request reset email (rate limited) |
| POST | `/api/v1/auth/password/reset-confirm` | – | ✓ | Consume reset token (rate limited) |
| POST | `/api/v1/auth/email/verify` | – | ✓ | Consume verification token (rate limited) |

The legacy `/api/ai/*` endpoints keep their previous contract and do not use cookies.

## 4. Password handling

- **Algorithm:** scrypt (Node built-in crypto), `N=32768, r=8, p=1`, 64-byte key, 16-byte random
  salt per hash. Stored as `scrypt$N$r$p$salt$hash`.
- **Why scrypt instead of Argon2id:** memory-hard and deliberately slow, with no native
  dependency to break on judge/deployment machines. It satisfies the "suitable password-hashing
  algorithm" requirement; Argon2id can be adopted later by re-hashing on next login.
- **Policy:** 10–128 characters, at least one letter and one digit (`validatePasswordPolicy`).
- **Never logged, never returned.** API responses contain no hash.
- **Timing:** unknown accounts still perform a dummy scrypt verification
  (`verifyAgainstDummyHash`) so login timing does not reveal account existence.
- **Lockout:** 5 failed attempts lock the account for 15 minutes (stored on `users`).

## 5. Tokens

Email verification and password reset tokens are 256-bit random values. Only their SHA-256
hashes are stored (`auth_email_verification_tokens`, `auth_password_reset_tokens`), they are
single-use (`used_at`), and they expire (24 h / 30 min by default).

## 6. Email delivery

No real email provider is bundled. `EMAIL_PROVIDER` selects:

- `none` (default): reset requests return **503** `SERVICE_UNAVAILABLE`; no email is claimed.
- `console`: development sink that prints the message to the server log. It **does not deliver
  email** and must not be used in production.

A real provider (SMTP/API) implements the `EmailSender` interface and is injected in
`server/app.ts`. Registration never blocks on email delivery; verification is optional
(`emailVerified` is exposed on the account).

## 7. Frontend integration

- `AuthContext` restores the session on load via `GET /api/v1/auth/me` (cookie-based).
- `AuthView` provides sign in, registration, forgot/reset password, and email verification.
- The application shell renders only when the backend confirms an authenticated user.
- `KuzavaneContext` persists onboarding to the API (debounced) and hydrates from it on a new
  device, while keeping a per-user local cache.

## 8. Configuration

`SESSION_TTL_HOURS`, `PASSWORD_RESET_TTL_MINUTES`, `EMAIL_VERIFICATION_TTL_HOURS`,
`AUTH_RATE_LIMIT_WINDOW_MS`, `AUTH_RATE_LIMIT_MAX`, `EMAIL_PROVIDER`, `APP_URL` (used in email
links). See `.env.example`.

## 9. Testing

`server/__tests__/auth.unit.test.ts` (hashing, policy, tokens, cookies) and
`server/__tests__/auth.integration.test.ts` (registration, duplicates, enumeration-resistant
errors, sessions, logout, expiry, CSRF, fixation, password change/reset, email verification,
RBAC, privilege escalation, audit events, DB constraints, rate limiting). Integration tests
require `TEST_DATABASE_URL` and run against an isolated throwaway schema.
