# WUKUZA — Huawei ICT Competition Verified Backend Architecture

**Project:** WUKUZA (*Grow with Direction · Learn. Connect. Grow. Earn.*)  
**Competition Track:** Huawei ICT Competition — Innovation Track (Team ArkOn)  
**Backend Version:** `3.0.0`

---

## 1. Huawei Technologies Alignment

| Huawei Technology | Role in WUKUZA | Implementation Files | Local / Live Mode |
| :--- | :--- | :--- | :--- |
| **Huawei openGauss (`DBCOMPATIBILITY = 'PG'`)** | Primary relational database enforcing strict FKs, transparent compensation enums, and `CHECK (weights = 100)` | [001_initial_schema.sql](../database/opengauss/001_initial_schema.sql), [002_education_monetization_expansion.sql](../database/opengauss/002_education_monetization_expansion.sql), [003_wukuza_full_backend.sql](../database/opengauss/003_wukuza_full_backend.sql), [database.ts](../server/db/database.ts) | Connects to live openGauss when `OPENGAUSS_URL`/`DATABASE_URL` is set; runs verified embedded `node:sqlite` mirror with identical FKs & `CHECK` constraints offline |
| **Huawei Cloud ModelArts Studio (MaaS)** | Primary generative AI coach (**Viany**) via OpenAI-compatible Ascend inference (`DeepSeek-V3`) with Google Gemini fallback | [aiService.ts](../server/aiService.ts) | Activated via `HUAWEI_MAAS_API_KEY` (or `GEMINI_API_KEY`). Strictly returns HTTP `503 AI_NOT_CONFIGURED` when unconfigured — never fabricates LLM responses |
| **Huawei MindSpore (`nn.Cell` MLP v1.0)** | Deterministic 18→24(ReLU)→6(Sigmoid) neural recommender for readiness score, country monetization split, production track & collaborator matching | [mindspore_recommender.py](../ai/mindspore_recommender.py), [wukuza_mindspore_v1.json](../ai/model_weights/wukuza_mindspore_v1.json), [mindsporeService.ts](../server/mindsporeService.ts) | **100% live offline** in both Python and Node.js (`POST /api/huawei/recommendations`) |
| **Huawei Cloud OBS** | Verified object storage for learner progress certificates, assignment portfolios & campaign reports with `SHA-256` checksum validation | [huaweiObsService.ts](../server/huaweiObsService.ts) | Writes to live Huawei OBS when `HUAWEI_OBS_*` env vars are set; otherwise writes to verified local OBS mirror with exact `SHA-256` verification |
| **Huawei Cloud APIG & CCE (openEuler)** | API gateway contract (`OpenAPI 3.1.0`) and containerized deployment stack | [openapi.ts](../server/openapi.ts), [Dockerfile](../Dockerfile), [docker-compose.opengauss.yml](../docker-compose.opengauss.yml) | Live spec exported at `GET /api/openapi.json` |

---

## 2. Seeded Competition Judge Demo Account

- **Email:** `judge@wukuza.africa`
- **Password:** `WukuzaHuawei2026!`
- **Quick UI Access:** Open **Profile & Settings → Cloud Account & openGauss Sync → Judge Demo Sign-In**.

---

## 3. Core REST API Surface (`/api/*`)

- **Diagnostics & APIG:** `GET /api/health`, `GET /api/openapi.json`, `GET /api/huawei/architecture`, `POST /api/huawei/verify`
- **Huawei MindSpore:** `POST /api/huawei/recommendations`
- **Registry:** `GET /api/bootstrap`, `GET /api/registry/countries`, `GET /api/registry/platforms`, `GET /api/registry/monetization`, `GET /api/stories`
- **Auth (Revocable `user_sessions` + `scrypt`):** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- **State Sync:** `GET /api/state`, `PUT /api/state` (enforces `SUM(growthWeights) = 100`)
- **Outcomes & Collaboration:** `GET/POST /api/outcomes`, `GET/POST /api/opportunities`, `POST /api/opportunities/:id/apply`, `GET /api/collaborations`, deliverable toggle, workflow advance, campaign results
- **Huawei OBS Artifacts:** `GET/POST /api/obs/artifacts`, `GET /api/obs/artifacts/:id/verify`
- **Viany AI Coach:** `GET /api/ai/status`, `POST /api/ai/chat`

---

## 4. Verification Commands

```powershell
# 1. Verify MindSpore Python model weights & monotonicity
python ai/mindspore_recommender.py --self-test

# 2. Run domain, AI guardrail & full-stack backend integration suites
npm.cmd test

# 3. Strict TypeScript typecheck across frontend + backend
npm.cmd run lint

# 4. Production bundle build
npm.cmd run build

# 5. Launch live backend + openGauss cluster (Docker)
docker compose -f docker-compose.opengauss.yml up --build
```

---

## 5. Architectural Honesty & Security Guarantees

1. **Zero Secret Leakage:** No API keys or `JWT_SECRET` are prefixed with `VITE_` or bundled into `dist/`.
2. **Zero Fake AI Replies:** When both `HUAWEI_MAAS_API_KEY` and `GEMINI_API_KEY` are unset, `/api/ai/chat` returns an honest HTTP `503 AI_NOT_CONFIGURED`.
3. **Truthful Engine Reporting:** `/api/health` and `/api/huawei/architecture` explicitly report `"huawei-opengauss"` only when connected to a real openGauss instance and `"embedded-sqlite-opengauss-mirror"` otherwise.
4. **Non-PII AI Guardrail:** `validateAiPayload` strictly strips `email`, `displayName`, and unknown fields before constructing prompts for ModelArts MaaS or Gemini.
5. **SQL Integrity Enforcement:** `POST /api/huawei/verify` executes a live rolled-back transaction confirming invalid Growth Index weights (`40+40+40+40=160`), invalid compensation enums (`unpaid_exposure`), and dangling foreign keys (`ZZ`) are rejected.
