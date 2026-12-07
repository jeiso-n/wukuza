# CARBON — Current Progress Report

**Project:** CARBON — *Build it. Show it. Grow it.*  
**Competition:** Huawei ICT Competition  
**Repository:** `https://github.com/jeiso-n/carbon`  
**Last Updated:** 2026-12-07  
**Active Milestone:** Milestone 1.8 — Team ArkOn Huawei ICT Competition Presentation Package (Completed & Visually Verified)

---

## 1. Implementation Progress Summary

CARBON now pairs its refined core message (*"You have the skill. The world just hasn't discovered it yet."*) with a clean scrollbar-free interface, reliable top-of-page onboarding transitions, a unified **Field / Category** system featuring **Entertainment**, and an original **game-like interactive learning roadmap** powered by field- and platform-personalized challenges.

### Delivered in Milestone 1.8 (Team ArkOn — Huawei ICT Competition Presentation Package)

1. **Editable 15-Slide Competition Deck (`presentation/CARBON_ArkOn_Huawei_ICT_Competition.pptx`):**
   - Built natively in 16:9 widescreen using `python-pptx` styled directly from CARBON's design system (`#0B0E11` canvas, `#12161C` surface, `#22D399` emerald mint, `#38BDF8` cyan, genuine `public/carbon-logo.jpg`).
   - Accurately presents **Team ArkOn** (`Muganzi Joel Jeison` — Team Lead, `Alex Stackkens`, `Buwule Ronald`, Patron `Mr. John Paul`).
   - Embeds 4 genuine 1440×900 live captures from the running CARBON prototype (Welcome screen, Onboarding Step 5 with Entertainment selected, My Growth dashboard, Interactive Winding Roadmap with Entertainment Stage 2 challenge) and references the locally recorded walkthrough video with zero fabricated user-test statistics.
   - Clearly labels **AI Intelligence (Huawei MindSpore & ModelArts)** and **Huawei Cloud Deployment (openGauss, ECS, OBS, APIG, IAM)** as **Proposed Target Architecture**, grounded in official Huawei documentation.
   - Includes a cohesive 4-tier proposed revenue model keeping core education free forever, plus cited macro data only (DataReportal Digital 2025, GSMA Mobile Economy Sub-Saharan Africa, ILO/World Bank).
2. **PDF Export (`presentation/CARBON_ArkOn_Huawei_ICT_Competition.pdf`):**
   - Exported natively via Microsoft PowerPoint (`946 KB`) and visually inspected across all 15 rendered slide previews (`Slide1.PNG`–`Slide15.PNG`) to eliminate text overflow and alignment issues.
3. **Speaker Notes & Q&A Guide (`presentation/CARBON_Presentation_Notes.md`):**
   - Slide-by-slide talking points, timing, suggested presenter rotation across Team ArkOn, and judge Q&A guidance preserving strict technical honesty.

### Delivered in Milestone 1.7 (Learning Experience, Navigation & UI Improvements)

1. **Cross-Browser Hidden Scrollbars (`src/index.css`, `src/components/OnboardingFlow.tsx`):**
   - Hidden visible native scrollbars across Chromium, Firefox, and Safari (`scrollbar-width: none`, `-ms-overflow-style: none`, `::-webkit-scrollbar { display: none }`) on both the root document and nested scroll containers (including the Step 1 country selector) while preserving full mouse-wheel, trackpad, touch, and keyboard scrolling.
2. **Reliable Onboarding & View Scroll-Position Reset (`src/components/OnboardingFlow.tsx`, `src/App.tsx`):**
   - Added `useLayoutEffect` + `requestAnimationFrame` scroll resets on every onboarding step change (both **Back** and **Continue**) and across top-level view transitions, plus nested `countryListRef` scroll reset on Step 1 / country search.
   - All user inputs and selections are preserved when navigating backwards and forwards.
3. **Unified Field System & Entertainment Category (`src/data/fieldsData.ts`, `src/types/carbon.ts`, `src/data/seedData.ts`, `src/data/successStoriesData.ts`, `src/lib/carbonEngine.ts`):**
   - Created a single canonical `CARBON_FIELDS` registry covering 8 fields including **Entertainment** (`Music & musicians`, `Comedy & comedians`, `Dance & performance`, `Gaming & gaming creators`, `Film, video & acting`, `Events & entertainment businesses`, `Other entertainment skills & services`).
   - Integrated field selection, filtering, and recommendations across Onboarding (Step 5 & Step 7), Niche Discovery, Profile & Settings, Success Stories (tagged stories + new Entertainment illustrative pattern), Find Experts (`DiscoverView` + new Entertainment videographer/promo collaborator `Juma Wasswa`), and personalized learning challenges.
4. **Refined Central Message & Reduced Text (`src/components/WelcomeIntroView.tsx`, `src/components/MyGrowthView.tsx`, `src/components/LearnView.tsx`):**
   - Updated the hero to **"You have the skill. The world just hasn't discovered it yet."** with concise supporting copy explaining that content can serve entertainment, education, marketing, and business purposes simultaneously—without requiring fame, influencer status, or filming everything alone.
   - Moved deeper reading notes and platform cheat sheets into optional expandable sections so primary screens stay focused and scannable.
5. **Game-Like Interactive Learning Roadmap & Personalized Activities (`src/components/LearningRoadmap.tsx`, `src/components/InteractiveActivityCard.tsx`, `src/data/interactiveActivitiesData.ts`, `src/components/LearnView.tsx`):**
   - Built an original CARBON connected winding vertical roadmap inspired by vertical path and progression-map patterns, displaying **Completed**, **Current (Next up)**, **Available**, and **Locked** stages, milestone checkpoints, XP tracking, and an optional `Guided / All open` preview toggle.
   - Built 6 interactive challenge types (**Feature Match**, **Audience Match**, **Case Fix / Spot Improvement**, **Content Choice**, **Create or Collaborate**, **Order the Strategy**) with instant feedback and XP rewards, dynamically personalized to the user's selected field (including Entertainment), platform, and goals.

### Previously Delivered (Retained Intact)
- Milestone 1.6 Introduction / Start Screen, 7-step country-first onboarding, universal CARBON brand mark, and 10 verified public examples + illustrative patterns.
- Country-honest monetization registry, Niche Discovery Workshop, Manual Business Outcome Logger, DIY-first Find Experts hub + optional Ecosystem Network.
- Huawei openGauss SQL migrations `database/opengauss/001_initial_schema.sql` and `database/opengauss/002_education_monetization_expansion.sql` (`DBCOMPATIBILITY = 'PG'`).

---

## 2. Files Changed in Milestone 1.7

- **Created:**
  - `src/data/fieldsData.ts`
  - `src/data/interactiveActivitiesData.ts`
  - `src/components/InteractiveActivityCard.tsx`
  - `src/components/LearningRoadmap.tsx`
- **Updated:**
  - `src/index.css`
  - `src/types/carbon.ts`
  - `src/App.tsx`
  - `src/context/CarbonContext.tsx`
  - `src/lib/carbonEngine.ts`
  - `src/data/seedData.ts`
  - `src/data/successStoriesData.ts`
  - `src/components/WelcomeIntroView.tsx`
  - `src/components/OnboardingFlow.tsx`
  - `src/components/LearnView.tsx`
  - `src/components/MyGrowthView.tsx`
  - `src/components/NicheDiscoveryView.tsx`
  - `src/components/ProfileSettingsView.tsx`
  - `src/components/SuccessStoriesView.tsx`
  - `src/components/DiscoverView.tsx`
  - `src/lib/__tests__/carbonEngine.test.ts`
  - `current report.md`
- **Preserved untouched:** `vite.config.ts` (pre-existing local working-tree edit).

---

## 3. Verification & QA Evidence

| Check | Command / Tool | Status | Result |
| :--- | :--- | :--- | :--- |
| Automated Unit Tests | `npm test` (`tsx --test src/lib/__tests__/carbonEngine.test.ts`) | **PASS** | `12/12` passing (`0` failed), including Entertainment field & personalized interactive activity tests |
| TypeScript Strict Check | `npm run lint` (`tsc --noEmit`) | **PASS** | `0` errors |
| Production Bundle Build | `npm run build` (`vite build`) | **PASS** | Built cleanly (`dist/` generated in `1.22s`) |
| Live Browser Interactive QA | Chrome DevTools (`http://localhost:3000/`) | **PASS** | Verified hidden scrollbars with working scroll, Step 3↔4 Back/Continue `scrollY === 0` reset, Step 5 Entertainment + subfields persistence, winding roadmap states & milestones, Stage 2 Entertainment challenge feedback + XP update (`85 → 130 XP`), Success Stories & Find Experts Entertainment filters, `390×844` mobile layout (0 horizontal overflow), and `0` console errors |
| Competition Presentation QA | `python-pptx` + PowerPoint PDF/PNG visual inspection | **PASS** | All 15 slides exported to editable `.pptx` and `.pdf` (`946 KB`), visually inspected slide-by-slide; 5 minor text-wrap overlaps fixed and re-verified |

---

## 4. Remaining Limitations & Next Steps

1. **Git Commit & Push:** Changes are verified locally on branch `main` and awaiting user approval before committing and pushing to `origin/main` (`https://github.com/jeiso-n/carbon`, private).
2. **Third-Party Creator Media Rights:** Supplied creator images remain prototype demonstration assets; confirm usage clearance prior to public commercial launch.
3. **Backend Persistence (Milestone 2):** Learner progress, completed interactive challenges, and outcome logs currently persist in browser `localStorage`; connect to live Huawei openGauss (`001` + `002`) in Milestone 2.
