# User Management

## 1. Data model

Account, credentials, and profile are separated:

| Table | Owns |
|---|---|
| `users` | id, email (unique), password hash, product persona (`role_type`), account status, email verification time, last login, failed attempts, lock expiry |
| `profiles` | display name, headline, bio, experience level, location, avatar URL, looking-for, portfolio highlight, country code, preferred language |
| `auth_user_roles` / `auth_*` | Authorisation (see `docs/authorization-model.md`) |
| `user_onboarding_profiles` | Skills, country, platforms, goals, equipment (see `docs/onboarding-persistence.md`) |

The migration extends the existing tables with `ALTER TABLE`; it does not duplicate them.

## 2. Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/users/me` | Current account (safe fields) and profile |
| PATCH | `/api/v1/users/me` | Account preference: `preferredLanguage` |
| GET | `/api/v1/users/me/profile` | Current profile |
| PATCH | `/api/v1/users/me/profile` | Update own profile fields |
| GET | `/api/v1/users/:userId` | Public-safe summary; self, or requires `users:read` |

All require an authenticated session (HTTP-only cookie).

## 3. Editable fields

`PATCH /users/me/profile` accepts only:
`displayName`, `headline`, `bio`, `location`, `avatarUrl` (valid URL), `lookingFor`,
`portfolioHighlight`, `experienceLevel`, `countryCode` (must exist in `countries`),
`preferredLanguage`.

The schema is strict: unknown fields are rejected. A normal user **cannot** change `roles`,
`permissions`, `accountStatus`, `emailVerified`, or their email address.

`GET /users/:userId` returns only `id`, `displayName`, `headline`, `countryCode`,
`experienceLevel`, `joinedAt` — never email, password data, or private preferences.

## 4. Validation and errors

- Malformed fields → `422 VALIDATION_ERROR` with per-field details.
- Unknown country code → `422`.
- Accessing another user without `users:read` → `403 FORBIDDEN`.
- No session → `401 UNAUTHENTICATED`.
- Unknown target user (when authorised) → `404 NOT_FOUND`.

## 5. Ownership rules

- Identity always comes from the verified session (`req.auth.userId`), never from a request
  parameter.
- Own-data queries filter by that id in SQL.
- Cross-user profile modification is impossible: only `/users/me*` writes exist.

## 6. Limitations

- Email address changes and account deletion are not implemented yet.
- Avatar upload is not implemented (URL reference only).
- Clearing a field back to empty is not supported (COALESCE-based updates keep old values).
- Role management is database-only (no admin endpoint yet).
