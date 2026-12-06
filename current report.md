# CARBON — Current Progress Report

**Project:** CARBON — *Build it. Show it. Grow it.*  
**Competition:** Huawei ICT Competition  
**Repository:** `https://github.com/jeiso-n/carbon`  
**Last Updated:** 2026-12-06  
**Active Milestone:** Milestone 1.6 — First Impression, Start Screen & Country-Platform Success Stories (Completed & Verified)

---

## 1. Implementation Progress Summary

CARBON now opens with a clear, human **Introduction / Start Screen** before asking first-time visitors for their country, platform, or personal details, followed by a streamlined **7-step personalized onboarding** that surfaces country- and platform-matched public examples immediately after the visitor picks their country and primary platform.

### Delivered in Milestone 1.6 (First Impression, Start Screen & Local Success Stories)

1. **Introduction / Start Screen (`src/components/WelcomeIntroView.tsx`):**
   - First-time visitors (`state.onboarding.completed === false`) now land on a dedicated introduction explaining what CARBON is, why it exists, and how ordinary skilled people—not just influencers or podcasters—can turn social media into opportunity.
   - Headline: **"Your skills can go further. Learn how to turn social media into an opportunity."**
   - Actions: prominent **Start my journey** primary CTA (opens Step 1 of onboarding), **See what people are doing** secondary action (smooth-scrolls to `#examples`), and **Skip to Uganda demo profile** quick demo control.
   - Concise **Social media is more than scrolling** section illustrating practical value across 7 diverse skills (Teachers & tutors, Software developers, Farmers & agribusinesses, Animators & illustrators, Small businesses & artisans, Students & job seekers, Photographers & designers), followed by the 5-step CARBON method and a real-examples preview featuring **Kasuku (Kasuku Live)**, **Rico Animations**, **Omulimi Nomulunzi**, and **Fireship**, closing with: **"You don't have to become the next Kasuku or Rico. You can become the first version of yourself."**
   - Returning users (`state.onboarding.completed === true`) bypass the start screen straight into `My Growth`, and can revisit the Introduction anytime from `Profile & Settings` (with a **Back to My Growth** return action).

2. **Streamlined 7-Step Onboarding with Country & Platform Local Examples (`src/components/OnboardingFlow.tsx`):**
   - Sequence:
     1. Country Selection (`Uganda` default; 20 searchable countries + Back to Introduction)
     2. Primary Platform Selection (`YouTube`, `TikTok`, `Instagram`, `Facebook`, `LinkedIn`, `X`, `Pinterest`)
     3. **Country & Platform-Matched Real Examples (NEW)** — dynamically matched via `getMatchedSuccessStories()`, prominently showing **Kasuku (Kasuku Live)** and **Rico Animations** side-by-side for **Uganda + YouTube** with distinct path prompts (*"If Kasuku can build an audience through his style of content, you can build something around yours too."* and *"Not interested in podcasts? That's fine. Animation is another way to build an audience, showcase creativity and create opportunities."*) and the core takeaway (*"You don't have to become the next Kasuku or Rico. You can become the first version of yourself."*). Never blocks progression (`Continue` works anytime).
     4. Country Monetization Reality (concise Direct vs. Indirect income + policy sources)
     5. Goals & Skills (plus dynamic LinkedIn professional fields when LinkedIn is selected)
     6. Face / Faceless Preference & Smartphone-First Equipment
     7. Personalized Learning Path Ready
   - Tightened copy across onboarding while preserving monetization uncertainty, direct vs. indirect income, platform policies, and safety/copyright guidance.

3. **Universal Brand Identity & Supplied Creator Media (`src/components/CarbonLogo.tsx`, `src/components/StoryMediaHeader.tsx`, `index.html`):**
   - Generated a high-resolution studio-grade CARBON hexagonal brand mark matching the user's reference screenshot (`public/carbon-logo.jpg`), wired globally as the favicon (`<link rel="icon">`, `<link rel="apple-touch-icon">`, `og:image`), universal app logo across Introduction, Onboarding, Sidebar, and mobile Top Bar, plus a one-click **Download CARBON logo** button in `Profile & Settings`.
   - Integrated all four supplied verified creator images:
     - **Kasuku (Kasuku Live):** `/assets/aistudio/kasuku_b1211a12.jpg` (`object-cover object-top`)
     - **Rico Animations:** `/assets/aistudio/rico_animations_f3538ca9.jpg` (`object-cover object-center`)
     - **Omulimi Nomulunzi:** `/assets/aistudio/omulimi_74ae9243.jpg` (`object-cover object-center`)
     - **Fireship:** `/assets/aistudio/fireship_8f1a90b8.jpg` (`object-cover object-center`)
   - Stories without supplied real imagery render clean typographic/platform-icon media headers with zero fabricated AI portraits.
   - *Third-party media clearance note:* Before public commercial launch outside this competition prototype, confirm third-party image usage rights / permission for supplied creator imagery.

4. **Data-Driven Country-Platform Matching & Verified vs. Illustrative Stories (`src/data/successStoriesData.ts`, `src/lib/carbonEngine.ts`, `src/components/SuccessStoriesView.tsx`):**
   - Added `getMatchedSuccessStories(countryCode, countryName, platform, limit)` supporting three transparent tiers: `exact_verified_local`, `illustrative_local`, and `regional_global_fallback`.
   - Upgraded `SuccessStoriesView` with image-led cards, verification status badges, content/value description, skills demonstrated, beginner takeaway, alternative approach, source label, last-verified date, and clickable public URL.
   - **10 Verified Public Examples** (`Verified Public Example`, zero fabricated metrics):
     1. `Kasuku (Kasuku Live)` — UG · YouTube (`https://www.youtube.com/@Kasukuliveyoutube`)
     2. `Rico Animations` — UG · YouTube (`https://www.youtube.com/@ricoanimations0`)
     3. `Omulimi Nomulunzi` — UG · YouTube (`https://www.youtube.com/@omulimiuganda`)
     4. `Kansiime Anne` — UG · YouTube (`https://www.youtube.com/@KansiimeAnne`)
     5. `Alex Muhangi (Comedy Store Uganda)` — UG · YouTube (`https://www.youtube.com/@AlexMuhangiComedian`)
     6. `The Kenyan Farmer` — KE · YouTube (`https://www.youtube.com/@thekenyanfarmer`)
     7. `Farmers Trend Limited` — KE · YouTube (`https://www.youtube.com/@farmerstrend`)
     8. `Wode Maya` — GH (Pan-African Regional) · YouTube (`https://www.youtube.com/@WODEMAYA`)
     9. `Fireship` — US (Global Benchmark) · YouTube (`https://www.youtube.com/@Fireship`)
     10. `Traversy Media` — US (Global Benchmark) · YouTube (`https://www.youtube.com/@TraversyMedia`)
   - **6 Illustrative Samples** (`Illustrative Sample`, clearly labeled as non-real pattern guides for platforms without verified local records yet):
     1. `Local Business & Craft Demo Pattern` — UG · TikTok
     2. `Student, Developer & Consultant Portfolio Pattern` — UG · LinkedIn
     3. `Photographer & Visual Storefront Pattern` — UG · Instagram
     4. `Regional Service & Community Page Pattern` — UG · Facebook
     5. `Build-in-Public Developer & Writer Pattern` — UG · X
     6. `Evergreen Visual Search Traffic Pattern` — UG · Pinterest

### Previously Delivered (Retained Intact)
- Full 8-item education-first app shell (`My Growth`, `Learn`, `Discover Your Niche`, `Success Stories`, `My Platforms`, `Progress & Analytics`, `Find Experts`, `Profile & Settings`).
- 8-Level YouTube curriculum + structured orientation guides for TikTok, Instagram, Facebook, LinkedIn, X, and Pinterest.
- Country-honest monetization registry (6 verified countries: UG, KE, RW, NG, GB, US; honest `Needs verification` for others).
- Interactive Niche Discovery Workshop, Manual Business Outcome Logger, DIY-first `Find Experts` hub + optional Ecosystem Network.
- Huawei openGauss SQL migrations `database/opengauss/001_initial_schema.sql` and `database/opengauss/002_education_monetization_expansion.sql` (`DBCOMPATIBILITY = 'PG'`).

---

## 2. Files Changed in Milestone 1.6

- **Created:**
  - `src/components/WelcomeIntroView.tsx`
  - `src/components/StoryMediaHeader.tsx`
  - `public/assets/aistudio/kasuku_b1211a12.jpg` (user-supplied asset)
  - `public/assets/aistudio/rico_animations_f3538ca9.jpg` (user-supplied asset)
- **Updated:**
  - `src/types/carbon.ts`
  - `src/data/successStoriesData.ts`
  - `src/lib/carbonEngine.ts`
  - `src/components/OnboardingFlow.tsx`
  - `src/components/SuccessStoriesView.tsx`
  - `src/components/ProfileSettingsView.tsx`
  - `src/components/Sidebar.tsx`
  - `src/App.tsx`
  - `src/lib/__tests__/carbonEngine.test.ts`
  - `docs/product-brief.md`
  - `docs/data-model.md`
  - `current report.md`

---

## 3. Verification & Build Status

| Check | Command / Tool | Status | Result |
| :--- | :--- | :--- | :--- |
| Automated Unit Tests | `npm test` (`tsx --test src/lib/__tests__/carbonEngine.test.ts`) | **PASS** | `10/10` passing (`0` failed) |
| TypeScript Strict Check | `npm run lint` (`tsc --noEmit`) | **PASS** | `0` errors |
| Production Bundle Build | `npm run build` (`vite build`) | **PASS** | Compiled cleanly |

---

## 4. Remaining Issues & Environment Boundaries

1. **GitHub Commit & Push Status (AI Studio Sandbox):** This container workspace (`/app/applet`) does not contain a `.git` repository (`git status` returns `fatal: not a git repository`). Therefore, **no commit SHA was created and no changes have been pushed to GitHub (`jeiso-n/carbon`) from this container**. Sync these files to `https://github.com/jeiso-n/carbon` via Google AI Studio's GitHub sync UI or your local checkout using the suggested commit message:
   - `feat: add CARBON introduction and country-platform success stories`
2. **Third-Party Creator Media Rights:** Supplied images (`kasuku_b1211a12.jpg`, `rico_animations_f3538ca9.jpg`) are used for competition prototype demonstration; obtain written permission / image clearance before public commercial deployment.
3. **Huawei openGauss Connection:** No live Huawei openGauss instance is connected inside this browser prototype sandbox; SQL migrations `001` and `002` await Milestone 2 backend deployment.
4. **External OAuth Analytics:** Channel metrics remain clearly labeled `Demo data` until official read-only OAuth 2.0 platform connections are configured in Milestone 3.

---

## 5. Next Milestone (Milestone 2)

1. Provision a live **Huawei openGauss** database instance (`DBCOMPATIBILITY = 'PG'`) and apply `001_initial_schema.sql` and `002_education_monetization_expansion.sql`.
2. Build a Node.js/Express API layer with authenticated user accounts persisting onboarding profiles, lesson completions, assignment submissions, and manual business outcome logs directly to openGauss.
3. Expand verified local public success stories across additional African countries and non-YouTube platforms as research is verified.
