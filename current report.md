# KUZAVANE — Current Progress Report

**Project:** KUZAVANE (*KUZA* = Growth · *VANE* = Direction) — **GROW WITH DIRECTION.**  
**Tagline:** *Learn. Connect. Grow. Earn.*  
**Former Project Name:** CARBON (preserved in historical ADRs, SQL comments, and competition presentation deliverables)  
**Competition:** Huawei ICT Competition (Team ArkOn)  
**Repository:** `https://github.com/jeiso-n/carbon` (Private — pending manual GitHub rename to `kuzavane`)  
**Local Project Folder:** `D:\Projects\carbon` (pending manual rename to `D:\Projects\kuzavane` after closing IDE/file handles)  
**Last Updated:** 2026-12-10  
**Active Milestone:** Milestone 2.0 — Project-Wide Rebrand to Kuzavane, Figma UI Integration, KV Brand Identity & Secure Server-Side AI Coach (Builder Implementation Complete; Awaiting ChatGPT Independent Review)

---

## 1. Project Rename Summary (CARBON → KUZAVANE)

Completed a full, code-level and user-facing rebrand from **CARBON** to **KUZAVANE** while preserving backward compatibility and historical accuracy:

- **Identity & Metadata:** Updated `index.html` (`<title>`, meta description, Open Graph & Twitter card metadata, KV favicon), `package.json` (`kuzavane-app`), `.env.example`, `README.md`, `docs/product-brief.md`, `docs/architecture.md`, `docs/implementation-plan.md`, and created `docs/decisions/ADR-003-kuzavane-rebrand-figma-ai.md`.
- **Core Codebase Identifiers:**
  - `src/types/carbon.ts` → `src/types/kuzavane.ts` (`KuzavaneState`, `KuzavaneProfile`, `KuzavaneFieldDefinition`, `ThemeMode`, `AiChatMessage`, etc.)
  - `src/lib/carbonEngine.ts` → `src/lib/kuzavaneEngine.ts`
  - `src/context/CarbonContext.tsx` → `src/context/KuzavaneContext.tsx` (`KuzavaneProvider`, `useKuzavane`)
  - `src/components/CarbonLogo.tsx` → `src/components/KuzavaneLogo.tsx`
  - `src/data/fieldsData.ts`: `CARBON_FIELDS` → `KUZAVANE_FIELDS`
  - `src/data/seedData.ts`: `createInitialKuzavaneState`, hub node `node-kuzavane`
  - `src/lib/__tests__/carbonEngine.test.ts` → `src/lib/__tests__/kuzavaneEngine.test.ts`
- **Safe `localStorage` Migration:** Migrated storage key to `kuzavane_state_v1` with automatic one-time fallback hydration from `LEGACY_CARBON_STORAGE_KEY` (`carbon_prototype_state_v2`) so returning users keep all completed lessons, challenges, XP, saved niches, connections, and outcome logs without data loss (verified by automated unit test).
- **Zero Residual Product Branding:** Source scan confirmed `0` unintended user-facing `CARBON` strings remain across `src/` (only the `LEGACY_CARBON_STORAGE_KEY` migration reference in `KuzavaneContext.tsx`).
- **Historical & External Integrity Preserved:** Existing Huawei openGauss SQL migrations (`database/opengauss/001` & `002`), `ADR-001` / `ADR-002`, competition deck deliverables in `presentation/`, and user-supplied source archives (`brand_logo.jpg`, `kuzavane.zip`) remain intact.

---

## 2. Figma UI Integration Summary

Inspected the extracted `kuzavane.zip` Figma Make export and integrated its complete visual design language into Kuzavane's real application architecture without using Figma's placeholder Nigeria/Jordan Davis data:

- **Design Tokens & Light/Dark Editorial Theme (`src/index.css`):** Implemented exact Figma tokens (`--bg: #f5f5f1`, `--surface: #ffffff`, `--sidebar: #eeeee9`, `--primary: #5664cb`, `--lime: #c9ed72`, `--coral: #f18a65`, `--dark-card: #171916`, and `[data-theme="dark"]` `#121310` canvas), `Manrope` + `DM Sans` typography, cross-browser hidden scrollbars (with working wheel/touch/keyboard scroll), and `@layer components` `.kz-*` styling so Tailwind v4 responsive utilities (`lg:hidden`, etc.) apply cleanly.
- **Redesigned Application Screens (All Connected to Real State):**
  - **Welcome / Landing (`WelcomeIntroView.tsx`):** Figma hero, orbit visual cards, 3 brand pillars, verified Ugandan/international examples, light/dark toggle, `Start your journey` and `Skip to Demo Profile`.
  - **Personalized Onboarding (`OnboardingFlow.tsx`):** Figma 2-column dark-aside split layout integrated with all 7 Uganda-first onboarding steps, searchable country picker, Entertainment subfields, `useLayoutEffect` scroll-to-top reset on Back/Continue, and preserved answers.
  - **App Shell & Navigation (`App.tsx`, `Sidebar.tsx`):** 252px desktop rail with Current Journey card, profile footer, sticky `z-30` editorial header, mobile slide-out drawer, mobile bottom bar, and toast notifications.
  - **Home Dashboard (`MyGrowthView.tsx`):** Dark indigo/lime Focus Card, 8-stage horizontal journey stepper, platform switcher, verified success stories, opportunities, and people preview.
  - **Learn (`LearnView.tsx`, `LearningRoadmap.tsx`, `InteractiveActivityCard.tsx`):** Dark roadmap summary + connected 8-stage vertical roadmap + 6 field/platform-personalized interactive challenge types + practical reflections + Level 5 green/red flags + Level 6 equipment-matched tools + expandable lesson notes + direct **"Ask AI Tutor"** deep-link.
  - **Discover (`DiscoverHubView.tsx`):** Unified Figma filter-pill hub combining `MyPlatformsView`, `NicheDiscoveryView`, and `SuccessStoriesView`.
  - **Connections (`FindExpertsView.tsx`):** Dark Connections Hub banner unifying `DiscoverView` (People), `OpportunitiesView`, `WorkspaceView`, and `EcosystemNetwork`.
  - **My Progress (`AnalyticsView.tsx`):** Dark Progress Hero, XP & stage metrics, skill meters, milestones, Manual Business Outcome Logger, Provisional Growth Index (35/25/20/20 weights), and Demo Attention vs. Business comparison.
  - **Profile & Settings (`ProfileSettingsView.tsx`):** Editable country, field, platform, goals, equipment, light/dark theme toggle, KV brand emblem download, and session controls.

---

## 3. Brand Asset Implementation

Visually inspected `brand_logo.jpg` (white geometric upward-arrow KV monogram on midnight navy `#0D1526`) and derived production assets directly from the supplied artwork without altering its geometry:

- `public/kuzavane-logo.jpg` — verbatim archival copy of `brand_logo.jpg`.
- `public/kuzavane-favicon.png` — 512×512 crisp square KV emblem for favicon and OG/Twitter previews.
- `public/kuzavane-mark-light.png` — 512×512 transparent deep-navy KV mark derived from `brand_logo.jpg` for light surfaces.
- `public/kuzavane-mark-dark.png` — 512×512 transparent off-white KV mark derived from `brand_logo.jpg` for dark surfaces and dark-aside banners.
- `src/components/KuzavaneLogo.tsx` — unified brand component automatically switching between light/dark marks, solid emblem badge mode, and crisp `KUZAVANE` wordmark across Welcome, Onboarding, Sidebar, Mobile Header, and Profile.

---

## 4. AI Functionality Implemented & Actual Connection Status

Implemented a genuine, secure, server-side AI integration powered by the existing `@google/genai` SDK (`gemini-2.5-flash` default via `GEMINI_MODEL`):

- **Server-Side Implementation (`server/aiService.ts`, `server/index.ts`, `vite.config.ts`):**
  - Endpoints: `GET /api/ai/status` and `POST /api/ai/chat`, mounted both in Vite dev middleware (`npm run dev`) and standalone production Express server (`npm run start`).
  - Strict payload validation (`mode`, `message` length bounds, `history` bounds) and non-PII learner context whitelisting (strips `email`, `phone`, `displayName`, `password`, etc. before constructing prompts).
  - System guardrails enforce realistic country/platform guidance, clear AI labeling, and explicit prohibition of income or monetization guarantees.
  - Zero API keys or credentials bundled into client JavaScript (`dist/assets/*.js` verified free of secrets; only a UI text note mentioning the server env var name `GEMINI_API_KEY`).
- **Frontend Experience (`src/lib/aiClient.ts`, `src/components/AiCoachView.tsx`):**
  - **Feature 1 — Kuzavane AI Coach (`coach`):** Platform mechanics, country monetization paths, policies, and practical next steps.
  - **Feature 2 — Personalized Skill & Niche Guidance (`niche_guidance`):** Context-aware positioning suggestions grounded in country, selected platforms, field, skills, face/faceless preference, and smartphone-first gear.
  - **Feature 3 — Contextual Lesson Support (`lesson_help`):** Accessible directly from any lesson via **"Ask AI Tutor"** for simplified explanations, examples, and exercises.
  - Clearly labels AI-generated responses and displays loading/error states cleanly.
- **Actual Connection Status (Honest Disclosure):**
  - **`GEMINI_API_KEY` is NOT currently configured in this local environment** (no `.env` file present).
  - As designed, `/api/ai/status` honestly reports `{ configured: false }`, and `POST /api/ai/chat` returns HTTP `503` (`AI_NOT_CONFIGURED`) with a clear user-facing configuration notice—**no fake or simulated AI replies are generated**, and the rest of Kuzavane continues working normally.
  - To enable live Gemini responses locally: copy `.env.example` to `.env`, set `GEMINI_API_KEY`, and restart `npm run dev` or `npm run start`.

---

## 5. Preserved Existing Features & Examples

All core CARBON product work was preserved and wired into the redesigned Kuzavane interface:

- **Uganda-First Country-Aware Onboarding:** Uganda default (`UG`), searchable country selector, 7 supported platforms (`YouTube`, `TikTok`, `Instagram`, `Facebook`, `LinkedIn`, `X`, `Pinterest`), country-specific monetization eligibility, direct vs. indirect income explanations, face vs. faceless preferences, smartphone-first equipment selection, and `Skip to Demo Profile`.
- **Unified 8-Field Taxonomy (incl. Entertainment):** `Entertainment` (`Music`, `Comedy`, `Dance`, `Gaming`, `Film/Video`, `Events`, etc.) plus Software/Tech, Skilled Trades, Retail/Products, Agriculture, Education, Design/Creative, and Business Services.
- **Verified Public Examples & Illustrative Samples:** Preserved **Kasuku**, **Rico Animations**, **Omulimi Nomulunzi**, **Fireship**, Kenyan/regional examples, source URLs, media headers, and strict badge separation between **Verified Public Example** and **Illustrative Sample**.
- **Full Curriculum & Interactive Learning:** Complete 8-level YouTube journey, all 7 platform guides, policy green/red flags, equipment-matched beginner tools, connected 8-stage interactive roadmap, 6 personalized activity types, XP persistence, practical assignments, and milestones.
- **All Functional Modules Accessible:** Home, Learn, Discover (Platforms, Niche Discovery, Success Stories), Connections (People, Opportunities, Workspace, Ecosystem Network), My Progress (Outcome Logger + Provisional Growth Index), AI Coach, and Profile & Settings.
- **Prepared Database Schema Untouched:** `database/opengauss/001_initial_schema.sql` and `002_education_monetization_expansion.sql` remain intact (not yet connected to a live openGauss server; honestly labeled as prototype local persistence).

---

## 6. Changed & Created Files (Milestone 2.0)

- **Created (13 files):**
  - `public/kuzavane-favicon.png`, `public/kuzavane-logo.jpg`, `public/kuzavane-mark-dark.png`, `public/kuzavane-mark-light.png`
  - `server/aiService.ts`, `server/index.ts`, `server/__tests__/aiService.test.ts`
  - `src/components/AiCoachView.tsx`, `src/components/DiscoverHubView.tsx`, `src/components/KuzavaneLogo.tsx`
  - `src/lib/aiClient.ts`
  - `docs/decisions/ADR-003-kuzavane-rebrand-figma-ai.md`
- **Renamed (4 files):**
  - `src/types/carbon.ts` → `src/types/kuzavane.ts`
  - `src/lib/carbonEngine.ts` → `src/lib/kuzavaneEngine.ts`
  - `src/context/CarbonContext.tsx` → `src/context/KuzavaneContext.tsx`
  - `src/lib/__tests__/carbonEngine.test.ts` → `src/lib/__tests__/kuzavaneEngine.test.ts`
- **Deleted (1 superseded file):**
  - `src/components/CarbonLogo.tsx`
- **Modified (36 files):**
  - Config & Metadata: `.env.example`, `.gitignore`, `index.html`, `package.json`, `vite.config.ts`
  - Styles & Shell: `src/index.css`, `src/App.tsx`, `src/components/Sidebar.tsx`
  - Data Modules: `src/data/curriculumData.ts`, `src/data/fieldsData.ts`, `src/data/interactiveActivitiesData.ts`, `src/data/monetizationData.ts`, `src/data/seedData.ts`, `src/data/successStoriesData.ts`
  - UI Views & Components: `src/components/WelcomeIntroView.tsx`, `src/components/OnboardingFlow.tsx`, `src/components/MyGrowthView.tsx`, `src/components/LearnView.tsx`, `src/components/LearningRoadmap.tsx`, `src/components/InteractiveActivityCard.tsx`, `src/components/MyPlatformsView.tsx`, `src/components/NicheDiscoveryView.tsx`, `src/components/SuccessStoriesView.tsx`, `src/components/FindExpertsView.tsx`, `src/components/DiscoverView.tsx`, `src/components/OpportunitiesView.tsx`, `src/components/WorkspaceView.tsx`, `src/components/EcosystemNetwork.tsx`, `src/components/AnalyticsView.tsx`, `src/components/ProfileSettingsView.tsx`, `src/components/StoryMediaHeader.tsx`, `src/components/PlatformIcon.tsx`, `src/components/Avatar.tsx`
  - Documentation: `README.md`, `docs/product-brief.md`, `docs/architecture.md`, `docs/implementation-plan.md`, `current report.md`
- **Preserved Untouched:** `brand_logo.jpg`, `kuzavane.zip`, `presentation/*`, `database/opengauss/*`, `docs/decisions/ADR-001*`, `docs/decisions/ADR-002*`.

---

## 7. Test Commands & Actual Results

| Check | Command / Tool | Status | Actual Result |
| :--- | :--- | :--- | :--- |
| Automated Unit Tests | `npm test` (`tsx --test src/lib/__tests__/kuzavaneEngine.test.ts server/__tests__/aiService.test.ts`) | **PASS** | `15/15` tests passed across 2 suites (`0` failed, `548ms`), covering Uganda monetization, Entertainment field, personalized roadmap activities, legacy `carbon_prototype_state_v2` migration, AI PII stripping, and honest `503` unconfigured behavior |
| TypeScript Typecheck | `npm run lint` (`tsc --noEmit`) | **PASS** | `0` errors |
| Production Build | `npm run build` (`vite build`) | **PASS** | Clean build in `1.35s` (`dist/index.html`, `48.80 kB` CSS, `654.06 kB` JS) |
| Bundle Secret Scan | `Select-String dist\assets\*.js GEMINI_API_KEY` | **PASS** | `0` bundled secrets or env lookups (single match is UI help text in `AiCoachView.tsx` mentioning `.env` setup) |
| Source Brand Scan | Case-sensitive `CARBON` scan across `src/` (excl. tests) | **PASS** | `0` user-facing hits (only 4 migration references to `LEGACY_CARBON_STORAGE_KEY` in `KuzavaneContext.tsx`) |
| Full-Journey Browser QA | Chrome DevTools (`http://localhost:3000/`, desktop `1440×900` + mobile `390×844`) | **PASS** | `9/9` journeys passed: Welcome light/dark KV logo swap, 7-step Uganda-default onboarding + Entertainment selection + Back/Continue `scrollY === 0`, Home dashboard, Learn roadmap + Stage 2 Entertainment challenge (`85 → 130 XP`), AI Coach Lesson Support + honest HTTP `503` notice, Discover/Connections/Progress/Profile navigation, `390×844` mobile layout (`0` horizontal overflow, hidden scrollbars), `0` console errors |
| Post-Polish Desktop Spot-Check | Chrome DevTools (`1440×900` after `@layer components` & `z-30` fixes) | **PASS** | Mobile menu & sidebar close buttons confirmed hidden (`display: none`) on desktop; sticky `z-30` header confirmed cleanly above scrolled Stage 2 roadmap card (`headerIsOnTop: true`); `0` console errors |

---

## 8. Known Limitations & Outstanding Work

1. **Live Gemini API Key Not Configured Locally:** `GEMINI_API_KEY` is absent in this environment, so live LLM replies have not yet been end-to-end invoked against Google's Gemini API; the server-side validation, PII sanitization, status endpoint, and HTTP `503` fallback are verified.
2. **Prototype Local Persistence (No Live openGauss Backend Yet):** User progress, profiles, applications, and outcome logs persist in browser `localStorage` (`kuzavane_state_v1`). Live Huawei openGauss persistence (`001` + `002`) and real authentication are planned for the next backend milestone.
3. **No Live Social OAuth / Platform API Integrations:** Analytics channel states remain honestly labeled as `Demo data` / `Not connected`.
4. **GitHub Repository & Local Folder Rename Pending Manual Action:** See Section 11 below (`gh` CLI is not installed locally, and the active Windows workspace holds handles on `D:\Projects\carbon`).
5. **Vite Production Bundle Chunk Size Advisory:** Main client bundle is `654.06 kB` (`174.57 kB` gzipped); route-level lazy loading (`React.lazy`) can split this further in a future optimization pass.
6. **Third-Party Creator Media Rights:** Supplied creator images remain prototype demonstration assets; confirm commercial clearance before public launch.

---

## 9. Git Branch & Working-Tree Status

- **Branch:** `main` tracking `origin/main`
- **Tracked Working Tree:** Clean after pushing implementation commit `9fd8b3f` (only this `current report.md` update is being committed next).
- **Untracked Preserved Source Files (intentionally kept untouched on disk, not deleted):**
  - `brand_logo.jpg` (source KV logo; archival copy committed at `public/kuzavane-logo.jpg`)
  - `kuzavane.zip` (raw Figma Make source export archive)

---

## 10. Commit Hash & GitHub Push Verification

- **Implementation Commit:** `9fd8b3f41b369338478bb24c1adb59b24499425a` (`9fd8b3f`)  
  `feat(kuzavane): rebrand to Kuzavane, integrate Figma UI, KV logo, and server-side AI Coach` (54 files changed)
- **Push Verification:** Pushed to private remote `origin/main` (`https://github.com/jeiso-n/carbon.git`). Verified `git ls-remote origin refs/heads/main` returned `9fd8b3f41b369338478bb24c1adb59b24499425a`.
- **Report Commit:** Immediately follows `9fd8b3f` on `main` and pushed to `origin/main` (private visibility preserved; no force-push).

---

## 11. Final Local Project Folder & Repository URL

- **Current Local Project Folder:** `D:\Projects\carbon`
  - *Why not renamed automatically:* The active IDE workspace and Windows file handles are mounted on `D:\Projects\carbon`. Renaming while open risks handle locks or workspace disruption.
  - *Safe Manual Step (after closing IDE & PowerPoint):*
    ```powershell
    Rename-Item -Path "D:\Projects\carbon" -NewName "kuzavane"
    ```
- **Current Private GitHub Repository URL:** `https://github.com/jeiso-n/carbon` (Private)
  - *Why not renamed automatically:* `gh` CLI is not installed on this machine, so remote repository settings were left untouched rather than risking a broken remote or visibility change.
  - *Safe Manual Steps:*
    1. On GitHub (`https://github.com/jeiso-n/carbon/settings`), rename the repository from `carbon` to `kuzavane` (**keep Private**).
    2. Update the local remote and verify:
       ```powershell
       git remote set-url origin https://github.com/jeiso-n/kuzavane.git
       git remote -v
       ```

---

## 12. Next Recommended Milestone

**Milestone 2.1 — Live Gemini Verification, Repository/Folder Finalization & Backend Persistence (Huawei openGauss)**

1. Configure a valid server-side `GEMINI_API_KEY` in local `.env` and run live end-to-end verification of AI Coach, Skill & Niche Guidance, and Lesson Support responses.
2. Complete the 2-step manual rename (`carbon` → `kuzavane`) on GitHub (keeping it Private) and rename `D:\Projects\carbon` → `D:\Projects\kuzavane`.
3. Connect `server/index.ts` to Huawei openGauss using the prepared `001` and `002` SQL migrations with session authentication, replacing browser-only persistence for multi-device learner progress.
4. Optionally update the competition PowerPoint (`presentation/`) to Kuzavane branding once ChatGPT approves Milestone 2.0.

---

## Historical Milestone Summary (Retained)

- **Milestone 1.8:** Editable 15-slide Team ArkOn Huawei ICT Competition presentation (`presentation/CARBON_ArkOn_Huawei_ICT_Competition.pptx`, `.pdf`, `CARBON_Presentation_Notes.md`).
- **Milestone 1.7:** Hidden scrollbars, onboarding scroll-to-top fix, Entertainment field, refined core messaging, connected winding roadmap & 6 personalized interactive challenge types.
- **Milestone 1.6:** Introduction screen, 7-step Uganda-first onboarding, verified public examples (Kasuku, Rico Animations, Omulimi Nomulunzi, Fireship), and openGauss SQL migrations (`001` + `002`).
