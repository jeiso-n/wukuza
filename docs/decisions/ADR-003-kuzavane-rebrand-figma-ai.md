# ADR-003: Project-Wide Rebrand to Kuzavane, Figma UI Integration & Server-Side AI Coach

- **Status:** Accepted & Implemented
- **Date:** 2026-12-10
- **Context:** Following Milestone 1.8, the project was officially renamed from **CARBON** to **KUZAVANE** (*KUZA* = Growth, *VANE* = Direction; *"Grow with Direction · Learn. Connect. Grow. Earn."*), accompanied by a new Figma AI Designer interface (`kuzavane.zip`), official KV brand mark (`brand_logo.jpg`), and the requirement to add genuine, secure AI coaching capabilities.

## Decision

1. **Global Rebrand with Safe State Migration:**
   - Renamed active application modules (`KuzavaneContext`, `KuzavaneLogo`, `kuzavaneEngine`, `types/kuzavane.ts`, `KUZAVANE_FIELDS`) and metadata (`index.html`, `package.json`, docs).
   - Introduced versioned `kuzavane_state_v1` persistence with automatic one-way migration from legacy `carbon_prototype_state_v2` so existing learners retain progress.
   - Preserved historical ADRs (`ADR-001`, `ADR-002`) and competition presentation files intact.

2. **Figma Visual Design + Preserved Functional Data:**
   - Adopted the Figma editorial warm-alabaster light default + dark mode toggle (`data-theme="light" | "dark"`), `Manrope` + `DM Sans` typography, 2-column onboarding split, fixed sidebar + mobile bottom nav, and focused dashboard/progress/profile visual patterns.
   - Replaced all Figma placeholder personas/Nigeria demo defaults with Kuzavane's verified Uganda-first onboarding, 7 platforms, 8 fields (including Entertainment), verified public examples (Kasuku, Rico Animations, Omulimi, Fireship), interactive winding roadmap, and collaboration tools.
   - Derived transparent light/dark/favicon assets directly from `brand_logo.jpg` preserving original KV geometry.

3. **Secure Server-Side AI Coach (`@google/genai`):**
   - Built `server/aiService.ts` and `server/index.ts` (also mounted in Vite dev middleware via `vite.config.ts`) to expose `/api/ai/status` and `/api/ai/chat` supporting `coach`, `niche_guidance`, and `lesson_help` modes.
   - Enforced strict server-only `GEMINI_API_KEY` loading, non-PII context whitelisting, no-guaranteed-income prompt guardrails, and honest HTTP `503 AI_NOT_CONFIGURED` responses when credentials are absent (never fabricating AI replies).

## Consequences

- **Positive:** Unified Kuzavane identity, modern light/dark Figma experience with zero lost functionality, and production-safe server-side AI integration ready to go live as soon as `GEMINI_API_KEY` is supplied in `.env`.
- **Trade-offs:** Live AI replies require setting `GEMINI_API_KEY` on the server; all non-AI features remain 100% functional without it.
