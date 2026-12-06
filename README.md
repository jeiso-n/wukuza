# CARBON — Build it. Show it. Grow it.

**CARBON** is an education-first social media and digital business growth platform built for the **Huawei ICT Competition**.

It helps ordinary people—students, software builders, farmers, artisans, freelancers, teachers, and small business owners—understand how social media platforms actually work, how direct and indirect monetization work in their specific country, and how to turn existing skills, products, and knowledge into legitimate income without needing to be an influencer, appear on camera, or buy expensive gear.

---

## Core Capabilities (Prototype v2 — Education-First Reorientation)

1. **6-Step Personalized Onboarding (Uganda Default + Skip to Demo):**
   - Country selection (20 searchable countries; verified policy-referenced records for **Uganda, Kenya, Rwanda, Nigeria, United Kingdom, and United States**; honest `"Needs verification"` fallback for unverified countries).
   - Primary platform selection across 7 platforms (`YouTube`, `TikTok`, `Instagram`, `Facebook`, `LinkedIn`, `X`, `Pinterest`).
   - Immediate country-specific Direct vs. Indirect monetization breakdown.
   - Progressive background & dynamic goal understanding (including LinkedIn-specific professional tracks).
   - Face vs. Faceless preference + smartphone-first equipment checklist.
   - Generated personalized learning path.

2. **8-Item Education-First Navigation:**
   - **My Growth** — Personalized dashboard with **Continue learning** primary CTA, multi-platform switcher (preserving progress across platforms), country monetization summary, active niche direction, and local stories.
   - **Learn** — Complete **8-level YouTube curriculum** (including Level 5 Policy Green/Red Flags, Level 6 Face vs. Faceless tracks + equipment-matched `Free`/`Freemium`/`Paid` tools, and interactive saved practical assignments) plus structured 11-dimension platform guides and starter levels for TikTok, Instagram, Facebook, LinkedIn, X, and Pinterest.
   - **Discover Your Niche** — Interactive workshop generating realistic niche directions from existing skills + 6-point niche reality check.
   - **Success Stories** — Country- and platform-prioritized examples strictly separating **Verified Public Examples** (real clickable Ugandan, regional, and international channels) from **Illustrative Samples**.
   - **My Platforms** — Multi-platform manager, 7-platform country monetization comparator, and honest OAuth/demo account linking disclosures (zero passwords requested, zero scraping).
   - **Progress & Analytics** — Learning consistency tracker, manual real-world business outcome logger (clicks, inquiries, leads, sales), separated Attention vs. Business metrics, and transparent provisional CARBON Growth Index (`35/25/20/20`) with `"Not enough data yet"` preview.
   - **Find Experts** — Repositioned as optional supporting functionality with a DIY-first banner, expert profiles with service rates, collaboration briefs, active project workspace, and optional interactive Ecosystem Network tab.
   - **Profile & Settings** — Update country, platforms, goals, face/faceless preference, equipment inventory, replay onboarding, or reset local demo data.

---

## Tech Stack & Huawei openGauss Architecture

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons.
- **State & Demo Persistence:** Browser `localStorage` (`carbon_prototype_state_v2`) with one-click reset to Uganda demo profile.
- **Intended Primary Database:** **Huawei openGauss** (`DBCOMPATIBILITY = 'PG'`).
  - `database/opengauss/001_initial_schema.sql` — 14-table collaboration, analytics, and progression foundation.
  - `database/opengauss/002_education_monetization_expansion.sql` — 13-table non-destructive expansion for countries, country-platform monetization, onboarding profiles, multi-platform curricula, assignments, verified success stories, manual outcome logs, and expert services.
  - *Honest status:* No live openGauss server is connected inside this browser prototype sandbox; SQL schemas are ready for Milestone 2/3 backend integration.

---

## Local Development & Verification

```bash
npm install
npm test          # Automated domain engine unit tests (node:test + tsx)
npm run lint      # TypeScript strict type-checking (tsc --noEmit)
npm run build     # Production Vite bundle
npm run dev       # Local dev server on http://localhost:3000
```

## Project Documentation

- [`current report.md`](./current%20report.md) — Live implementation status, verified build/test outputs, and next milestone.
- [`docs/product-brief.md`](./docs/product-brief.md) — Education-first product identity and mission.
- [`docs/implementation-plan.md`](./docs/implementation-plan.md) — Phased implementation roadmap.
- [`docs/architecture.md`](./docs/architecture.md) — Frontend, OAuth, and Huawei openGauss system architecture.
- [`docs/data-model.md`](./docs/data-model.md) — Relational schema overview (`001` + `002`).
- [`docs/decisions/ADR-001-opengauss.md`](./docs/decisions/ADR-001-opengauss.md) — Huawei openGauss database selection.
- [`docs/decisions/ADR-002-education-first-reorientation.md`](./docs/decisions/ADR-002-education-first-reorientation.md) — Education-first product reorientation.
