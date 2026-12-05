# CARBON — Product Brief

**Product Name:** CARBON  
**Tagline:** Build it. Show it. Grow it.  
**Category:** Social Media Education, Collaboration & Business Growth Platform  
**Competition Track:** Huawei ICT Competition

---

## 1. Mission & Positioning

CARBON exists to help people stop hiding their skills from the market.

It is **not** another social media feed and **not** a platform promising viral fame, gambling, or overnight wealth. Instead, CARBON is a guided ecosystem that helps skilled individuals—software developers, designers, small business owners, artisans, educators, and service providers—use everyday platforms (YouTube, TikTok, Instagram, Facebook, LinkedIn, and X) to reach real customers, either by learning to market their own work or by collaborating fairly with content creators.

## 2. Core Problem Statement

Across emerging and global digital economies, two groups stay disconnected:

1. **Skilled builders with invisible products**: For example, a software developer in Uganda builds a genuinely useful offline-first shop inventory app (`DukaLedger`), yet almost nobody knows it exists because the developer has limited content creation or digital marketing experience.
2. **Emerging content creators without practical projects**: A beginner videographer in Kampala has a camera, editing motivation, and storytelling instinct, but lacks real-world business projects to build a credible portfolio and transition into paid product work.

CARBON bridges these two groups with clear structure:

- The builder publishes a structured opportunity describing the product, problem solved, deliverables, and transparent compensation arrangement.
- A creator discovers the opportunity, proposes a practical content format, and agrees on explicit terms.
- Both collaborate through an 8-stage workflow, publish externally, and track real business outcomes (clicks, inquiries, app downloads, registrations, sales).
- Over time, a beginner videographer can grow into the dedicated creative lead for the engineer's product—while builders who prefer self-marketing can follow practical lessons independently.

## 3. Product Principles

1. **Visibility for real skills**: Useful skills and products deserve clear market communication.
2. **Self-marketing as a first-class option**: Collaborating with a creator is optional; practical education empowers builders to market independently too.
3. **Beginner-friendly inclusion**: Beginners can legitimately work with beginners and grow portfolios together.
4. **Transparent, fair terms**: Paid collaborations, revenue sharing, skill exchanges, and learning partnerships must be explicitly agreed upfront. Unpaid work is never the assumed default.
5. **Business outcomes over vanity metrics**: Followers and views are separated from link clicks, inquiries, leads, downloads, and sales.
6. **Ethical earning only**: Zero gambling, speculative trading, or guaranteed-income claims.

## 4. Prototype Scope (Milestone 1)

Milestone 1 delivers a complete interactive frontend prototype running locally with seeded demonstration data persisted in browser `localStorage` (with one-click reset):

- **Overview & Interactive Ecosystem Map**: Dual-role welcome (Owner / Creator switch) plus an interactive SVG network diagram connecting developers, creators, businesses, products, campaigns, audiences, and platforms with a live node inspector drawer.
- **Discover Collaborators**: Multi-facet search and filtering across roles, skills, experience levels, platforms, and collaboration terms, with full profile drawers.
- **Opportunities Marketplace**: Browse, filter, express interest, and publish structured opportunities across all 4 transparent compensation models.
- **Collaboration Workspace**: Flagship Ugandan developer + beginner videographer project featuring an interactive 8-step workflow, deliverable checklist, schedule, outcome logger, and mutual review notes.
- **Social Media Learning Hub**: 11 practical categories teaching *what to do*, *why it works*, and *how to measure results*, with interactive checklists.
- **Analytics & CARBON Growth Index**: Per-platform Attention vs. Business metrics (explicitly avoiding naive cross-platform follower summation), honest demo channel states, `"Not enough data yet"` preview mode, and configurable provisional Growth Index weights (`35% / 25% / 20% / 20%`).
- **Levels & Progression**: Five non-vanity levels (`Starter` through `Impact Leader`) updated live as lessons and collaboration deliverables are completed.
- **Huawei openGauss Readiness**: 14-table `DBCOMPATIBILITY = 'PG'` SQL schema and Architecture Decision Record (`ADR-001`).
