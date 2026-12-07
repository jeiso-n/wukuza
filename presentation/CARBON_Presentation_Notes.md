# CARBON — Huawei ICT Competition Presentation Notes

**Team:** ArkOn  
**Project:** CARBON — *Build it. Show it. Grow it.*  
**Deck:** `CARBON_ArkOn_Huawei_ICT_Competition.pptx` (15 slides, 16:9)  
**PDF Export:** `CARBON_ArkOn_Huawei_ICT_Competition.pdf`  
**Team Members:**
- **Muganzi Joel Jeison** — Team Lead
- **Alex Stackkens** — Team Member
- **Buwule Ronald** — Team Member
- **Mr. John Paul** — Team Patron

> **Suggested Presenter Rotation Note:** The presenter assignments below are a balanced suggestion to give all three student presenters clear speaking turns (~3–4 minutes each for a 10–12 minute pitch). They do **not** assume unconfirmed individual specializations—swap sections freely to match your team's rehearsal preferences.

---

## Slide-by-Slide Speaker Notes & Talking Points

### Slide 1 — Title: CARBON by Team ArkOn
- **Suggested Presenter:** Muganzi Joel Jeison (Team Lead)
- **Target Time:** 30–40 seconds
- **Key Message:** Open with confidence and set honest expectations from second one.
- **Talking Points:**
  - Greet the judges and introduce **Team ArkOn** and our patron, **Mr. John Paul**.
  - State the opening hook clearly: *"You have the skill. The world just hasn't discovered it yet."*
  - Briefly note our honesty commitment: we have a working React/TypeScript prototype and a 27-table Huawei openGauss SQL schema ready today, while our AI intelligence layer (Huawei MindSpore & ModelArts) and cloud deployment are presented as our proposed target architecture.

### Slide 2 — The Problem
- **Suggested Presenter:** Muganzi Joel Jeison (Team Lead)
- **Target Time:** 45–60 seconds
- **Key Message:** The bottleneck is not talent—it is visibility, platform literacy, and connection.
- **Talking Points:**
  - Walk through the visual gap: on the left are capable people—developers, farmers, musicians, teachers, artisans, and small shop owners. On the right are customers, employers, event bookers, and collaborators looking for them.
  - Highlight the 4 root causes: passive scrolling, the myth that you must become a famous influencer, confusion about which monetization features actually work in a user's country, and the disconnect between skilled owners and content creators.

### Slide 3 — The Hidden Opportunity
- **Suggested Presenter:** Muganzi Joel Jeison (Team Lead)
- **Target Time:** 45 seconds
- **Key Message:** Social media is already the world's largest discovery engine, and content serves multiple purposes at once.
- **Talking Points:**
  - Cite **DataReportal Digital 2025**: 5.24 billion social media identities globally (63.9% of the world population), 94.2% of internet users active monthly, and 62.8% going online primarily to find information.
  - Contrast "what viewers see" vs. "what the content achieves": a 60-second app demo brings clients, a rehearsal clip brings live event bookings, and a coffee roasting clip brings wholesale orders—even with a small, focused audience.

### Slide 4 — Our Solution: CARBON
- **Suggested Presenter:** Muganzi Joel Jeison (Team Lead)
- **Target Time:** 45 seconds
- **Key Message:** Clarify exactly what CARBON is—and what it is NOT.
- **Talking Points:**
  - Point to the genuine screenshot of our live CARBON Introduction screen.
  - Emphasize: CARBON is **not** another social media platform, **not** a passive video course library, and **not** a get-rich-quick scheme.
  - CARBON is an interactive, country-aware growth platform covering 7 major social platforms and 8 fields (including Entertainment), helping users either create with a smartphone or collaborate with creators.

### Slide 5 — How CARBON Works (User Journey)
- **Suggested Presenter:** Alex Stackkens (Team Member)
- **Target Time:** 50–60 seconds
- **Key Message:** Show the clear 5-step progression from zero to measurable business outcomes.
- **Talking Points:**
  - Trace Steps 01 → 05 left to right: Country & Platform → Verified Local Proof & Country Monetization Reality → Field, Skills & Phone-First Gear → Interactive Roadmap → Real-World Outcomes & Optional Expert Collaboration.
  - Note that Steps 01–05 are implemented today with deterministic personalization logic and are designed to transition smoothly to MindSpore AI recommendations in Milestones 2–3.

### Slide 6 — Intelligent Personalisation (Proposed AI Architecture)
- **Suggested Presenter:** Alex Stackkens (Team Member)
- **Target Time:** 60–75 seconds
- **Key Message:** Be transparent—AI is not yet live in the prototype, and here is the concrete technical design for how it will work.
- **Talking Points:**
  - Walk through the top data flow: User & Context Inputs → MindSpore AI Intelligence Layer → Personalised Outputs.
  - Explain the 5 specific jobs AI performs: (1) Skill & Goal Understanding via NLP, (2) Adaptive Learning Paths, (3) Field-Specific Content & Positioning Guidance, (4) Collaborator Matching, and (5) Progress & Outcome Insights.
  - Highlight the Continuous Learning Loop: every completed challenge and logged outcome writes back to openGauss so models improve over time.

### Slide 7 — Interactive Learning Experience
- **Suggested Presenter:** Alex Stackkens (Team Member)
- **Target Time:** 50–60 seconds
- **Key Message:** People quit long articles—CARBON makes learning active, game-like, and personalized.
- **Talking Points:**
  - Point to the live prototype screenshot of CARBON's original winding roadmap showing Completed, Next Up, Available, and Locked stages, Milestone checkpoints, and XP.
  - Highlight the 6 interactive activity types (Feature Match, Audience Match, Case Fix, Content Choice, Create vs. Collaborate, Order the Strategy).
  - Give the concrete Entertainment example visible on screen: a musician in Kampala gets rehearsal, fan, and promoter-booking scenarios rather than generic software examples.

### Slide 8 — Target Users & Use Cases
- **Suggested Presenter:** Alex Stackkens (Team Member)
- **Target Time:** 45 seconds
- **Key Message:** CARBON works across diverse fields—and even for people who never want to film themselves.
- **Talking Points:**
  - Briefly scan the 5 use cases: Entertainment (music, comedy, dance, gaming, events), Developers & Tech, Small Businesses & Food, Educators & Farmers, and Non-Creators who use CARBON to brief and collaborate with creators.

### Slide 9 — Technical Architecture & Huawei Stack
- **Suggested Presenter:** Buwule Ronald (Team Member)
- **Target Time:** 75–90 seconds
- **Key Message:** Every Huawei component has a concrete engineering reason—not just a logo.
- **Talking Points:**
  - Clearly state this is our **Proposed Target Architecture (Milestone 2–3)**, while the React/TS frontend and 27-table openGauss SQL schema are already built.
  - Trace the data flow across the 4 layers:
    1. **Client Layer:** React 19 + TypeScript + Tailwind CSS v4 (implemented today).
    2. **Huawei Cloud Gateway & API:** APIG + IAM for secure routing/auth, fronting a Node.js/Express API on Huawei Cloud ECS.
    3. **Huawei Data Layer:** **Huawei openGauss** (`DBCOMPATIBILITY='PG'`, 27 tables ready in Migrations `001` & `002`) for structured relational + HTAP workloads, paired with **Huawei Cloud OBS** for media assets and training datasets.
    4. **Huawei AI Layer:** **Huawei MindSpore** for skill NLP, path recommendation, and collaborator ranking, trained and served via **Huawei ModelArts**.
  - Briefly summarize the bottom rationale bar explaining *why* each Huawei technology fits CARBON.

### Slide 10 — Working Prototype Demonstration (Proof of Implementation)
- **Suggested Presenter:** Buwule Ronald (Team Member)
- **Target Time:** 60 seconds (plus live demo or walkthrough video playback if time permits)
- **Key Message:** Show genuine, verifiable engineering proof—zero fabricated claims.
- **Talking Points:**
  - Point to the two live prototype screenshots: Onboarding Step 5 (showing the unified Field selector with Entertainment and subfields) and the My Growth dashboard (personalized to Uganda · YouTube · Entertainment).
  - Share our verified engineering evidence: `12/12` automated unit tests passing, `0` TypeScript errors, clean Vite production build, `27` openGauss SQL tables authored, and `0` console errors in live browser QA.
  - Mention that our complete recorded walkthrough video is available locally for judge playback, and state honestly that structured pilot user testing is our next milestone.

### Slide 11 — Innovation & Competitive Advantage
- **Suggested Presenter:** Buwule Ronald (Team Member)
- **Target Time:** 45 seconds
- **Key Message:** CARBON occupies a clear, defensible niche that neither social platforms, generic courses, nor agencies serve.
- **Talking Points:**
  - Walk down the green CARBON column: country-honest monetization, interactive game-like roadmap, works without becoming an influencer, built-in optional collaboration (`Find Experts`), and a native Huawei openGauss + MindSpore architecture.

### Slide 12 — Business Model
- **Suggested Presenter:** Buwule Ronald (Team Member)
- **Target Time:** 50–60 seconds
- **Key Message:** Core education stays free forever; revenue grows with practical business and institutional value.
- **Talking Points:**
  - Emphasize this is a **proposed revenue model** (no fabricated customer or revenue numbers).
  - Trace the top value flow: Free Core Learning → User Trust & Traction → Paid Growth Upgrades → B2B & Institutional Licensing.
  - Briefly explain the 4 tiers: Free Forever (essential education), Proposed Premium (AI personal growth & deep insights), Proposed SME Plan (verified business discovery & priority matching), and Proposed Institutional Licensing (universities, youth hubs, NGOs).

### Slide 13 — Impact & Market Opportunity
- **Suggested Presenter:** Muganzi Joel Jeison (Team Lead)
- **Target Time:** 45–50 seconds
- **Key Message:** Grounded exclusively in verified international data showing both global scale and acute regional need.
- **Talking Points:**
  - Cite the three verified macro indicators: **5.24B** global social media identities (DataReportal 2025), **7.7%–7.8%** mobile share of Africa's GDP (~$220B–$240B, GSMA), and the **>60%** Sub-Saharan Africa mobile internet usage gap driven largely by digital skills deficits and affordability (GSMA / World Bank).
  - Connect to CARBON's 4 impact pillars: youth self-employment from real skills, SME digital inclusion with existing phones, cross-skill collaboration, and digital safety.

### Slide 14 — Implementation Roadmap
- **Suggested Presenter:** Muganzi Joel Jeison (Team Lead)
- **Target Time:** 40–45 seconds
- **Key Message:** Disciplined, honest execution plan showing exactly what is done and what comes next.
- **Talking Points:**
  - **Phase 1 (Completed):** Working prototype, 8 fields incl. Entertainment, 6 verified countries, interactive winding roadmap, 27-table openGauss SQL schema, 12/12 tests.
  - **Phase 2 (Next Milestone):** Deploy live Huawei openGauss + ECS/APIG/IAM backend and conduct structured pilot testing with Ugandan students, SMEs, and creators.
  - **Phase 3 (Planned Scale):** MindSpore + ModelArts AI models, OBS data pipelines, official read-only OAuth 2.0 connectors, and regional expansion.

### Slide 15 — Closing & Team ArkOn
- **Suggested Presenter:** Muganzi Joel Jeison (Team Lead)
- **Target Time:** 20–30 seconds
- **Key Message:** End memorably and invite judges to Q&A and live prototype inspection.
- **Talking Points:**
  - Close with: *"You have the skill. CARBON helps the world discover it."*
  - Re-introduce **Team ArkOn** (Muganzi Joel Jeison, Alex Stackkens, Buwule Ronald, and Patron Mr. John Paul) and invite questions.

---

## Quick Judge Q&A Preparation Tips

1. **"Is the AI live right now?"**  
   *Honest answer:* "Not yet. The current prototype uses deterministic, unit-tested personalization rules across 8 fields, 7 platforms, and 6 verified countries. Our MindSpore + ModelArts AI layer is architected for Phase 3 once live learner data is persisted in Huawei openGauss during Phase 2."
2. **"Have you deployed openGauss on Huawei Cloud yet?"**  
   *Honest answer:* "We have authored and structured all 27 tables across Migrations `001` and `002` specifically for Huawei openGauss (`DBCOMPATIBILITY = 'PG'`). Live deployment on Huawei Cloud ECS + openGauss is our immediate Phase 2 milestone."
3. **"Have you conducted user testing?"**  
   *Honest answer:* "We have verified the application through 12 automated unit tests, strict TypeScript checks, production builds, and end-to-end browser QA. Structured pilot user testing with students, small businesses, and creators is scheduled for Phase 2 once backend persistence is live."
