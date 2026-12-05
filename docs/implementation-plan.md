# CARBON — Implementation Plan & Roadmap

This document distinguishes **Milestone 1 (Interactive Prototype)** from subsequent production milestones, listing dependencies, risks, and acceptance criteria.

---

## Milestone 1: Interactive Prototype & openGauss Foundation *(Completed)*

**Goal:** Deliver a polished, responsive, locally runnable interactive web prototype with clearly labeled demo data, core domain tests, and Huawei openGauss schema/architecture documentation.

### Delivered Scope
- React + TypeScript + Vite + Tailwind CSS application shell with dual-role perspective switcher (`Owner` / `Creator`) and `localStorage` persistence with one-click reset.
- Interactive CARBON Ecosystem Network diagram with layer filtering and live node inspector drawer.
- Discover Collaborators search/filter directory + slide-over profile drawer.
- Opportunities marketplace with transparent 4-model compensation structure, Publish Opportunity modal, and Express Interest submission flow.
- Active Collaboration Workspace demonstrating the 8-step lifecycle, deliverable checkboxes, schedule, and outcome logging.
- Social Media Learning Hub covering 11 practical categories with interactive checklists.
- Analytics & Growth dashboard strictly separating Attention from Business metrics, transparent provisional CARBON Growth Index (`35 / 25 / 20 / 20`) with adjustable weight calibration and `"Not enough data yet"` state.
- Levels & Progression (`Starter` → `Impact Leader`) computed without raw follower counts.
- Huawei openGauss 14-table initial SQL schema (`database/opengauss/001_initial_schema.sql`) and architecture docs.
- Automated domain tests (`npm test`), TypeScript validation (`npm run lint`), and production bundle (`npm run build`).

---

## Milestone 2: Backend API & Live Huawei openGauss Persistence *(Next)*

**Goal:** Replace `localStorage` demo persistence with a real Node.js/TypeScript API connected to a running Huawei openGauss instance (`DBCOMPATIBILITY = 'PG'`).

### Planned Tasks
1. Provision a local or self-hosted Huawei openGauss database initialized with `DBCOMPATIBILITY = 'PG'`.
2. Execute `database/opengauss/001_initial_schema.sql` and seed initial curriculum/reference records.
3. Build REST/JSON API endpoints (`/api/profiles`, `/api/opportunities`, `/api/collaborations`, `/api/lessons/progress`, `/api/analytics/snapshots`) using parameterized SQL via `node-opengauss` (or `pg` with compatible auth configuration).
4. Implement real authentication (email/password + role profiles) with secure session cookies and RBAC checks on mutations.
5. Add integration tests verifying openGauss CRUD and constraint enforcement (e.g., compensation type and Growth Index weight sum checks).

---

## Milestone 3: Official Social Platform OAuth & Verified Outcome Tracking

**Goal:** Enable optional read-only analytics sync from official social platform APIs without scraping or policy violations.

### Planned Tasks
1. Research and register official developer apps for YouTube Data & Analytics API, LinkedIn Marketing/Community APIs, Meta Graph API (Instagram/Facebook), and TikTok Display/Research APIs.
2. Implement OAuth consent flows with explicit scope disclosure and revocation controls.
3. Build UTM link generator and lightweight conversion redirect tracking so clicks, registrations, and inquiries can be attributed reliably to specific collaboration deliverables.
4. Keep manual verified outcome entry available for offline/WhatsApp local business sales.

---

## Milestone 4: Pilot Testing, Growth Index Calibration & Mobile Optimization

**Goal:** Run a structured pilot with real builders and beginner creators (e.g., Ugandan university developers and local videographers) to validate outcomes and refine Growth Index weights.

### Planned Tasks
1. Collect pilot telemetry on collaboration completion rates and attributed leads/downloads.
2. Review and empirically adjust the provisional `35 / 25 / 20 / 20` Growth Index weights based on pilot evidence.
3. Add optional dispute-safe milestone checklists and structured contract/agreement PDF exports.

---

## Key Risks & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| openGauss SHA-256 handshake incompatibility with vanilla `pg` driver | Blocks Node.js backend connection in M2 | Documented in `ADR-001`: use `node-opengauss` or configure compatible auth in `pg_hba.conf` + `DBCOMPATIBILITY = 'PG'`. |
| Social media API access restrictions (TikTok / X rate limits & app review) | Delays automated metrics sync | Design per-platform connection states (`Not connected`, `Connection planned`) and support verified manual/UTM tracking so CARBON never depends on scraping. |
| Vanity metric gaming | Undermines business-outcome mission | Enforce strict separation of Attention vs. Business metrics and keep raw follower counts excluded from progression tier thresholds. |
| Unfair unpaid creator requests | Erodes community trust | Require explicit compensation type (`Paid`, `Revenue sharing`, `Skill exchange`, `Learning partnership`) in both UI validation and openGauss `CHECK` constraints. |
