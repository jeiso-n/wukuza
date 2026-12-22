# WUKUZA — System Architecture

## 1. Frontend Architecture (Implemented)

- **Framework:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide Icons.
- **Design System:** Official WUKUZA dark-only palette (`#20221D` primary, `#C9ED72` accent lime, `#F2F3ED` ink), `Manrope` + `DM Sans` typography, decluttered Home dashboard, single 5-tab mobile footer, and restrained floating **Ask Viany** button.
- **Offline-First + Cloud-Synced State:** `KuzavaneContext` (`src/context/KuzavaneContext.tsx`) persists immediately to `localStorage` (`wukuza_state_v1` with legacy migration) and automatically syncs via `src/lib/backendClient.ts` when authenticated (`PUT /api/state`, `POST /api/outcomes`, `POST /api/opportunities`).
- **Competition Consoles:**
  - `AiCoachView.tsx` — Multi-provider Viany AI Coach status + interactive **Huawei MindSpore Adaptive Diagnostic**.
  - `ProfileSettingsView.tsx` — Cloud Account (`Judge Demo Sign-In`), **Huawei OBS SHA-256 Artifact Archiving**, **Huawei Architecture Grid**, and **Live 5-Check Self-Verification Console**.
  - `DiscoverView.tsx` — Displays MindSpore match percentages on collaborator cards.

## 2. Verified Huawei-Aligned Backend Architecture (`server/app.ts`)

```text
[ WUKUZA React 19 Client (Browser) ]
        │ HTTPS / JSON (OpenAPI 3.1.0 — Huawei Cloud APIG ready)
        ▼
[ Express Backend (server/app.ts — mounted in prod server/index.ts & dev vite.config.ts) ]
  ├── Auth & Revocable Sessions (scrypt + HMAC-SHA256 JWT in user_sessions)
  ├── Country × Platform Registry (20 countries × 7 platforms = 140 verified/fallback rules)
  ├── State Sync, Outcomes & Collaboration Briefs (enforces SUM(weights)=100 & explicit compensation)
  ├── Viany AI Coach (server/aiService.ts)
  │     ├── Primary: Huawei Cloud ModelArts Studio (MaaS — DeepSeek-V3 OpenAI-compatible API)
  │     └── Fallback: Google Gemini (@google/genai)  ──(no key)──▶ Honest HTTP 503 AI_NOT_CONFIGURED
  ├── Huawei MindSpore Recommender (server/mindsporeService.ts + ai/mindspore_recommender.py)
  │     └── 18 -> 24 (ReLU) -> 6 (Sigmoid) deterministic neural inference
  ├── Huawei Cloud OBS Artifact Service (server/huaweiObsService.ts)
  │     └── Signed OBS PUT / local mirror with exact SHA-256 integrity checks
  └── Self-Verification Diagnostics (POST /api/huawei/verify — 5 live checks)
        │
        ├── Live OPENGAUSS_URL ──▶ Huawei openGauss (DBCOMPATIBILITY = 'PG', SQL 001–003)
        └── Zero-Setup Local   ──▶ Embedded node:sqlite openGauss-compatible mirror
```

## 3. Security & Honesty Boundaries

- **Zero Password Collection for Social Networks / Zero Scraping:** External social accounts remain unlinked until official OAuth 2.0 integration.
- **Honest Infrastructure Reporting:** `/api/health` and `/api/huawei/architecture` explicitly report the real active database engine (`huawei-opengauss` vs `embedded-sqlite-opengauss-mirror`), AI configuration status, and OBS storage backend.
- **Zero Client Secrets:** No LLM or cloud credentials ever enter `dist/`.
