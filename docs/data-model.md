# CARBON — Relational Data Model (Huawei openGauss)

Target Engine: **Huawei openGauss** initialized with `DBCOMPATIBILITY = 'PG'`.

## Migration 001 — Core Users, Analytics & Optional Collaboration (`001_initial_schema.sql`)
1. `users` — Account credentials, role type, status.
2. `profiles` — Public display name, experience level, location, portfolio highlight.
3. `skills` & `profile_skills` — Normalized skill catalog and profile mappings.
4. `social_channel_connections` — Official OAuth/demo channel states (never stores passwords).
5. `social_channel_metrics` — Strict separation between Attention metrics (followers, views, reach, engagement) and Business outcome metrics (link clicks, inquiries, leads, downloads, sales).
6. `products_and_services` — User products/businesses being marketed.
7. `opportunities` & `opportunity_applications` — Optional collaboration briefs with explicit transparent compensation terms.
8. `collaborations`, `collaboration_workflow_steps`, `collaboration_deliverables`, `campaign_results` — Optional structured project workspace.
9. `growth_index_snapshots` — Auditable provisional `35/25/20/20` snapshots.

## Migration 002 — Education-First & Country Monetization Expansion (`002_education_monetization_expansion.sql`)
1. `countries` — ISO alpha-2 country registry with `has_verified_data` flag (`UG` default).
2. `social_platforms` — All 7 supported platforms (`YouTube`, `TikTok`, `Instagram`, `Facebook`, `LinkedIn`, `X`, `Pinterest`) with official policy URLs and OAuth readiness status.
3. `country_platform_monetization` — Country × Platform direct payout availability (`Officially available`, `Limited features`, `Not directly available`, `Indirect business model`, `Needs verification`), eligibility rules, indirect methods, `verification_status`, `last_verified_date`, and `official_sources_json`.
4. `user_onboarding_profiles` — Persisted 6-step onboarding preferences: country, primary platform, existing experience, skills/passions/teaching inputs, main objective, LinkedIn goals, face/faceless preference, equipment JSON, and saved niche direction.
5. `user_platforms` — Multi-platform learning enrollments preserving progress across platform switches.
6. `learning_paths` — Per-platform curriculum container and 11-dimension guide JSON.
7. `learning_levels` — Ordered curriculum levels (e.g. YouTube Levels 1–8) including optional Level 5 `green_flags_json`, `red_flags_json`, and `policy_links_json`.
8. `learning_lessons` — Individual lessons with `production_track` (`all`, `face`, `faceless`), key points, action checklists, and official reference URLs.
9. `practical_assignments` & `user_assignment_submissions` — One hands-on deliverable per level and learner submissions.
10. `success_stories` — Country- and platform-indexed educational inspiration records enforcing `verification_status IN ('Verified Public Example', 'Illustrative Sample')` with category, optional verified visual asset URL (`imageUrl`, `imagePosition`), educational prompt (`headlinePrompt`), demonstrated skills (`skillsDemonstrated`), beginner takeaway (`beginnerLesson`), alternative approach for other crafts (`alternativeApproach`), source label, clickable public URL, and verification date. Third-party images must be cleared for public use before production launch.
11. `manual_business_outcome_logs` — Learner-logged clicks, inquiries, leads, and sales requiring zero API access.
12. `expert_service_listings` — Optional service offerings and rate notes for `Find Experts`.
