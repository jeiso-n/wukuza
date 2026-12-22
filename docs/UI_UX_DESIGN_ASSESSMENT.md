# WUKUZA UI/UX Assessment & Design Direction

**Date:** 2026-12-18
**Branch:** `feature/wukuza-professional-ui` (created from `feature/wukuza-learning-persistence` @ `f28d236`)
**Scope:** Step 1 — repository inspection and existing UI assessment. No interface code was changed.

---

## 1. Git State

- Working tree was clean except the unrelated untracked `WUKUZA_COMPREHENSIVE_AUDIT_REPORT.md`, which is preserved untouched.
- No local or remote `feature/wukuza-professional-ui` branch existed, so nothing was overwritten.
- All work will happen on this branch; `main` and other team branches are not modified.

## 2. Current Frontend Stack (verified)

| Area | Actual |
|---|---|
| Framework | React 19.0.1 + TypeScript 7 |
| Build | Vite 8 (rolldown) + Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | `lucide-react` |
| Animation | `motion` is installed but **not imported anywhere** in `src/` (dead dependency); actual animation is CSS |
| Routing | None — section state in `src/App.tsx` (`NavSection`) with sub-tabs in hub components |
| State | `KuzavaneContext` (localStorage + backend sync) and `AuthContext` |
| Styling | Global CSS variables in `src/index.css` + Tailwind utilities + ~527 inline `style={{}}` props |
| Fonts | Manrope (display), DM Sans (text), JetBrains Mono (data) via Google Fonts in `index.html` |
| Tests | Engine and backend suites only; no DOM/visual tests |

## 3. Application Inventory (verified)

**Shell:** `src/App.tsx` (auth gate → welcome/onboarding/shell), `Sidebar.tsx` (desktop rail + mobile drawer), mobile 5-tab footer and floating Viany button.

**Screens (25 view components):**
- Entry: `AuthView`, `WelcomeIntroView`, `OnboardingFlow` (7 steps).
- Home: `MyGrowthView` (dashboard + focus card).
- Learn: `LearnView`, `LearningRoadmap`, `InteractiveActivityCard`.
- Discover: `DiscoverHubView` → `DiscoverView` (platforms), `NicheDiscoveryView`, `SuccessStoriesView`, `StoryMediaHeader`.
- Connections: `FindExpertsView` → `OpportunitiesView`, `WorkspaceView`, `EcosystemNetwork`.
- Viany: `AiCoachView` (3 modes, context card, in-memory conversation).
- Progress: `AnalyticsView` (Growth Index, outcomes, channels).
- Profile: `ProfileSettingsView` (preferences, account, sign out).
- Shared: `Avatar`, `PlatformIcon`, `WukuzaLogo`.

## 4. Existing Design System Analysis

**Tokens (`src/index.css:9-41`):** a single dark palette only — olive-charcoal `#20221D`, surfaces `#272A23`/`#31342C`, lime accent `#C9ED72`, semantic success/warning/danger, radii and shadows. `color-scheme: dark` is hard-coded on `:root` and in `index.html`.

**Component classes (`index.css:120-319`):** `kz-btn`, `kz-btn-ghost`, `kz-btn-light`, `kz-icon-btn`, `kz-card`, `kz-dark-card`, `kz-eyebrow`, `kz-section-label`, decorative hero/onboarding/profile art.

**Strengths**
- Coherent editorial identity with a distinct type pairing and restrained lime accent.
- Responsive shell already supports mobile, tablet and desktop; mobile drawer and bottom navigation exist.
- `prefers-reduced-motion` is already handled globally (`index.css:335-345`) and 76 ARIA attributes are present across the app.
- Honest data presentation (`Demo data`, `Tracked locally`, Verified vs Illustrative labels).

**Weaknesses that block a premium redesign**
1. **Dark-only by construction** (`index.html:2`, `index.css:11,48`). No light theme, no toggle, no persistence.
2. **484 hard-coded hex colours** across `src/` (e.g. `WorkspaceView.tsx` 105, `OpportunitiesView.tsx` 102, `EcosystemNetwork.tsx` 49) and **527 inline style objects**; only 21 files use tokens. Theming cannot work reliably until these are consolidated.
3. **No shared component layer** — buttons, inputs, tabs, dialogs, badges and empty states are re-implemented per view with slightly different styles.
4. **Accessibility gaps:** no skip link, no visible `:focus-visible` ring system, no keyboard trap/Escape handling documented for the mobile drawer, tabs are plain buttons without `role="tablist"` semantics in hubs.
5. **No UI regression tests**, so a redesign of 25 views is risky without a manual theme/route matrix.
6. **Unused `motion` dependency** and duplicated hub layers (`DiscoverHubView`/`DiscoverView`, `MyGrowthView`/`AnalyticsView`) add maintenance surface.
7. **Information density** on several screens (Progress, Workspace, Opportunities) reads as an analytics console rather than a calm guided product.

## 5. Functionality That Must Be Preserved

- Auth gate, session restore, sign-in/register/reset/verify, sign-out (`AuthContext`, `AuthView`, `ProfileSettingsView`).
- Welcome → onboarding → shell journey and the 7-step onboarding (persisted to backend).
- The deterministic engine outputs (niche suggestions, matched stories, learning progress, Growth Index, filters) and all curriculum/monetization data.
- Viany's real API contract (`/api/v1/ai/chat`, honest 503 when unconfigured) and the legacy `/api/ai/*` compatibility.
- Learning persistence endpoints and per-user local cache.
- Honest demo/verified labels; no fabricated production data.

## 6. Theme Strategy

- `data-theme="dark" | "light"` on `<html>`; dark is the default regardless of OS preference.
- Two complete token sets in CSS (`:root[data-theme='dark']`, `:root[data-theme='light']`) plus per-theme `color-scheme`.
- Persisted in `localStorage['wukuza_theme']`, applied by a tiny inline script in `index.html` before paint to prevent a flash.
- Theme toggle in the header (and profile settings), with an accessible pressed state.
- All hard-coded colours migrated to tokens; inline styles reduced by moving visual rules into component classes.

## 7. Proposed Design Direction

**Identity:** keep WUKUZA's editorial confidence but make it calmer and more premium: generous whitespace, fewer containers, one strong action per screen, quiet borders, and type-led hierarchy instead of decorative art.

**Typography:** keep Manrope for display and DM Sans for body, JetBrains Mono for numbers/metadata. Establish a fixed scale (11, 12.5, 14, 16, 19, 24, 32, 44) with tighter display tracking, and limit body copy to two weights.

**Colour:** adopt the requested neutral graphite surfaces for dark (≈`#101114`/`#17191F`/`#1E2129`) and clean paper tones for light (`#FFFFFF`/`#F6F7F9`), with AA-checked text colours. Accent identity is the one open decision (see §13).

**Shape and depth:** pills only for primary CTAs and chips; 10–14 px radii for surfaces; one soft shadow level; borders at low contrast. Remove decorative radial-ring art and gradient covers in favour of line work and the brand mark.

**Motion:** CSS-only, 150–250 ms ease transitions for hover/focus, drawer and theme changes; honour reduced motion (already global).

**Layout:** 240–252 px desktop rail, single content column capped at ~1120 px, 4/8 px spacing grid, mobile-first breakpoints at 640/768/1024/1280.

## 8. Component System Proposal

Create `src/ui/` with token-driven primitives, then migrate views incrementally:
`Button`, `IconButton`, `Input`, `Select`, `Textarea`, `Field` (label + error), `Card`, `Surface`, `Badge`, `Tabs`, `Dialog`, `Tooltip`, `Toast`, `Progress`, `EmptyState`, `Skeleton`, `ThemeToggle`, `PageHeader`, `SectionHeader`.
Each primitive has one style, accessible states, and no business logic. Existing `kz-*` classes remain as a compatibility layer until migration is complete.

## 9. Navigation & Layout Direction

- Desktop: slim rail with logo, 7 destinations, current-learning card, profile chip.
- Mobile: compact header, 5-tab bottom bar, Viany as the floating action (current pattern retained), drawer with focus trap, Escape close, and scroll lock.
- Add a skip-to-content link and a single `<main>` landmark with visible focus rings.

## 10. Page-by-Page Direction

| Area | Direction |
|---|---|
| Dashboard | Personal welcome, one recommended next action, continue-learning strip, compact progress, 2–3 opportunities, Viany entry. Reduce to at most 4 visual blocks. |
| Learn | Roadmap as the spine; one lesson workspace; clear completed/current/locked states; activity card with strong feedback states. |
| Discover | Segmented tabs (Platforms / Niche / Stories) with search and filters; story cards that make Verified vs Illustrative unmistakable. |
| Connections | People-first list with skill chips and one clear action; opportunities and workspace as secondary tabs; network view simplified. |
| Viany | Premium coaching surface: mode selector, context summary, message hierarchy, suggested prompts, composer; honest offline/not-configured states. |
| Progress | Calm summary first (level, XP, next milestone), then details; no control-centre density. |
| Opportunities | Trustworthy cards: title, eligibility, skills, verification, source, one CTA. |
| Profile | Grouped settings (learning, appearance with theme toggle, account, session). |
| Auth / Welcome / Onboarding | Consistent with the new system; no dark-only assumptions; accessible forms with inline errors. |

## 11. Implementation Sequence (each step committed separately)

1. Design tokens, dual themes, no-flash theme init, theme toggle.
2. UI primitives and component classes; migrate shared shell.
3. Application layout, sidebar, mobile navigation, skip link, focus rings.
4. Dashboard.
5. Learning experience.
6. Discover and Connections.
7. Viany interface.
8. Opportunities and Progress.
9. Profile and settings, entry screens (auth/welcome/onboarding).
10. Responsive, accessibility and theme matrix pass.
11. Cleanup (dead dependency, duplicated hubs) and final verification.

Every step is followed by a report and your approval before continuing.

## 12. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| 484 hard-coded colours cause theme regressions | Token migration is step 1; grep-based checks for raw hex in `src/components` afterwards |
| 25 views = large scope | Incremental steps, one area per commit, functionality preserved |
| No visual regression tests | Manual dark/light × route × mobile/desktop matrix; optionally add DOM tests with approval |
| Inline styles resist theming | Move visual rules into `src/ui` primitives and component classes |
| Accessibility regressions | Contrast checks, keyboard walks, focus-visible, reduced motion |
| Breaking auth/onboarding/AI contracts | No backend or API changes; UI wraps existing behaviour |

## 13. One Decision Required

The requested palette uses a **blue accent**, but WUKUZA's existing identity (brand assets, README, current UI) is built on **lime `#C9ED72` over charcoal**. Both can look premium; the choice changes the brand.

**Question:** should the refreshed identity keep WUKUZA lime as the accent (recommended, preserves existing brand assets), or move to the suggested blue accent?
