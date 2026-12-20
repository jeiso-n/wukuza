# Learning Progress Persistence

Learning artifacts (lessons, checklists, activities, assignment responses, business
outcome logs) are now stored per user in openGauss instead of only in browser
`localStorage`. The React engine remains the source of curriculum content; the backend is the
source of truth for who completed what.

## 1. Data model

Migration `004_learning_progress_persistence.sql` (forward-only):

| Table | Purpose |
|---|---|
| `learning_progress` *(existing)* | Completed lessons (`lesson_slug`, `is_completed`) |
| `user_assignment_submissions` *(existing)* | Assignment responses, unique per `(user_id, assignment_id)` |
| `manual_business_outcome_logs` *(existing)* | User-logged clicks, inquiries, leads, sales |
| `user_platforms` *(existing)* | Active/added platforms (`is_primary`) |
| `learning_activity_completions` *(new)* | Completed interactive activities, PK `(user_id, activity_id)` |
| `learning_checklist_completions` *(new)* | Completed checklist items, PK `(user_id, checklist_id)` |

The FK from `user_assignment_submissions.assignment_id` to `practical_assignments` was dropped
and the column widened to `VARCHAR(80)`: assignment identifiers currently come from the
TypeScript curriculum (`src/data/curriculumData.ts`), which is not mirrored into the database.

## 2. API (`/api/v1/learning`, authentication required)

| Method | Path | Body | Effect |
|---|---|---|---|
| GET | `/progress` | – | Full snapshot + `totalXp` |
| DELETE | `/progress` | – | Removes learning artifacts (outcome logs kept) |
| PUT | `/lessons/:id` | `{ completed }` | Set/unset a lesson |
| PUT | `/checklists/:id` | `{ completed }` | Set/unset a checklist item |
| POST | `/activities/:id` | – | Complete an activity (idempotent) |
| PUT | `/assignments/:id` | `{ response }` | Upsert an assignment response |
| GET | `/outcomes` | – | List business outcome logs |
| POST | `/outcomes` | `{ platform, note, linkClicks?, inquiries?, leads?, sales? }` | Append an outcome |
| PUT | `/platform` | `{ platform }` | Set the single active platform |
| POST | `/import` | Local snapshot | One-time import of existing local progress |

All state-changing routes require the CSRF header/cookie pair. Identifiers are restricted to
`[A-Za-z0-9_-]{1,80}`; counters are non-negative integers.

## 3. XP rules

XP is computed from persisted records:

```text
activities × 30 + lessons × 15 + assignments(≥10 chars) × 25
```

This mirrors the frontend formula, so local and server values agree.

## 4. Client synchronisation (`src/context/KuzavaneContext.tsx`)

- On sign-in the client calls `GET /progress`.
  - If the server is empty and the browser has progress, it calls `POST /import` once
    (idempotent, insert-only).
  - Otherwise server records are merged into local state (union of ids, server assignment
    responses win, server outcome logs replace local ones when present).
- Every subsequent local action (lesson/checklist toggle, activity completion, assignment save,
  outcome log, platform switch) also calls the matching endpoint. Failures are non-blocking:
  the local experience continues and the next sign-in re-syncs.
- The local cache stays per user (`wukuza_state_v1:<userId>`).

## 5. Isolation

Every query filters by the authenticated `user_id` from the verified session; no endpoint
accepts a user id. Integration tests create two users and assert that one cannot observe the
other's lessons, activities, assignments, or outcomes.

## 6. Verification

`server/__tests__/learning.integration.test.ts` (requires `TEST_DATABASE_URL`): authentication
required, lesson toggle/idempotency, activity idempotency, checklist toggling, assignment XP
thresholds, outcome validation, single active platform, idempotent import, cross-user
isolation, reset semantics, invalid input rejection.

The full suite currently reports **100 passing tests** against PostgreSQL 18.7 (openGauss not
available in the environment).

## 7. Limitations

- Merge policy is union + last-write-wins; there is no offline mutation queue.
- Reset clears learning artifacts but keeps business outcome logs (documented behaviour).
- Outcome logs created locally receive a server-generated id; duplicates are reconciled on the
  next hydration.
- XP is client-displayable but server-computed on read; it is not an anti-cheat mechanism.
