# KUZAVANE — Current Progress Report

**Project:** KUZAVANE (*KUZA* = Growth · *VANE* = Direction) — **GROW WITH DIRECTION.**  
**Tagline:** *Learn. Connect. Grow. Earn.*  
**Former Project Name:** CARBON (preserved in historical ADRs, SQL comments, and migration fallbacks)  
**Repository:** `https://github.com/jeiso-n/carbon` (Private — pending manual GitHub rename to `kuzavane`)  
**Local Project Folder:** `D:\Projects\kuzavane`  
**Last Updated:** 2026-12-11  
**Active Milestone:** Milestone 2.1 — Phase 2 Global Product Polish, Streamlined 7-Step Onboarding, Participation Pathways, Brand Color Consistency (`#20221D` / `#F2F3ED`), and Viany AI Coach Integration (Builder Implementation Complete; Awaiting ChatGPT Independent Review)

---

## 1. Milestone 2.1 — Approved Product Decisions Implemented

### A. Streamlined 7-Step Onboarding (`ONE SCREEN = ONE CLEAR MESSAGE + ONE DECISION`)
Rebuilt [OnboardingFlow.tsx](file:///d:/Projects/kuzavane/src/components/OnboardingFlow.tsx) in the approved 7-step order:
1. **Step 1 — Country & Optional Name:** No preselected country (`Continue` stays disabled until a country is chosen); optional blank name field (never prefilled with Kato Ssemwogerere); inclusive headline (*"Where in the world are you based?"*).
2. **Step 2 — Starting Platform:** Focused single-platform decision with clean, equal-weight platform cards.
3. **Step 3 — Field & Primary Goal:** Field selection with progressive disclosure of subfield pills + primary goal selection. Removed the 3 Yes/No experience toggles and all 4 free-text registration inputs.
4. **Step 4 — Platform Monetization Reality:** Replaced the two-card essay layout with a single focused status card displaying country-specific availability, concise 2-sentence explanation, and **1** official policy link. Removed `Supported features`, detailed revenue-sharing prose, and the entire `Indirect Income` section from onboarding.
5. **Step 5 — Different Ways People Use {Platform}:** Simplified cards to scannable 3-part summaries (`Who` · `Approach` · `Lesson`) preserving **Kasuku (Kasuku Live)**, **Rico Animations**, and **Omulimi Nomulunzi**, while retaining full story metadata in [successStoriesData.ts](file:///d:/Projects/kuzavane/src/data/successStoriesData.ts) for Discover → Stories.
6. **Step 6 — Participation Pathways:** Added three distinct pathways (`Create yourself`, `Work with a creator`, `Manage & coordinate creators`). Camera/face/faceless preference toggle renders **only** when `Create yourself` is selected. Removed the 8-item equipment checklist from onboarding. No marketplace, payments, or hiring flows added.
7. **Step 7 — Personalized Roadmap:** Concise dark summary card showing country, platform, pathway, starting stage, and first task, plus an introduction to **Viany**. Removed starter tool grid and editing disclaimer.

### B. Global Product Presentation & Fresh vs. Demo State Separation
- Eliminated `"Uganda demo"` labels across [WelcomeIntroView.tsx](file:///d:/Projects/kuzavane/src/components/WelcomeIntroView.tsx), [ProfileSettingsView.tsx](file:///d:/Projects/kuzavane/src/components/ProfileSettingsView.tsx), and [KuzavaneContext.tsx](file:///d:/Projects/kuzavane/src/context/KuzavaneContext.tsx) — standardized on **`Skip to Demo`**, **`Reset demo data`**, and country-neutral toasts (`Demo profile loaded`, `Demo data reset`).
- Separated `EMPTY_ONBOARDING_DRAFT` (blank `displayName: ''`, `countryCode: ''`) from `DEFAULT_DEMO_ONBOARDING` in [seedData.ts](file:///d:/Projects/kuzavane/src/data/seedData.ts) so fresh onboarding never inherits Kato Ssemwogerere's Uganda demo profile, while explicit `"Skip to Demo"` continues loading the full demo dataset.
- Fixed empty-name handling in [MyGrowthView.tsx](file:///d:/Projects/kuzavane/src/components/MyGrowthView.tsx) (`Welcome back —`), [Sidebar.tsx](file:///d:/Projects/kuzavane/src/components/Sidebar.tsx) (`ME` / `My Profile`), and [ProfileSettingsView.tsx](file:///d:/Projects/kuzavane/src/components/ProfileSettingsView.tsx).

### C. Brand Color Consistency (`#5664CB` Indigo Family Eliminated)
- Replaced `#5664CB` and its entire indigo family across [index.css](file:///d:/Projects/kuzavane/src/index.css) and all hardcoded JSX usages ([WelcomeIntroView.tsx](file:///d:/Projects/kuzavane/src/components/WelcomeIntroView.tsx), [AnalyticsView.tsx](file:///d:/Projects/kuzavane/src/components/AnalyticsView.tsx), [LearnView.tsx](file:///d:/Projects/kuzavane/src/components/LearnView.tsx), [ProfileSettingsView.tsx](file:///d:/Projects/kuzavane/src/components/ProfileSettingsView.tsx)).
- Implemented accessible semantic tokens for both themes:
  - **Light mode:** Primary buttons `#20221D` (`--primary`) with `#FFFFFF` (`--primary-ink`), hover `#2F332B`, soft selection `#ECECE6`.
  - **Dark mode:** Primary buttons `#F2F3ED` (`--primary`) with `#151613` (`--primary-ink`), hover `#C9ED72` (lime), soft selection `rgba(201, 237, 114, 0.12)`.
- Updated all `background: var(--primary)` badges, pills, avatars, and chat bubbles across `Avatar.tsx`, `Sidebar.tsx`, `MyGrowthView.tsx`, `LearnView.tsx`, `AiCoachView.tsx`, `ProfileSettingsView.tsx`, and `OnboardingFlow.tsx` to use `color: var(--primary-ink)` for WCAG AAA contrast in both themes.
- Updated `.kz-hero-glow`, `.kz-focus-art`, `.kz-connection-banner`, and `.kz-profile-cover` gradients to charcoal-olive + lime.

### D. Viany AI Coach Integration
- Branded the existing AI Coach UI as **Viany** across [App.tsx](file:///d:/Projects/kuzavane/src/App.tsx), [Sidebar.tsx](file:///d:/Projects/kuzavane/src/components/Sidebar.tsx), [MyGrowthView.tsx](file:///d:/Projects/kuzavane/src/components/MyGrowthView.tsx), [LearnView.tsx](file:///d:/Projects/kuzavane/src/components/LearnView.tsx), [WelcomeIntroView.tsx](file:///d:/Projects/kuzavane/src/components/WelcomeIntroView.tsx), [AiCoachView.tsx](file:///d:/Projects/kuzavane/src/components/AiCoachView.tsx), [aiClient.ts](file:///d:/Projects/kuzavane/src/lib/aiClient.ts), and [aiService.ts](file:///d:/Projects/kuzavane/server/aiService.ts) (no backend rebuild or new API introduced).
- Passed `participationPathway` through the existing non-PII context whitelist, displayed it in Viany's context card, and added pathway-tailored suggested prompts for `create`, `commission`, and `coordinate`.
- Maintained safe `localStorage` backward compatibility in `hydrateStateFromStorage` ([KuzavaneContext.tsx](file:///d:/Projects/kuzavane/src/context/KuzavaneContext.tsx)) for both `kuzavane_state_v1` and legacy `carbon_prototype_state_v2`.

---

## 2. Changed Files (Milestone 2.1)

- **Modified (19 code & test files + `current report.md`):**
  - Types, State & Data: `src/types/kuzavane.ts`, `src/data/seedData.ts`, `src/data/successStoriesData.ts`, `src/context/KuzavaneContext.tsx`
  - Styles & Shell: `src/index.css`, `src/App.tsx`, `src/components/Sidebar.tsx`, `src/components/Avatar.tsx`
  - Views: `src/components/WelcomeIntroView.tsx`, `src/components/OnboardingFlow.tsx`, `src/components/MyGrowthView.tsx`, `src/components/LearnView.tsx`, `src/components/AnalyticsView.tsx`, `src/components/ProfileSettingsView.tsx`, `src/components/AiCoachView.tsx`
  - AI Context & Server Prompt: `src/lib/aiClient.ts`, `server/aiService.ts`
  - Automated Tests: `src/lib/__tests__/kuzavaneEngine.test.ts`, `server/__tests__/aiService.test.ts`
- **Preserved Untouched:** Existing unstaged workspace changes (`presentation/*`, `brand_logo.jpg`, `kuzavane.zip`) were not modified or staged.

---

## 3. Test Commands & Actual Verification Results

| Check | Command / Tool | Status | Actual Result |
| :--- | :--- | :--- | :--- |
| Automated Unit Tests | `npm test` (`tsx --test src/lib/__tests__/kuzavaneEngine.test.ts server/__tests__/aiService.test.ts`) | **PASS** | `16/16` tests passed across 2 suites (`0` failed, `810ms`), including fresh blank onboarding vs. demo separation, `participationPathway` persistence/migration, and Viany non-PII pathway prompt whitelisting |
| TypeScript Typecheck | `npm run lint` (`tsc --noEmit`) | **PASS** | `0` errors |
| Production Build | `npm run build` (`vite build`) | **PASS** | Clean build in `1.50s` (`dist/index.html`, `49.12 kB` CSS, `650.88 kB` JS) |
| Indigo & Demo String Audit | PowerShell `Select-String` across `src/` & `index.html` | **PASS** | `0` residual `#5664cb` / indigo hexes; `0` residual `"Uganda demo"` labels |
| Full End-to-End Browser QA | Chrome DevTools (`http://localhost:3000/`, `1440×900` & `390×844`) | **PASS** | All checks passed, `0` console errors/warnings: Welcome (`rgb(32, 34, 29)` primary button, `0` indigo DOM elements, `"Skip to Demo"`), all 7 fresh onboarding steps with blank name + required country + progressive subfields + single Step 4 card + concise Kasuku/Rico Step 5 + 3 Step 6 pathways with conditional camera toggle + Viany Step 7, Home `"Welcome back —"`, Viany `"Pathway: Work with a creator"` + tailored prompts, Dark mode (`rgb(242, 243, 237)` button / `rgb(21, 22, 19)` text), `"Reset demo data"`, `"Skip to Demo"` toast `"Demo profile loaded"`, and mobile `390/390` (`0` horizontal overflow) |

---

## 4. Known Limitations & Outstanding Work

1. **Live Gemini API Key Not Configured Locally:** `GEMINI_API_KEY` is absent in local `.env`; `/api/ai/status` honestly reports `{ configured: false }` and `POST /api/ai/chat` returns HTTP `503` without fabricating replies.
2. **Prototype Local Persistence:** Progress persists in browser `localStorage` (`kuzavane_state_v1`); live Huawei openGauss backend (`001` + `002`) remains for a future backend milestone.
3. **GitHub Repository Rename Pending Manual Action:** Remote remains `https://github.com/jeiso-n/carbon.git` (Private) until renamed to `kuzavane` in GitHub Settings.
4. **Optional Future Enhancements (Deferred by Design):** Pathway-specific Learn roadmap reordering, dedicated Learn lessons for YouTube revenue mechanics & indirect income, and inline onboarding Viany helper drawer.

---

## 5. Git Branch, Commit & Push Verification

- **Branch:** `main` tracking `origin/main` (`https://github.com/jeiso-n/carbon.git`, Private)
- **Milestone 2.1 Commit:** Committed and pushed cleanly to `origin/main` (verified via `git rev-parse HEAD` and `git ls-remote origin refs/heads/main`; no force-push).

---

## Historical Milestone Summary (Retained)

- **Milestone 2.0 (`9fd8b3f`):** Full rebrand CARBON → KUZAVANE, Figma UI integration, KV brand assets, and secure server-side Gemini AI Coach.
- **Milestone 1.8:** Editable 15-slide Team ArkOn Huawei ICT Competition presentation.
- **Milestone 1.7:** Hidden scrollbars, onboarding scroll-to-top fix, Entertainment field, refined core messaging, connected winding roadmap & 6 personalized interactive challenge types.
- **Milestone 1.6:** Introduction screen, 7-step onboarding, verified public examples (Kasuku, Rico Animations, Omulimi Nomulunzi, Fireship), and openGauss SQL migrations (`001` + `002`).
