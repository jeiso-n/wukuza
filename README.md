# WUKUZA — Grow with Direction

**Learn. Connect. Grow. Earn.**

**WUKUZA** *(formerly Kuzavane / CARBON)* is an interactive, country-aware social media education, AI coaching, and growth platform founded by **Jeison Muganzi** with all rights.

WUKUZA helps everyday skilled people—developers, animators, musicians, comedians, farmers, teachers, artisans, students, freelancers, and small business owners—understand how platforms like YouTube, TikTok, Instagram, Facebook, LinkedIn, X, and Pinterest work in their specific country, choose their participation pathway, and turn existing skills into sustainable opportunities.

---

## Core Capabilities

1. **Official WUKUZA Dark-Only Design System (`#20221D` + `#C9ED72`):**
   - Purpose-built dark-only interface anchored on primary `#20221D` dark charcoal-olive, `#C9ED72` accent lime, `#F2F3ED` high-contrast typography (`Manrope` + `DM Sans`), and the official WUKUZA geometric brand mark across Welcome, Onboarding, Sidebar, Header, Favicon, PWA manifest, and Open Graph metadata.
2. **Streamlined 7-Step Country-Aware Onboarding:**
   - Required country selection (no silent preselection; 20 searchable countries with verified policy-referenced records and honest `"Needs verification"` fallback) + optional name.
   - 7 supported platforms, Field & Primary Goal with progressive subfield disclosure, concise country monetization reality, scannable real-world examples (Kasuku, Rico Animations, Omulimi Nomulunzi, Fireship), and **3 Participation Pathways** (*Create yourself*, *Work with a creator*, *Manage & coordinate creators*).
3. **Interactive Learning Roadmap & Personalized Challenges (`Learn`):**
   - Complete **8-stage YouTube curriculum** plus guides and paths for all 7 platforms, connected vertical roadmap, Milestones, XP tracking, and 6 field-personalized interactive activity types.
4. **Viany — Server-Side AI Coach (`@google/genai`):**
   - Three structured modes: **Strategy Coach**, **Skill & Niche Guidance**, and **Contextual Lesson Support**, aware of the learner's country, platform, field, and participation pathway (non-PII context only).
   - Powered strictly by a server-side endpoint (`/api/ai/status`, `/api/ai/chat`) reading `GEMINI_API_KEY` from server environment variables—never exposed in frontend bundles and never fabricating responses when unconfigured.
5. **Unified Discover, Connections & Progress Hubs:**
   - **Discover:** Platforms & Country Eligibility, Guided Niche Discovery Workshop, and Verified Public vs. Illustrative Success Stories.
   - **Connections:** People & Experts, Collaboration Briefs, Active 8-Stage Workspace, and Interactive Ecosystem Network.
   - **My Progress:** Level/XP hero, Skill Development meters, Milestones, Manual Business Outcome Logger, separated Attention vs. Business metrics (`Demo data`), and provisional Growth Index (`35/25/20/20`).

---

## Tech Stack & Data Architecture

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons.
- **Server-Side AI Layer:** Express + Vite dev middleware + `@google/genai` (`server/aiService.ts`, `server/index.ts`).
- **Local State & Migration:** `localStorage` (`wukuza_state_v1`) with automatic non-destructive migration from legacy `kuzavane_state_v1` and `carbon_prototype_state_v2`.
- **Target Relational Database:** **Huawei openGauss** (`DBCOMPATIBILITY = 'PG'`), 28 tables prepared in `database/opengauss/001_initial_schema.sql` (15) and `002_education_monetization_expansion.sql` (13) (connection layer implemented in `server/db/`; no live openGauss instance is bundled).

---

## Local Development & Verification

```bash
npm install
cp .env.example .env   # Optional: set GEMINI_API_KEY to activate live Viany AI Coach
npm test               # Domain engine, AI service, backend & integration tests
npm run lint           # TypeScript check (root + strict server/ config)
npm run build          # Production Vite bundle
npm run dev            # Local dev server + /api/ai/* on http://localhost:3000
npm run start          # Production Express server serving dist/ + /api/ai/* + /api/v1/*
npm run db:migrate     # Apply openGauss SQL migrations (requires DATABASE_URL)
```

## Documentation

- [`current report.md`](./current%20report.md) — Current implementation status, verification results, Git status, and next milestone.
- [`docs/product-brief.md`](./docs/product-brief.md) — Product mission, brand identity, and user journey.
- [`docs/architecture.md`](./docs/architecture.md) — Frontend, server-side Viany AI Coach, OAuth plan, and Huawei openGauss architecture.
- [`docs/data-model.md`](./docs/data-model.md) — Huawei openGauss relational data model (`001` + `002`).
- [`docs/implementation-plan.md`](./docs/implementation-plan.md) — Phased roadmap.
- [`docs/decisions/`](./docs/decisions/) — Historical Architecture Decision Records (ADR-001 through ADR-003).
- [`docs/backend-architecture.md`](./docs/backend-architecture.md) — Implemented backend architecture (Sprint 1).
- [`docs/database-setup.md`](./docs/database-setup.md) — openGauss connection and environment setup.
- [`docs/migrations-guide.md`](./docs/migrations-guide.md) — Migration workflow and safety rules.
- [`docs/api-standards.md`](./docs/api-standards.md) — API versioning, envelopes, error codes, and security headers.
- [`docs/SPRINT_1_SYSTEM_DISCOVERY.md`](./docs/SPRINT_1_SYSTEM_DISCOVERY.md) / [`docs/SPRINT_1_ARCHITECTURE_PLAN.md`](./docs/SPRINT_1_ARCHITECTURE_PLAN.md) / [`docs/SPRINT_1_COMPLETION_REPORT.md`](./docs/SPRINT_1_COMPLETION_REPORT.md) — Sprint 1 discovery, plan, and completion report.
