# CARBON — System Architecture

## 1. Architectural Overview

CARBON is structured with a strict separation between **presentation components**, **pure domain computation logic**, **state persistence**, and the **target Huawei openGauss relational layer**. This ensures the Milestone 1 browser prototype can transition to a full-stack openGauss backend in Milestone 2 without rewriting UI views.

```
┌────────────────────────────────────────────────────────────────────────────┐
│                     Presentation Layer (React + Vite)                      │
│  App Shell (Sidebar + Top Bar)                                             │
│   ├── Overview + Interactive SVG Ecosystem Network + Node Inspector Drawer │
│   ├── Discover Collaborators + Slide-over Profile Drawer                   │
│   ├── Opportunities Marketplace + Publish & Express Interest Modals        │
│   ├── Collaboration Workspace (8-Step Workflow + Deliverables + Results)   │
│   ├── Learning Hub (11 Categories + Practical Playbooks + Checklists)      │
│   ├── Analytics & Growth (Attention vs Business + Growth Index Weight Lab) │
│   └── Levels & Progression (5 Non-Vanity Tiers)                            │
└─────────────────────────────────────┬──────────────────────────────────────┘
                                      │
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                  Pure Domain Engine (src/lib/carbonEngine.ts)              │
│  • calculateGrowthIndex()      — transparent weighted scoring + data gate  │
│  • normalizeWeights()          — keeps configurable weights summing to 100 │
│  • computeProgression()        — non-vanity 5-tier calculation             │
│  • filterCollaborators() / filterOpportunities() / collaboration progress  │
└─────────────────────────────────────┬──────────────────────────────────────┘
                                      │
                                      ▼
┌────────────────────────────────────────────────────────────────────────────┐
│               Persistence Adapter (Current M1 vs Planned M2)               │
│                                                                            │
│  [Milestone 1 Active]                  [Milestone 2 Planned]               │
│  CarbonContext + localStorage          Node.js Express / Fastify API       │
│  + Seeded Demo Dataset                 + node-opengauss / pg Pool          │
│  + One-Click Reset                     + Huawei openGauss (PG Mode)        │
└────────────────────────────────────────────────────────────────────────────┘
```

## 2. Frontend Architecture (Milestone 1)

- **Framework:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons.
- **State Management:** `CarbonContext` holds the single source of truth hydrated from `localStorage` (`carbon_prototype_state_v1`) with deterministic fallback to `createInitialCarbonState()`.
- **Visual Visualization Strategy:**
  - The central **CARBON Ecosystem Network** is implemented as a deterministic, interactive SVG graph (`EcosystemNetwork.tsx`) with accessible keyboard/mouse nodes, hover pathway illumination, layer filters, and a slide-over inspector drawer linked directly to profiles, opportunities, collaborations, and analytics.
  - Analytics trend charts use lightweight responsive markup/SVG without bloated charting dependencies.
- **Design System:** Charcoal/graphite surfaces (`#0B0E11`, `#12161C`), 1px structural hairlines (`#232B36`), focused electric mint (`#22D399`) and cyan (`#38BDF8`) accents, `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono` (`tabular-nums`).

## 3. Planned Backend & Huawei openGauss Integration (Milestone 2)

1. **Database Engine:** Huawei openGauss initialized with `DBCOMPATIBILITY = 'PG'` so standard PostgreSQL SQL syntax and data types behave predictably.
2. **Connection Layer:** Dedicated server-side repository module (`src/server/db/opengauss.ts` in M2) using environment variables (`OPENGAUSS_HOST`, `OPENGAUSS_PORT`, `OPENGAUSS_DB`, `OPENGAUSS_USER`, `OPENGAUSS_PASSWORD`) and parameterized queries (`$1, $2`).
3. **Authentication Handshake Handling:** Because openGauss defaults to native SHA-256 (`password_encryption_type = 2`), the M2 backend will use `node-opengauss` or configure a dedicated application role with compatible `pg_hba.conf` authentication as documented in `docs/decisions/ADR-001-opengauss.md`.
4. **Honest Status:** No local openGauss instance (`gsql`) is running in the current AI Studio prototype sandbox. All UI screens explicitly indicate sample demo data until M2 connects and tests a live instance.

## 4. Planned Social Media Integration Boundary

CARBON will **never** scrape external social media platforms or bypass platform policies. Future Milestone 3 integrations will connect strictly through official OAuth 2.0 APIs (YouTube Analytics API, Meta Graph API, LinkedIn APIs, TikTok Display API) using server-side token storage, minimal read scopes, and clear user consent/revocation controls.
