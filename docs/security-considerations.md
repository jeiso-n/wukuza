# Security Considerations

This document records implemented controls and remaining risks honestly.

## 1. Implemented controls

**Credentials**
- scrypt password hashing (`N=32768, r=8, p=1`), unique 16-byte salts, constant-time comparison.
- Password policy: 10–128 chars, letter + digit.
- Hashes and raw passwords are never returned or logged.
- Account lockout after 5 failed logins for 15 minutes.
- Uniform `401 INVALID_CREDENTIALS` for unknown email and wrong password; dummy scrypt work for
  unknown accounts to reduce timing differences.

**Sessions**
- 256-bit opaque tokens; only SHA-256 hashes at rest.
- HTTP-only, SameSite=Lax cookies; Secure in production.
- Absolute expiry, server-side revocation, rotation on login, revocation on logout, password
  change (other sessions), and password reset (all sessions).

**CSRF**
- Double-submit cookie + session-bound token hash for all state-changing requests on
  auth/user/onboarding routes. Login/register also require the double-submit header.

**Input and data**
- zod schemas with `.strict()` objects; unknown fields rejected.
- Parameterised SQL only (`$1…`), no string interpolation of values.
- 64 kB body limit; AI message/history/token limits retained.
- Database errors return a generic 503; details only in server logs.

**Transport and headers**
- CSP (strict in production), `X-Content-Type-Options`, `X-Frame-Options: DENY`,
  `Referrer-Policy`, `Permissions-Policy`, COOP/CORP, HSTS in production.
- No CORS headers: same-origin by design.

**API abuse**
- Global API rate limit (60/min/IP default) plus stricter auth limits (10/15 min/IP default).
- AI endpoint keeps its own validation and token caps.

**Privacy**
- Viany receives only whitelisted non-PII context; PII is stripped server-side.
- Logs redact authorization, cookies, API keys, passwords, secrets, and tokens.
- Audit events store minimal metadata (no passwords or tokens).

## 2. Remaining risks and limitations

| Risk | Detail | Mitigation / next step |
|---|---|---|
| No real email provider | Password reset/verification email cannot be delivered in production | Implement an `EmailSender` (SMTP/API) before launch |
| In-memory rate limiting | Per-process only; resets on restart | Use a shared store (e.g. openGauss-backed or Redis) when scaling |
| No MFA | Password-only authentication | Add TOTP/WebAuthn later |
| `trust proxy` not configured | Client IP is the socket IP behind a tunnel/proxy; rate limiting keys may collapse | Configure when deploying behind a trusted proxy |
| Email verification optional | Unverified accounts can log in | Gate sensitive actions on `emailVerified` if required |
| Local cache on device | `localStorage` is per-user-keyed but not encrypted; an XSS could read it | Keep CSP strict; move data server-side over time |
| No automated session cleanup | Expired rows remain | Add a scheduled purge job |
| No password-breach check | Policy cannot detect leaked passwords | Integrate a k-anonymity breach API later |
| openGauss unverified | Tested against PostgreSQL 18.7 only | Validate on a real openGauss instance |
| No TLS in dev | Cookies are not `Secure` outside production | Terminate TLS at the proxy in production |

## 3. What is explicitly NOT claimed

- The platform is not claimed to be production-hardened or penetration-tested.
- openGauss compatibility is not claimed beyond PostgreSQL-18.7-equivalent behaviour.
- Email delivery is not claimed without a configured provider.
