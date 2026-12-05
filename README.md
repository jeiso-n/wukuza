# CARBON — Build it. Show it. Grow it.

CARBON is an interactive social media education, collaboration, and business growth platform prototype developed for the **Huawei ICT Competition**.

It helps people turn their existing skills, applications, and services into real market opportunities—either by learning practical social media marketing themselves or by collaborating transparently with content creators.

---

## Core Capabilities (Milestone 1 Prototype)

- **Main Overview & Interactive Ecosystem Network:** Dual-role experience (`Product Owner` / `Content Creator` switcher) paired with an interactive SVG ecosystem map connecting developers, creators, businesses, products, campaigns, audiences, and social channels—with a live node inspector drawer and direct section navigation.
- **Discover Collaborators:** Live search and multi-facet filtering by role type (Product & Skill Owners, Content Creators & Marketers, Both), experience level, social platform, and collaboration interest, with slide-over profile drawers and persisted connections.
- **Opportunities Marketplace:** Publish structured opportunities and express interest across four transparent collaboration models (`Paid collaboration`, `Revenue sharing`, `Skill exchange`, `Learning partnership`)—never defaulting to unpaid work.
- **Collaboration Workspace:** Sample beginner-to-beginner collaboration (Ugandan software developer + emerging Kampala videographer launching `DukaLedger`) featuring an interactive 8-stage workflow, live deliverable checklists, content calendar, outcome logging, and mutual progress reviews.
- **Social Media Learning Hub:** Practical, action-oriented playbooks across 11 platform and marketing categories (*What to do*, *Why it works*, *How to measure results*, and interactive action checklists).
- **Analytics & CARBON Growth Index:** Strictly separates Attention metrics from Business outcomes per platform (never naively adding followers across different platforms), displays transparent demo channel states (`Demo connected`, `Not connected`, `Connection planned`), includes a `"Not enough data yet"` preview mode, and lets users inspect and calibrate provisional Growth Index weights (`35% / 25% / 20% / 20%`).
- **Levels & Progression:** Five skill- and outcome-driven tiers (`Starter` → `Builder` → `Market Ready` → `Growth Partner` → `Impact Leader`) where raw follower counts never determine progression.
- **Huawei openGauss Schema & Architecture Docs:** Ready-to-run 14-table `DBCOMPATIBILITY = 'PG'` SQL schema under `database/opengauss/001_initial_schema.sql` plus architecture and ADR documentation.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **State & Demo Persistence:** Typed React Context + `localStorage` (with one-click reset to seeded demo data)
- **Intended Primary Database (Milestone 2):** Huawei openGauss (`DBCOMPATIBILITY = 'PG'`)
- **Testing:** Node built-in test runner executed via `tsx --test`

---

## Running Locally

```bash
npm install
npm run dev
```

The application serves on **http://localhost:3000**.

### Verification Commands

```bash
npm test         # Run automated domain engine tests
npm run lint     # TypeScript strict typecheck (tsc --noEmit)
npm run build    # Production Vite build
```

---

## Important Prototype Disclosures

1. **Demonstration Data Only:** All profiles, opportunities, collaborations, and social channel metrics in Milestone 1 are locally seeded sample data.
2. **No Fake Social API Integrations:** No live YouTube, TikTok, Instagram, Facebook, LinkedIn, or X accounts are connected yet. Official OAuth integrations are planned for Milestone 3 without scraping.
3. **Huawei openGauss Status:** No live openGauss server is connected in this prototype environment. The complete SQL schema (`database/opengauss/001_initial_schema.sql`) and integration plan (`docs/decisions/ADR-001-opengauss.md`) are prepared for Milestone 2.

---

## Project Documentation

- [`current report.md`](./current%20report.md) — Current implementation progress, verification results, and next milestone
- [`docs/product-brief.md`](./docs/product-brief.md) — Mission, problem statement, and product principles
- [`docs/implementation-plan.md`](./docs/implementation-plan.md) — Phased roadmap, milestones, and risk mitigations
- [`docs/architecture.md`](./docs/architecture.md) — Frontend architecture and openGauss backend strategy
- [`docs/data-model.md`](./docs/data-model.md) — Relational entities and CARBON Growth Index formula
- [`docs/decisions/ADR-001-opengauss.md`](./docs/decisions/ADR-001-opengauss.md) — Huawei openGauss decision record
- [`database/opengauss/001_initial_schema.sql`](./database/opengauss/001_initial_schema.sql) — Initial openGauss DDL migration
