# KUZAVANE — Grow with Direction

**Learn. Connect. Grow. Earn.**

**Kuzavane** *(formerly CARBON)* is an interactive, country-aware social media education, AI coaching, and collaboration platform built for the **Huawei ICT Competition** [collaboration] **Team ArkOn** Founder **Jeison Muganzi** with all rights.

- **KUZA** = Growth, development, and progress.
- **VANE** = Direction, guidance, and navigation.

Kuzavane helps everyday skilled people—developers, musicians, comedians, farmers, teachers, artisans, students, and small business owners—understand how platforms like YouTube, TikTok, Instagram, Facebook, LinkedIn, X, and Pinterest work in their specific country, and turn existing skills into visibility, connections, clients, bookings, and sustainable income.

---

## Core Capabilities

1. **Figma Editorial Light/Dark UI & Official KV Brand System:**
   - Warm alabaster light theme (`#f5f5f1` / `#5664cb` / `#c9ed72`) + toggleable dark mode (`#121310`), `Manrope` + `DM Sans` typography, and official **KV** brand mark derived from `brand_logo.jpg` across Welcome, Onboarding, Sidebar, Header, Mobile Bottom Nav, Favicon, and Open Graph metadata.
2. **Country-Aware 7-Step Onboarding (Uganda Default + Skip to Demo):**
   - Searchable country selector (20 countries; verified policy-referenced records for **Uganda, Kenya, Rwanda, Nigeria, United Kingdom, and United States**; honest `"Needs verification"` fallback elsewhere).
   - 7 supported platforms (`YouTube`, `TikTok`, `Instagram`, `Facebook`, `LinkedIn`, `X`, `Pinterest`), matched local & global examples (including Kasuku, Rico Animations, Omulimi Nomulunzi, Fireship), Direct vs. Indirect monetization breakdown, 8 unified fields (including **Entertainment**), face/faceless preference, and smartphone-first equipment inventory.
3. **Interactive Learning Roadmap & Personalized Challenges (`Learn`):**
   - Complete **8-stage YouTube curriculum** (with Level 5 Policy Green/Red Flags and Level 6 Face/Faceless equipment-matched tools) plus guides and paths for all 7 platforms.
   - Connected vertical roadmap with Completed, Next Up, Available, and Locked stages, Milestones, XP tracking, and 6 field-personalized interactive activity types (Feature Match, Audience Match, Case Fix, Content Choice, Create vs. Collaborate, Order the Strategy).
4. **Secure Server-Side Kuzavane AI Coach (`@google/genai`):**
   - Three structured modes: **AI Coach**, **Skill & Niche Guidance**, and **Contextual Lesson Support**.
   - Powered strictly by a server-side endpoint (`/api/ai/status`, `/api/ai/chat`) reading `GEMINI_API_KEY` from server environment variables—never exposed in frontend bundles.
   - Never fakes AI responses: if `GEMINI_API_KEY` is unconfigured, returns an honest HTTP `503` setup notice while all other Kuzavane features continue working normally.
5. **Unified Discover, Connections & Progress Hubs:**
   - **Discover:** Platforms & Country Eligibility, Guided Niche Discovery Workshop, and Verified Public vs. Illustrative Success Stories.
   - **Connections:** People & Experts (with Entertainment & field filters), Collaboration Briefs, Active 8-Stage Workspace, and Interactive Ecosystem Network.
   - **My Progress:** Level/XP hero, Skill Development meters, Milestones, Manual Business Outcome Logger, separated Attention vs. Business metrics (`Demo data`), and provisional Growth Index (`35/25/20/20`).

---

## Tech Stack & Data Architecture

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons.
- **Server-Side AI Layer:** Express + Vite dev middleware + `@google/genai` (`server/aiService.ts`, `server/index.ts`).
- **Local State & Migration:** `localStorage` (`kuzavane_state_v1`) with automatic non-destructive migration from legacy `carbon_prototype_state_v2`.
- **Target Relational Database (Milestone 2):** **Huawei openGauss** (`DBCOMPATIBILITY = 'PG'`), 27 tables prepared in `database/opengauss/001_initial_schema.sql` and `002_education_monetization_expansion.sql` (*not yet connected to a live database instance*).

---

## Local Development & Verification

```bash
npm install
cp .env.example .env   # Optional: set GEMINI_API_KEY to activate live AI Coach
npm test               # Automated domain engine + AI service tests (15/15)
npm run lint           # TypeScript strict check (tsc --noEmit)
npm run build          # Production Vite bundle
npm run dev            # Local dev server + /api/ai/* on http://localhost:3000
npm run start          # Production Express server serving dist/ + /api/ai/*
```

## Documentation

- [`current report.md`](./current%20report.md) — Current implementation status, verification results, Git status, and next milestone.
- [`docs/product-brief.md`](./docs/product-brief.md) — Kuzavane product mission, brand identity, and user journey.
- [`docs/architecture.md`](./docs/architecture.md) — Frontend, server-side AI Coach, OAuth plan, and Huawei openGauss architecture.
- [`docs/data-model.md`](./docs/data-model.md) — Huawei openGauss relational data model (`001` + `002`).
- [`docs/implementation-plan.md`](./docs/implementation-plan.md) — Phased roadmap.
- [`docs/decisions/ADR-003-kuzavane-rebrand-figma-ai.md`](./docs/decisions/ADR-003-kuzavane-rebrand-figma-ai.md) — Kuzavane rebrand, Figma UI integration, and server-side AI architecture decision.
