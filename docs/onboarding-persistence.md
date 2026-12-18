# Onboarding Persistence

The existing 7-step React onboarding (`src/components/OnboardingFlow.tsx`,
`OnboardingProfile` in `src/types/kuzavane.ts`) is now persisted per authenticated user in
`user_onboarding_profiles` without changing the onboarding experience.

## 1. Endpoints

| Method | Path | Behaviour |
|---|---|---|
| POST | `/api/v1/onboarding` | Create/replace; `countryCode` required |
| GET | `/api/v1/onboarding/me` | Current record or `null` |
| PATCH | `/api/v1/onboarding/me` | Partial update; upserts when `countryCode` is supplied |

All require authentication and CSRF protection for writes.

## 2. Field mapping

| Frontend `OnboardingProfile` | Database column |
|---|---|
| `countryCode` | `country_code` (FK `countries`) |
| `primaryPlatform` | `primary_platform_id` (FK `social_platforms`) |
| `completed` | `onboarding_completed` |
| `hasUsedPlatform` / `hasExistingAccount` / `hasExistingAudience` | same-named columns |
| `platformInterestNote` | `platform_interest_note` |
| `selectedField` / `selectedSubfield` | `selected_field` / `selected_subfield` |
| `skills` / `passions` / `askedForHelpWith` / `canTeach` | `skills_summary` / `passions_summary` / `asked_for_help_with` / `can_teach_summary` |
| `mainObjective` | `main_objective` |
| `linkedinGoals` | `linkedin_goals_json` |
| `participationPathway` | `participation_pathway` |
| `contentPreference` | `content_preference` |
| `equipment` | `equipment_json` |
| `addedPlatforms` | `added_platforms_json` |
| `selectedNiche` | `selected_niche_title` / `_angle` / `_audience` |
| `displayName` | `profiles.display_name` (synced separately) |

Migration `003` relaxed `primary_platform_id` and `main_objective` to allow partial records,
and added `selected_field`, `selected_subfield`, `participation_pathway`,
`added_platforms_json`.

## 3. Partial onboarding semantics

`OnboardingService.buildRecord` merges the incoming patch with the stored record:

- omitted fields keep their previous value (or default),
- `equipment` merges key-by-key,
- `selectedNiche` can be explicitly set to `null`,
- a first save always requires `countryCode`,
- `completed` is stored explicitly and can be toggled later.

## 4. Reference data

Migration `003` seeds the 20 countries and 7 social platforms used by the frontend, so foreign
keys are valid. Unsupported values return `422`.

## 5. Frontend integration

- `KuzavaneContext` keeps the existing local cache, now **per user**
  (`wukuza_state_v1:<userId>`), with migration from the old global key.
- Changes to onboarding are persisted to the API with a 600 ms debounce.
- On a new device, `GET /onboarding/me` hydrates local state (remote data does not overwrite a
  more advanced local completed state).
- Saving is best-effort: if the API is unavailable, the local experience continues.

## 6. Limitations

- Conflict resolution is last-write-wins; there is no offline queue or vector clock.
- The profile `displayName` is synced on onboarding persist, but other profile fields are not.
- Onboarding data is not yet consumed server-side by Viany or the roadmap engine.
