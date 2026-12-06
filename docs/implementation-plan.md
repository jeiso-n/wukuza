# CARBON — Implementation Plan & Milestone Status

## Milestone 1 (Completed) — Initial Prototype Foundation
- Established React + TypeScript + Vite + Tailwind CSS v4 architecture and dark graphite/mint design system.
- Delivered initial collaboration workflow, transparent CARBON Growth Index (`35/25/20/20`), interactive Ecosystem Network, and Huawei openGauss `001_initial_schema.sql`.

## Milestone 1.5 (Completed) — Education-First Product Reorientation
1. **Types & Country Monetization Engine:**
   - Expanded platform support to all 7 platforms (`YouTube`, `TikTok`, `Instagram`, `Facebook`, `LinkedIn`, `X`, `Pinterest`).
   - Built verified policy-referenced country monetization dataset for Uganda (default), Kenya, Rwanda, Nigeria, UK, and US, plus honest `"Needs verification"` fallback for 14 additional searchable countries.
2. **6-Step Progressive Onboarding:**
   - Built `OnboardingFlow.tsx` with Uganda default, dynamic LinkedIn questions, face/faceless & phone-first equipment inventory, and Skip to Demo Profile.
3. **Education-First 8-Section Application Shell:**
   - Built `MyGrowthView`, `LearnView` (8-level YouTube curriculum + 6 other platform guides + Level 5 Green/Red flags + Level 6 Face/Faceless & equipment-matched tools + saved practical assignments), `NicheDiscoveryView`, `SuccessStoriesView`, `MyPlatformsView`, updated `AnalyticsView` (with manual real-world business outcome logger), `FindExpertsView` (repositioned DIY-first with optional Ecosystem Network tab), and `ProfileSettingsView`.
   - Set **Continue learning** as the primary Top Bar CTA.
4. **Huawei openGauss Expansion & Automated Tests:**
   - Added non-destructive `database/opengauss/002_education_monetization_expansion.sql` and `ADR-002-education-first-reorientation.md`.
   - Expanded unit tests in `src/lib/__tests__/carbonEngine.test.ts` covering country monetization honesty, tool recommendations, niche generation, 8-level progression, local story prioritization, and Growth Index logic.

## Milestone 2 (Next) — Huawei openGauss Backend & Auth API
- Connect a Node.js/Express API service to a live Huawei openGauss instance running migrations `001` + `002`.
- Implement real user authentication, server-persisted onboarding/lesson/assignment progress, and admin verification workflows for country monetization records.

## Milestone 3 (Planned) — Official OAuth Social Read-Only Integrations
- Integrate official OAuth 2.0 read-only analytics scopes (starting with YouTube Data & Analytics API and LinkedIn) with user-revocable tokens and zero credential harvesting or scraping.
