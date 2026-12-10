# KUZAVANE — System Architecture

## 1. Frontend Architecture (Implemented)

- **Framework:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide Icons.
- **Design System:** Figma-derived Kuzavane editorial light/dark theme (`data-theme="light" | "dark"`), `Manrope` + `DM Sans` typography, and official KV brand assets derived from `brand_logo.jpg` (`public/kuzavane-mark-light.png`, `public/kuzavane-mark-dark.png`, `public/kuzavane-favicon.png`, `public/kuzavane-logo.jpg`).
- **State & Safe Legacy Migration:** `KuzavaneContext` (`src/context/KuzavaneContext.tsx`) persists to `localStorage` under `kuzavane_state_v1` and automatically migrates legacy `carbon_prototype_state_v2` records without data loss.
- **Deterministic Domain Engine:** `src/lib/kuzavaneEngine.ts` provides unit-tested logic for tool recommendations, field-aware niche generation (including Entertainment), 8-stage learning progress, local story matching, collaborator/opportunity filtering, and provisional `35/25/20/20` Growth Index scoring.
- **Reference Data Modules:**
  - `src/data/fieldsData.ts` — 8 unified fields including Entertainment and subfields.
  - `src/data/monetizationData.ts` — Country × Platform direct/indirect eligibility with verification dates and official source links.
  - `src/data/curriculumData.ts` — Complete 8-level YouTube curriculum, 7-platform guides, and beginner tools.
  - `src/data/interactiveActivitiesData.ts` — Field- and platform-personalized interactive challenge generator across all 8 stages.
  - `src/data/successStoriesData.ts` — Verified Public Examples vs. Illustrative Samples.

## 2. Server-Side AI Coach Architecture (Implemented, Credentials Configured via Server `.env`)

```text
[ Kuzavane React Client (Browser) ]
        │ HTTPS POST /api/ai/chat (non-PII context only)
        ▼
[ Vite Dev Middleware (dev) / Express Server (server/index.ts, prod) ]
        │ Validates payload, strips PII, enforces no-income-guarantee guardrails
        ▼
[ server/aiService.ts (@google/genai) ]
        │ Reads process.env.GEMINI_API_KEY (server-only; never in frontend bundle)
        ▼
[ Google Gemini API ]  ──(missing key)──▶ Honest HTTP 503 AI_NOT_CONFIGURED
```

- **Three Supported Modes:** `coach`, `niche_guidance`, and `lesson_help`.
- **Security & Honesty Guarantees:** No API keys in client code; zero PII (name/email/phone) sent to the AI provider; never simulates fake AI replies when credentials are absent; all other application modules remain 100% functional without an API key.

## 3. Target Backend & Database Architecture (Milestone 2+)

```text
[ Kuzavane React + TypeScript Client ]
        │ HTTPS / JSON
        ▼
[ Node.js + Express API Layer (Huawei Cloud ECS + APIG + IAM) ]
  ├── Auth, Profile & Onboarding Service
  ├── Interactive Learning Roadmap, XP & Assignment Service
  ├── Country Monetization Registry
  ├── Server-Side AI Coach & Proposed MindSpore / ModelArts Intelligence Layer
  ├── Manual Outcome Analytics & Optional Connections / Collaboration Service
  └── Planned Official OAuth 2.0 Read-Only Connectors (Milestone 3 — Zero Scraping)
        │ PG-Compatible Wire Protocol
        ▼
[ Huawei openGauss Database (DBCOMPATIBILITY = 'PG') ]
  ├── database/opengauss/001_initial_schema.sql (14 core tables)
  └── database/opengauss/002_education_monetization_expansion.sql (13 education & monetization tables)
```

## 4. Security & Honesty Boundaries

- **Zero Password Collection / Zero Scraping:** External social accounts remain unlinked (`Demo data` / `Not connected` / `Connection planned`) until Milestone 3 official OAuth 2.0 integration.
- **Database Honesty:** Huawei openGauss SQL migrations (`001` + `002`) are prepared and versioned, but no live openGauss server is connected in the current prototype.
