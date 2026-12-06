# CARBON — System Architecture

## 1. Frontend Architecture (Current Prototype)

- **Framework:** React 19 + TypeScript + Vite + Tailwind CSS v4.
- **State Management:** Centralized `CarbonContext` (`src/context/CarbonContext.tsx`) persisted to browser `localStorage` (`carbon_prototype_state_v2`) with instant onboarding replay and one-click demo reset.
- **Pure Domain Engine:** `src/lib/carbonEngine.ts` encapsulates deterministic, unit-tested business logic:
  - `recommendBeginnerTools()` — filters free/freemium/paid tools based on user equipment (`computer` vs phone-only) and face/faceless preference.
  - `generateNicheSuggestions()` — derives realistic content directions from user skills, passions, and teaching inputs.
  - `computeLearningPathProgress()` — computes multi-platform lesson + practical assignment progress completely independent of follower counts.
  - `getRecommendedSuccessStories()` — ranks verified local and active-platform examples ahead of regional/international and illustrative patterns.
  - `calculateGrowthIndex()` & `normalizeWeights()` — transparent provisional `35/25/20/20` calculation with honest `"Not enough data yet"` handling.
  - `filterCollaborators()`, `filterOpportunities()`, `computeCollaborationProgress()` — supporting expert/collaboration workflows.
- **Verified Reference Data Modules:**
  - `src/data/monetizationData.ts` — Country × Platform direct/indirect eligibility with verification dates and official source URLs.
  - `src/data/curriculumData.ts` — Complete 8-level YouTube curriculum, 7-platform orientation guides, and beginner tool catalog.
  - `src/data/successStoriesData.ts` — Strictly labeled `Verified Public Example` vs. `Illustrative Sample` entries.

## 2. Target Backend & Database Architecture (Milestone 2+)

```text
[ React + TypeScript Client ]
            │ HTTPS / JSON
            ▼
[ Node.js + Express API Layer ]
  ├── Auth & Onboarding Service
  ├── Curriculum & Assignment Service
  ├── Country Monetization Registry (Verified Policy Sources)
  ├── Analytics & Manual Business Outcome Service
  ├── Optional Expert Hiring & Collaboration Service
  └── Official OAuth Read-Only Connector (Milestone 3 — Zero Scraping)
            │ PG-Compatible Wire Protocol
            ▼
[ Huawei openGauss Database (DBCOMPATIBILITY = 'PG') ]
  ├── 001_initial_schema.sql (14 core tables)
  └── 002_education_monetization_expansion.sql (13 education & monetization tables)
```

## 3. Security & Honesty Boundaries

- **Zero Password Collection / Zero Scraping:** External social accounts are planned strictly via official OAuth 2.0 read-only scopes with explicit user consent and disconnect controls.
- **Honest Prototype Disclosures:** Sample analytics are visibly labeled `Demo data`, unverified countries return `Needs verification`, and no live Huawei openGauss connection is claimed until deployed and tested in Milestone 2.
