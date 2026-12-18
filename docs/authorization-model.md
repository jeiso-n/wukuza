# Authorization Model

Authentication answers *who* the user is; authorisation answers *what they may do*. WUKUZA
enforces authorisation exclusively on the server. The frontend never decides access.

## 1. Database model

`database/opengauss/003_identity_auth_persistence.sql` adds a standard RBAC model:

```text
users ──< auth_user_roles >── auth_roles ──< auth_role_permissions >── auth_permissions
```

| Table | Purpose |
|---|---|
| `auth_roles` | Role catalogue |
| `auth_permissions` | Permission catalogue |
| `auth_role_permissions` | Permissions granted to each role |
| `auth_user_roles` | Roles assigned to users |

`users.role_type` remains the *product persona* (`product_owner`, `content_creator`,
`dual_role`) and is **not** used for authorisation.

## 2. Roles

| Role | Intended holder |
|---|---|
| `user` | Standard learner (default at registration) |
| `mentor` | Experienced user who can read other user summaries |
| `content_manager` | Manages curriculum/content records |
| `country_verifier` | Maintains country monetization verification |
| `admin` | Full administration (`admin:all`) |

## 3. Permissions

| Permission | user | mentor | content_manager | country_verifier | admin |
|---|:-:|:-:|:-:|:-:|:-:|
| `profile:read` | ✓ | ✓ | | | ✓ |
| `profile:update` | ✓ | | | | ✓ |
| `onboarding:read` | ✓ | | | | ✓ |
| `onboarding:update` | ✓ | | | | ✓ |
| `users:read` | | ✓ | | | ✓ |
| `users:manage` | | | | | ✓ |
| `content:manage` | | | ✓ | | ✓ |
| `country:verify` | | | | ✓ | ✓ |
| `admin:all` | | | | | ✓ |

`hasPermission()` treats `admin:all` as a grant of every permission.

## 4. Enforcement points

- `authenticate` (`server/modules/auth/auth.middleware.ts`) loads the session, roles and
  permissions from the database on every request. Permissions are never read from the client.
- `requirePermission(permission)` guards permission-specific routes.
- **Ownership checks** run in route/service code: `/users/me*` and `/onboarding/me*` always use
  `req.auth.userId`; `GET /users/:userId` permits self or a holder of `users:read`.
- Registration never accepts roles; profile update schemas are `.strict()` and contain no
  privileged fields, so `roles`, `accountStatus`, `emailVerified`, etc. are rejected with 422.
- Roles are only assigned by direct database administration today (no role-management endpoint).

## 5. IDOR protections

- No endpoint accepts a user id to identify the caller.
- Cross-user reads are limited to a public-safe summary and are permission-checked.
- All repository queries for private data filter by the authenticated `user_id`.
- Tests in `server/__tests__/auth.integration.test.ts` and
  `users-onboarding.integration.test.ts` cover cross-user access, role grants, and privilege
  escalation attempts.

## 6. Extending

To add a module: define permissions in `rbac.ts`, seed them in a new forward migration, grant them
to roles, then guard routes with `requirePermission`. Resource-level rules belong in the service
layer, not the route definitions.
