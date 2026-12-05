# CARBON — Data Model

The CARBON data model mirrors the 14-table Huawei openGauss relational schema in `database/opengauss/001_initial_schema.sql` and maps 1-to-1 with the TypeScript interfaces in `src/types/carbon.ts`.

---

## 1. Entity Relationship Summary

```
users (1) ──── (1) profiles (1) ──── (N) profile_skills (N) ──── (1) skills
  │
  ├── (N) products_and_services (1) ──── (N) opportunities (1) ──── (N) applications
  │                                            │
  │                                            ▼
  ├── (N) collaborations (owner + creator) ── (N) campaigns ── (N) campaign_deliverables
  │                                                │                     │
  │                                                └────── (N) leads_and_conversions
  │
  ├── (N) social_channel_connections (1) ──── (N) social_channel_metrics
  ├── (N) learning_progress
  └── (N) growth_milestones
```

---

## 2. Core Tables & Responsibilities

| Table | Purpose | Key Constraints |
| :--- | :--- | :--- |
| `users` | Account identity and role capability (`product_owner`, `content_creator`, `dual_role`). | Unique email; explicit role check. |
| `profiles` | Public member profile, experience level, location, looking-for brief, and current progression level (`1–5`). | 1-to-1 with `users`. |
| `skills` & `profile_skills` | Normalized taxonomy of technical, creative, and marketing skills attached to profiles. | Composite primary key `(profile_id, skill_id)`. |
| `social_channel_connections` | Connected or planned external platform channels (`demo_connected`, `not_connected`, `connection_planned`, `oauth_connected`). | Unique `(user_id, platform, handle)`. |
| `social_channel_metrics` | Time-windowed channel snapshots strictly separating **Attention** columns (`followers`, `views`, `reach`, `likes`, `comments`, `shares`, `saves`, `engagement_rate_pct`) from **Business** columns (`link_clicks`, `inquiries`, `qualified_leads`, `product_registrations`, `app_downloads`, `sales_count`, `attributed_revenue_usd`). | Non-negative checks; tagged by `data_source`. |
| `products_and_services` | Tangible apps, tools, or services owned by builders/businesses. | Linked to `owner_user_id`. |
| `opportunities` | Structured collaboration briefs with deliverables, target audience, objective, and timeline. | `compensation_type` must be one of `paid_collaboration`, `revenue_sharing`, `skill_exchange`, `learning_partnership`. |
| `applications` | Creator proposals expressing interest in an opportunity with proposed format and terms acknowledgment. | Unique `(opportunity_id, creator_user_id)`. |
| `collaborations` | Active or completed partnerships tracking the 8-step workflow (`1–8`), terms summary, growth path, and mutual reflections. | References both `product_owner_id` and `content_creator_id`. |
| `campaigns` | Named marketing campaign executed within a collaboration, with shared objectives and UTM tracking tag. | Belongs to `collaborations`. |
| `campaign_deliverables` | Individual videos, posts, or assets assigned to owner/creator with completion state and due date. | Drives collaboration reliability metrics. |
| `leads_and_conversions` | Recorded business conversion events attributed to campaigns and deliverables. | Explicit `verification_status` (`demo`, `self_reported`, `tracked_verified`). |
| `learning_progress` | Tracks completed practical lessons and action checklists per user. | Unique `(user_id, lesson_slug)`. |
| `growth_milestones` | Historical progression tiers and transparent CARBON Growth Index snapshots with weight audit trail. | `CHECK` constraint enforces weight sum = `100`. |

---

## 3. CARBON Growth Index Formula (Provisional Prototype Model)

$$\text{Growth Index} = \frac{S_{\text{business}} \cdot W_1 + S_{\text{engagement}} \cdot W_2 + S_{\text{reliability}} \cdot W_3 + S_{\text{growth}} \cdot W_4}{100}$$

- **Default provisional weights:** $W_1 = 35\%$ (Business outcomes), $W_2 = 25\%$ (Meaningful engagement), $W_3 = 20\%$ (Collaboration reliability & delivery), $W_4 = 20\%$ (Consistent audience growth).
- **Data sufficiency gate:** If no channel is connected or no collaboration deliverables exist, the engine returns `hasEnoughData: false` and renders `"Not enough data yet"` rather than fabricating a score.
- **No cross-platform follower summing:** Audience growth is evaluated per channel period-over-period percentage delta rather than summing raw follower totals across incompatible platforms.
