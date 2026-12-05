# CARBON — Current Progress Report

**Date:** 2026-12-05  
**Milestone:** Milestone 1 — Interactive Prototype & Huawei openGauss Foundation  
**Environment:** Google AI Studio Build Sandbox (`/app/applet`)

---

## 1. Objective

Build a polished, responsive, interactive web prototype of **CARBON** (*Build it. Show it. Grow it.*) for the Huawei ICT Competition, complete with an interactive ecosystem network visualization, dual-role collaboration workflows, practical social media learning hub, separated attention-versus-business analytics with a transparent provisional CARBON Growth Index, non-vanity progression levels, automated tests, and Huawei openGauss SQL schema and architectural documentation.

---

## 2. Implementation Summary

All 18 Milestone 1 acceptance criteria have been implemented:

- **Application Shell & Dual-Role Experience:** Responsive charcoal/graphite workspace (`#0B0E11` / `#12161C`) with electric mint (`#22D399`) and cyan (`#38BDF8`) accents, `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono` (`tabular-nums`), collapsible sidebar navigation, clean single-row top bar, and a dual-role perspective toggle (`Product Owner` / `Content Creator`) with `localStorage` persistence and one-click reset to demo data.
- **Main Dashboard & Interactive Ecosystem Network:** Real interactive SVG network diagram connecting the central CARBON hub to developers, creators, businesses, products, campaigns, audiences, and social media platforms. Includes layer filtering, hover pathway illumination, and a live slide-over node inspector drawer with direct deep-linking to profiles, opportunities, workspaces, and analytics.
- **Discover Collaborators:** Live text search plus role, experience level, social platform, and collaboration interest filters across 8 realistic sample profiles (with 6 custom studio-generated portraits and graceful monogram fallbacks), persisted `Connect` toggles, and a slide-over full profile drawer.
- **Opportunities Marketplace:** Structured opportunity cards supporting all four transparent arrangements (`Paid collaboration`, `Revenue sharing`, `Skill exchange`, `Learning partnership`), never defaulting to unpaid work. Includes working **Publish Opportunity** modal (with validation) and **Express Interest** creator application flow.
- **Collaboration Workspace:** Demonstrates a flagship beginner-to-beginner collaboration (Kato Ssemwogerere, Ugandan developer of `DukaLedger`, + Amina Namono, emerging Kampala videographer) plus a second active pilot (`Nile Roast Co.`). Features an interactive 8-step workflow tracker, deliverable checklists that recalculate progress live, content calendar, outcome logging form, and mutual review reflections.
- **Social Media Learning Hub:** 11 practical categories covering YouTube, TikTok, Instagram, Facebook, LinkedIn, X, digital marketing, content strategy, audience development, product marketing, and converting attention into customers. Each lesson includes *What to do*, *Why it works*, *How to measure the result*, and interactive checklists persisted locally.
- **Analytics & CARBON Growth Index:** Explicitly discloses sample demo data and realistic demo channel states (`Demo connected`, `Not connected`, `Connection planned`). Separates Attention metrics from Business outcomes per channel without naively summing raw followers across platforms. Displays the transparent provisional CARBON Growth Index (`35% / 25% / 20% / 20%`) with an interactive weight calibration lab and a `"Not enough data yet"` preview state.
- **Levels & Progression:** Five tiers (`Starter` → `Builder` → `Market Ready` → `Growth Partner` → `Impact Leader`) dynamically computed from learning completions, delivery reliability, publishing consistency, engagement quality, and verified business outcomes—never raw follower counts.
- **Huawei openGauss Schema & Docs:** Delivered `database/opengauss/001_initial_schema.sql` (14 tables, `DBCOMPATIBILITY = 'PG'`), `ADR-001-opengauss.md`, `architecture.md`, `data-model.md`, `product-brief.md`, `implementation-plan.md`, and `README.md`.

---

## 3. Changed & Created Files

### Application & Tests
- `metadata.json` — Set CARBON app metadata
- `index.html` — Synced title, meta tags, and fonts
- `package.json` — Updated package metadata and added `npm test` script
- `src/index.css` — Design tokens, typography, tabular numerals, reduced-motion rules
- `src/types/carbon.ts` — Domain TypeScript models mirroring openGauss schema
- `src/lib/carbonEngine.ts` — Growth Index calculation, weight normalization, progression scoring, filtering
- `src/lib/__tests__/carbonEngine.test.ts` — Automated unit tests (7 test cases)
- `src/data/seedData.ts` — Clearly labeled local demo dataset & ecosystem graph
- `src/context/CarbonContext.tsx` — Persisted client state store (`localStorage` + demo reset)
- `src/App.tsx` — Shell layout, navigation router, top bar, toast feedback
- `src/components/Avatar.tsx` — Portrait renderer with monogram fallback
- `src/components/Sidebar.tsx` — Responsive navigation, role switcher, demo reset
- `src/components/EcosystemNetwork.tsx` — Interactive SVG network graph + detail inspector drawer
- `src/components/OverviewView.tsx` — Main dashboard overview
- `src/components/DiscoverView.tsx` — Collaborator discovery & profile drawer
- `src/components/OpportunitiesView.tsx` — Opportunities marketplace, publish & interest modals
- `src/components/WorkspaceView.tsx` — 8-stage collaboration workspace & outcome logger
- `src/components/LearningHubView.tsx` — 11-category practical learning playbooks
- `src/components/AnalyticsView.tsx` — Attention vs. Business analytics, demo channels & Growth Index lab
- `src/components/ProgressionView.tsx` — Non-vanity 5-tier progression tracker
- `src/assets/images/avatar_*` — 6 generated editorial collaborator portraits

### Huawei openGauss & Documentation
- `database/opengauss/001_initial_schema.sql` — 14-table openGauss-compatible SQL schema
- `docs/product-brief.md`
- `docs/implementation-plan.md`
- `docs/architecture.md`
- `docs/data-model.md`
- `docs/decisions/ADR-001-opengauss.md`
- `README.md`
- `current report.md`

---

## 4. Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React
- **State Persistence (M1):** Browser `localStorage` with one-click demo dataset reset
- **Primary Database Target (M2):** Huawei openGauss (`DBCOMPATIBILITY = 'PG'`)
- **Testing:** Node built-in test runner via `tsx --test`

---

## 5. Tests and Exact Results

- **Automated Unit Tests (`npm test` -> `tsx --test src/lib/__tests__/carbonEngine.test.ts`):**
  - Result: **PASS — 7 passed, 0 failed, 0 skipped** (duration: `2018.99ms`)
  - Covered:
    1. Transparent CARBON Growth Index calculation with default `35 / 25 / 20 / 20` weights.
    2. `"Not enough data yet"` behavior under insufficient-data toggle and zero connected channels.
    3. Weight normalization preserving a 100% total.
    4. Progression level calculation proving 100x raw follower inflation does NOT increase level while completing lessons does.
    5. Multi-facet collaborator filtering.
    6. Transparent compensation opportunity filtering.
    7. Collaboration deliverable progress math.
- **TypeScript Typecheck (`npm run lint` -> `tsc --noEmit`):**
  - Result: **PASS — 0 errors**.

---

## 6. Build Result

- **Production Build (`npm run build` -> `vite build`):**
  - Result: **PASS — Build succeeded**, assets copied cleanly into `dist/`.

---

## 7. Known Issues & Environment Boundaries

1. **No Live openGauss Instance in Sandbox:** Environment check confirmed `gsql` and `opengauss` binaries are not installed in `/app/applet`. Therefore, no live openGauss database connection was executed in Milestone 1; the UI runs honestly on clearly labeled local demo data.
2. **No Git Metadata Present in AI Studio Workspace:** Running `git status` in `/app/applet` returned `fatal: not a git repository (or any of the parent directories): .git`. Git synchronization and pushing to `https://github.com/jeiso-n/carbon` must be performed via the AI Studio GitHub export/sync workflow or local Git clone after reviewing this checkpoint.
3. **Demo-Only Social Channels:** No external social media APIs are connected yet (by design for Milestone 1).

---

## 8. Git Branch, Working-Tree & Commit Status

- **Workspace Git State:** Not an initialized Git repository inside this AI Studio container (no `.git` directory detected).
- **Commit & Push Status:** No commit or push has been executed automatically.
- **Proposed Conventional Commit Message (when syncing to `main` on `https://github.com/jeiso-n/carbon`):**
  `feat(prototype): implement CARBON M1 interactive prototype, openGauss schema, and docs`

---

## 9. Next Implementation Milestone

**Milestone 2 — Backend API & Live Huawei openGauss Connection:**
1. Provision a local/self-hosted Huawei openGauss instance initialized with `DBCOMPATIBILITY = 'PG'`.
2. Apply `database/opengauss/001_initial_schema.sql` and verify live schema/CRUD operations via `node-opengauss` (or compatible `pg_hba.conf` auth).
3. Build server-side Express API endpoints and swap `CarbonContext` persistence from `localStorage` to live openGauss queries while keeping the existing UI intact.
