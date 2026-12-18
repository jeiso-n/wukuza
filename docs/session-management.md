# Session Management

## 1. Model

Sessions are **server-managed and opaque**. A 256-bit random token is sent to the browser in an
HTTP-only cookie; only its SHA-256 hash is stored in `auth_sessions.token_hash` (unique). A stolen
database row cannot be replayed as a cookie.

## 2. Cookies

| Cookie | HttpOnly | SameSite | Secure | Purpose |
|---|---|---|---|---|
| `wukuza_session` | Yes | Lax | Production only | Session token |
| `wukuza_csrf` | No (readable by JS) | Lax | Production only | Double-submit CSRF token |

- `Path=/`, `Max-Age` = `SESSION_TTL_HOURS` (default 7 days).
- No user information is stored in the cookie.
- Cookies are cleared on logout (and on the next response after expiry).

## 3. Lifecycle

1. **Creation:** on successful login, a new session row is created with `expires_at` and the
   CSRF token hash. Any session token presented during login is revoked first (session fixation
   protection), and the CSRF token is rotated.
2. **Validation:** `authenticate` hashes the cookie token and loads the session only if
   `revoked_at IS NULL AND expires_at > now()`, then loads roles and permissions from the database.
3. **Activity:** `last_seen_at` is updated at most every 5 minutes (avoids a write per request).
4. **Expiry:** absolute expiry from creation (`SESSION_TTL_HOURS`). Expired sessions are rejected
   on read; `auth_sessions` rows can be purged periodically (no scheduled job yet).
5. **Revocation:** logout revokes the current session; password change revokes all others;
   password reset revokes every session for the user.

Concurrent sessions are allowed (multiple devices). Each session is independently revocable.

## 4. CSRF protection

State-changing requests to `/api/v1/auth`, `/api/v1/users`, and `/api/v1/onboarding` require:

- `X-CSRF-Token` header **equal** to the `wukuza_csrf` cookie (double submit), and
- for authenticated requests, `sha256(header token)` equal to the session's stored
  `csrf_token_hash`.

Because the cookie is `SameSite=Lax` and cross-origin JavaScript cannot read it, a cross-site
attacker cannot form a valid header. The frontend reads the cookie and echoes it
(`src/lib/authClient.ts`).

## 5. Database

```sql
auth_sessions (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
  token_hash CHAR(64) UNIQUE NOT NULL,
  csrf_token_hash CHAR(64) NOT NULL,
  created_at, last_seen_at, expires_at, revoked_at,
  ip_address VARCHAR(45), user_agent VARCHAR(255)
)
```

Indexes: `(user_id, expires_at)`, `(expires_at)`.

## 6. Limitations

- One session per cookie; no "remember me" distinction.
- No device management UI.
- Expired rows are not garbage-collected automatically yet.
- Rate limiting is per-process (see `docs/security-considerations.md`).
