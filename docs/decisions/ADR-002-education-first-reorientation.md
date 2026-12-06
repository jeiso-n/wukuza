# ADR-002: Education-First Product Reorientation & Country-Specific Monetization

- **Status:** Accepted
- **Date:** 2026-12-06
- **Context:** Milestone 1 established CARBON's visual identity, collaboration workspace, analytics separation, and Huawei openGauss base schema (`001_initial_schema.sql`). However, product review identified that leading with a collaboration marketplace and ecosystem graph made CARBON feel like a networking tool rather than an accessible social media and digital business growth education platform for everyday beginners.

## Decision

1. **Education-First Primary Experience:**
   - First-time visitors enter a **6-step personalized onboarding** flow (Country → Primary Platform → Country Monetization Reality → Progressive User Understanding → Face/Faceless & Equipment → Personalized Learning Path) with a clear **Skip to Demo Profile** option.
   - Primary navigation shifts to 8 mission-aligned views: `My Growth`, `Learn`, `Discover Your Niche`, `Success Stories`, `My Platforms`, `Progress & Analytics`, `Find Experts`, and `Profile & Settings`.
   - The Top Bar primary CTA changes from *Publish Opportunity* to **Continue learning**.
   - **YouTube** includes a complete **8-level guided curriculum** covering fundamentals, country monetization, niche clarity, channel setup, policy Green/Red flags, Face vs. Faceless production with equipment-matched free/freemium/paid tools, audience growth, and sustainable business expansion—alongside structured guides and starter lessons for TikTok, Instagram, Facebook, LinkedIn, X, and Pinterest.

2. **Honest Country-Specific Monetization Data:**
   - Pre-verified policy-referenced records ship for **Uganda (default), Kenya, Rwanda, Nigeria, United Kingdom, and United States** across all 7 platforms, separating **Direct Platform Payouts** from **Indirect Business Income** (available globally).
   - Any unverified country honestly returns **`Needs verification`** with links to official platform documentation rather than guessing or claiming unsupported payouts.

3. **Supporting Role for Collaboration & Hiring:**
   - Expert discovery, collaboration briefs, active project workspaces, and the interactive **Ecosystem Network** are preserved and consolidated under **Find Experts**, paired with a DIY-first banner clarifying that learning basics is always free and hiring is strictly optional.

4. **Non-Destructive Huawei openGauss Schema Expansion:**
   - Migration `database/opengauss/002_education_monetization_expansion.sql` extends `001_initial_schema.sql` (`DBCOMPATIBILITY = 'PG'`) with country monetization, onboarding, multi-platform curriculum, assignment submission, verified success story, manual outcome log, and expert service tables.

## Consequences

- **Positive:** Beginners in Uganda and globally immediately understand how platforms work, whether direct payouts exist in their country, and what exact practical step to take next—even with only a smartphone and no desire to show their face.
- **Trade-offs:** Maintaining accurate country-level monetization records requires periodic policy verification; mitigated by storing `verification_status`, `last_verified_date`, and `official_sources_json` per record.
