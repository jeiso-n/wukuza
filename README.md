# WUKUZA — Grow with Direction

**Learn. Connect. Grow. Earn.**

**WUKUZA** *(formerly Kuzavane / CARBON)* is an interactive, country-aware social media education, AI coaching, and growth platform founded by **Jeison Muganzi** with all rights, built for the **Huawei ICT Competition — Innovation Track (Team ArkOn)**.

---

## Core Capabilities

1. **Official WUKUZA Dark-Only Design System (`#20221D` + `#C9ED72`):**
   - Purpose-built dark-only interface anchored on primary `#20221D` dark charcoal-olive, `#C9ED72` accent lime, `#F2F3ED` high-contrast typography (`Manrope` + `DM Sans`), decluttered Home dashboard, single 5-tab mobile footer, and restrained floating **Ask Viany** FAB.
2. **Streamlined 7-Step Country-Aware Onboarding:**
   - 20 searchable countries with verified policy-referenced records and honest `"Needs verification"` fallback, 7 platforms, 8 fields, real-world examples (Kasuku, Rico Animations, Omulimi Nomulunzi, Fireship), and **3 Participation Pathways** (*Create yourself*, *Work with a creator*, *Manage & coordinate creators*).
3. **Verified Huawei-Aligned Backend (v3.0.0):**
   - **Huawei openGauss (`DBCOMPATIBILITY = 'PG'`)** migrations (`001`–`003`) with zero-setup embedded `node:sqlite` relational mirror enforcing identical FKs & `CHECK` constraints (`SUM(growthWeights) = 100`, explicit compensation enums).
   - **Huawei Cloud ModelArts Studio (MaaS)** + Google Gemini multi-provider **Viany AI Coach** (`/api/ai/status`, `/api/ai/chat`) with strict non-PII whitelisting and honest HTTP `503 AI_NOT_CONFIGURED`.
   - **Huawei MindSpore (`nn.Cell` MLP v1.0)** adaptive recommender (`18→24→6`, MSE `0.000601`) running live deterministic inference for readiness score, country monetization mix, production track & collaborator matching (`POST /api/huawei/recommendations`).
   - **Huawei Cloud OBS** artifact archiving & `SHA-256` checksum verification (`/api/obs/artifacts`).
   - **Huawei Cloud APIG** OpenAPI `3.1.0` contract (`/api/openapi.json`) + **Live 5-Check Backend Self-Verification Runner** (`POST /api/huawei/verify`).
   - **Revocable Session-Backed JWT Auth** (`scrypt` password hashing, `judge@wukuza.africa` / `WukuzaHuawei2026!` demo account).

---

## Application Screenshots & Huawei Competition Walkthrough

### 1. Welcome Landing Hero
![WUKUZA Welcome Landing Hero](./docs/screenshots/01-welcome-hero.png)

### 2. Country-Aware Onboarding (Uganda Verified Monetization)
![Country-Aware Onboarding — YouTube Monetization in Uganda](./docs/screenshots/02-onboarding-uganda-monetization.png)

### 3. Home Dashboard & Current Journey
![WUKUZA Home Dashboard with Dark Focus Card and Journey Stepper](./docs/screenshots/03-home-dashboard.png)

### 4. Interactive 8-Stage Learning Roadmap
![Interactive 8-Stage Learning Roadmap and Inline Challenge Workspace](./docs/screenshots/04-learning-roadmap.png)

### 5. Viany AI Coach & Live Huawei MindSpore Adaptive Diagnostic (`18→24→6` MLP)
![Viany AI Coach and Live Huawei MindSpore Adaptive Diagnostic](./docs/screenshots/05-viany-mindspore-diagnostic.png)

### 6. Connections & MindSpore Collaborator Matching
![Connections Collaborator Directory with MindSpore Match Percentages](./docs/screenshots/06-connections-mindspore-match.png)

### 7. Cloud Sync (`openGauss`), Huawei OBS `SHA-256` & Live `5/5` Backend Self-Verification
![Cloud Account Sync, Huawei OBS SHA-256 Verification, and 5/5 Backend Self-Verification Console](./docs/screenshots/07-huawei-backend-verification.png)

### 8. Mobile Responsive Layout (`390×844`) & Floating Viany Button
![Mobile Responsive Home View with 5-Tab Footer and Floating Ask Viany Button](./docs/screenshots/08-mobile-responsive.png)

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons.
- **Backend API:** Node.js + Express + OpenAPI `3.1.0` (`server/app.ts`, `server/index.ts`).
- **Database:** **Huawei openGauss** (`DBCOMPATIBILITY = 'PG'`, `OPENGAUSS_URL`) with embedded `node:sqlite` openGauss-compatible mirror for zero-setup local runs.
- **AI & ML:** **Huawei Cloud ModelArts Studio (MaaS)** / Google Gemini + **Huawei MindSpore** (`ai/mindspore_recommender.py`).
- **Storage & Deployment:** **Huawei Cloud OBS** + `docker-compose.opengauss.yml` + `Dockerfile` (CCE/CCI/openEuler ready).

---

## Local Development & Verification

```bash
npm install
cp .env.example .env                    # Optional: add HUAWEI_MAAS_API_KEY, GEMINI_API_KEY, OPENGAUSS_URL
python ai/mindspore_recommender.py --self-test
npm test                                # Domain + AI + Full-Stack Huawei backend suites
npm run lint                            # TypeScript strict check (tsc --noEmit)
npm run build                           # Production Vite bundle
npm run dev                             # Full-stack dev server + /api/* on http://localhost:3000
npm run start                           # Production server serving dist/ + /api/*
```

## Documentation

- [`docs/huawei-competition-backend.md`](./docs/huawei-competition-backend.md) — Complete Huawei Technologies backend architecture, Judge demo login, and verification guide.
- [`current report.md`](./current%20report.md) — Current implementation status and verification results.
- [`docs/architecture.md`](./docs/architecture.md) — System architecture overview.
- [`docs/data-model.md`](./docs/data-model.md) — Relational data model (`001`–`003`).
- [`docs/product-brief.md`](./docs/product-brief.md) — Product mission and user journey.
