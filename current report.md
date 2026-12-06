# CARBON — Current Progress Report

**Project:** CARBON — *Build it. Show it. Grow it.*  
**Competition:** Huawei ICT Competition  
**Repository:** `https://github.com/jeiso-n/carbon`  
**Last Updated:** 2026-12-06  
**Active Milestone:** Milestone 1.5 — Education-First Product Reorientation (Completed & Verified)

---

## 1. Implementation Progress Summary

CARBON has been fully reoriented into an **education-first social media and digital business growth platform**, while preserving expert hiring, structured collaboration, and the interactive Ecosystem Network as optional supporting features under **Find Experts**.

### Delivered in Prototype v2 (Education-First Reorientation)
1. **6-Step Personalized Onboarding (`src/components/OnboardingFlow.tsx`):**
   - Step 1: Country selection (Uganda default; 20 searchable countries).
   - Step 2: Primary platform choice across all 7 platforms (`YouTube`, `TikTok`, `Instagram`, `Facebook`, `LinkedIn`, `X`, `Pinterest`).
   - Step 3: Immediate country-specific Direct vs. Indirect monetization breakdown with official policy sources.
   - Step 4: Progressive learner background, real-world goals, and dynamic LinkedIn professional questions.
   - Step 5: Face vs. Faceless preference + smartphone-first equipment checklist.
   - Step 6: Generated personalized learning path summary + **Skip to Demo Profile** option on entry.
2. **8-Item Education-First Application Shell (`src/App.tsx`, `src/components/Sidebar.tsx`):**
   - Navigation: `My Growth`, `Learn`, `Discover Your Niche`, `Success Stories`, `My Platforms`, `Progress & Analytics`, `Find Experts`, `Profile & Settings`.
   - Single-row Top Bar with **Continue learning** as the primary CTA (jumping straight to the learner's next lesson).
3. **Personalized `My Growth` Dashboard (`src/components/MyGrowthView.tsx`):**
   - Multi-platform switcher + "Add another platform" control preserving all prior lesson/assignment progress.
   - Country monetization reality card, learning level progress bar, next lesson & practical assignment shortcuts, saved niche direction, prioritized local stories, and honest account link status.
4. **Structured `Learn` Curriculum (`src/components/LearnView.tsx`, `src/data/curriculumData.ts`):**
   - Complete **8-Level YouTube Journey** (Fundamentals → Country Monetization → Niche → Setup → Policy Green/Red Flags + official policy links → Face vs. Faceless tracks + dynamic equipment-matched `Free`/`Freemium`/`Paid` tools → Audience Growth & Retention → Business Expansion) with interactive checklists and saved practical assignments.
   - Structured 11-dimension platform orientation guides + starter levels and practical assignments for TikTok, Instagram, Facebook, LinkedIn, X, and Pinterest.
5. **Country-Honest Monetization Registry (`src/data/monetizationData.ts`, `src/components/MyPlatformsView.tsx`):**
   - Verified policy-referenced records (verified `2026-12-05`) for **Uganda, Kenya, Rwanda, Nigeria, United Kingdom, and United States** across all 7 platforms.
   - Unverified countries honestly display **`Needs verification`** with links to official platform help centers.
   - Honest OAuth/demo account linking disclosures (`Not connected`, `Connection available`, `Connection planned`, `Demo data`) with zero password collection and zero scraping.
6. **Interactive Niche Workshop & Real Success Stories (`src/components/NicheDiscoveryView.tsx`, `src/components/SuccessStoriesView.tsx`):**
   - Live niche generator derived from user skills/passions/teaching inputs + custom niche entry + 6-point honest reality check.
   - Country- and platform-prioritized stories strictly separating **`Verified Public Example`** (clickable Ugandan/regional/international channels with zero fabricated metrics) from **`Illustrative Sample`**.
7. **Manual Business Outcome Logging & Analytics (`src/components/AnalyticsView.tsx`):**
   - Added learning consistency summary and interactive manual real-world outcome logger (link clicks, inquiries, leads, sales) persisted in `localStorage`.
   - Retained separated Attention vs. Business metrics, provisional `35/25/20/20` CARBON Growth Index, and `"Not enough data yet"` preview toggle.
8. **Supporting `Find Experts` Hub (`src/components/FindExpertsView.tsx`, `src/components/DiscoverView.tsx`, `src/components/EcosystemNetwork.tsx`):**
   - DIY-first banner clarifying learning is always free and hiring is strictly optional.
   - Tabs: **Discover Experts** (with optional service rates), **Briefs & Opportunities**, **Active Workspace**, and **Ecosystem Network (Optional)**.
9. **Huawei openGauss Expansion (`database/opengauss/002_education_monetization_expansion.sql`):**
   - Non-destructive 13-table SQL migration (`DBCOMPATIBILITY = 'PG'`) extending `001_initial_schema.sql`.
   - *Honest status:* No live Huawei openGauss instance is connected in this browser prototype sandbox; SQL migrations `001` and `002` are ready for Milestone 2 backend deployment.

---

## 2. Key Files Created, Updated, and Removed

- **Created:**
  - `src/data/monetizationData.ts`
  - `src/data/curriculumData.ts`
  - `src/data/successStoriesData.ts`
  - `src/components/PlatformIcon.tsx`
  - `src/components/OnboardingFlow.tsx`
  - `src/components/MyGrowthView.tsx`
  - `src/components/LearnView.tsx`
  - `src/components/NicheDiscoveryView.tsx`
  - `src/components/SuccessStoriesView.tsx`
  - `src/components/MyPlatformsView.tsx`
  - `src/components/FindExpertsView.tsx`
  - `src/components/ProfileSettingsView.tsx`
  - `database/opengauss/002_education_monetization_expansion.sql`
  - `docs/decisions/ADR-002-education-first-reorientation.md`
- **Updated:**
  - `src/types/carbon.ts`, `src/lib/carbonEngine.ts`, `src/data/seedData.ts`, `src/context/CarbonContext.tsx`
  - `src/App.tsx`, `src/components/Sidebar.tsx`, `src/components/AnalyticsView.tsx`, `src/components/DiscoverView.tsx`, `src/components/EcosystemNetwork.tsx`
  - `src/lib/__tests__/carbonEngine.test.ts`
  - `README.md`, `docs/product-brief.md`, `docs/implementation-plan.md`, `docs/architecture.md`, `docs/data-model.md`, `current report.md`
- **Removed (replaced by reoriented views):**
  - `src/components/OverviewView.tsx`, `src/components/LearningHubView.tsx`, `src/components/ProgressionView.tsx`

---

## 3. Verification & Build Status

| Check | Command / Tool | Status | Result |
| :--- | :--- | :--- | :--- |
| Automated Unit Tests | `npm test` (`tsx --test src/lib/__tests__/carbonEngine.test.ts`) | **PASS** | `8/8` passing (`0` failed) |
| TypeScript Strict Check | `npm run lint` (`tsc --noEmit`) | **PASS** | `0` errors |
| Production Bundle Build | `npm run build` (`vite build`) | **PASS** | Compiled cleanly |

---

## 4. Remaining Issues & Environment Boundaries

1. **GitHub Push Boundary (AI Studio Sandbox):** This container workspace (`/app/applet`) does not contain a `.git` directory (`git status` returns `not a git repository`). No commit SHA or remote push is claimed. Sync these files to `https://github.com/jeiso-n/carbon` via Google AI Studio's authorized GitHub sync control or a local git checkout using the proposed commit message:
   - `feat(product): reorient CARBON around personalized social media education and monetization`
2. **Huawei openGauss Connection:** Live database connectivity is not available inside this frontend sandbox; migrations `001` and `002` await Milestone 2 backend provisioning.
3. **External OAuth Analytics:** Channel metrics remain labeled `Demo data` until official read-only OAuth 2.0 apps (YouTube Data/Analytics API, LinkedIn, etc.) are configured in Milestone 3.

---

## 5. Next Milestone (Milestone 2)

1. Provision a live **Huawei openGauss** database instance (`DBCOMPATIBILITY = 'PG'`) and apply `001_initial_schema.sql` followed by `002_education_monetization_expansion.sql`.
2. Build a Node.js/Express API layer with authenticated user accounts persisting onboarding profiles, lesson completions, assignment submissions, and manual business outcome logs directly to openGauss.
3. Expand verified country monetization records beyond the initial 6 verified countries (`UG`, `KE`, `RW`, `NG`, `GB`, `US`) as regional pilot testing progresses.
