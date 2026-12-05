-- ============================================================================
-- CARBON — Initial Huawei openGauss Relational Schema (Migration 001)
-- Target Database: Huawei openGauss (initialized with DBCOMPATIBILITY = 'PG')
-- Reference Docs: https://docs.opengauss.org/en/
--
-- Notes:
--   1. Uses standard PostgreSQL-compatible SQL types supported natively by
--      openGauss in PG compatibility mode (UUID/VARCHAR, INTEGER, NUMERIC,
--      BOOLEAN, TIMESTAMP WITH TIME ZONE, JSONB).
--   2. Avoids proprietary kernel-encrypted column types so standard drivers
--      (node-opengauss / pg with compatible auth) work cleanly.
--   3. Milestone 1 ships this schema without claiming an active database
--      connection; live persistence begins in Milestone 2.
-- ============================================================================

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id                  VARCHAR(36) PRIMARY KEY,
    email               VARCHAR(255) NOT NULL UNIQUE,
    password_hash       TEXT NOT NULL,
    role_type           VARCHAR(32) NOT NULL CHECK (role_type IN ('product_owner', 'content_creator', 'dual_role')),
    account_status      VARCHAR(24) NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'pending', 'suspended')),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. PROFILES
CREATE TABLE IF NOT EXISTS profiles (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    display_name        VARCHAR(120) NOT NULL,
    headline            VARCHAR(200) NOT NULL,
    bio                 TEXT,
    experience_level    VARCHAR(24) NOT NULL CHECK (experience_level IN ('Beginner', 'Developing', 'Intermediate', 'Advanced')),
    location            VARCHAR(120),
    avatar_url          TEXT,
    looking_for         TEXT,
    portfolio_highlight TEXT,
    current_level       SMALLINT NOT NULL DEFAULT 1 CHECK (current_level BETWEEN 1 AND 5),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. SKILLS & PROFILE_SKILLS
CREATE TABLE IF NOT EXISTS skills (
    id                  VARCHAR(36) PRIMARY KEY,
    name                VARCHAR(80) NOT NULL UNIQUE,
    category            VARCHAR(40) NOT NULL CHECK (category IN ('engineering', 'design', 'content', 'marketing', 'business', 'other'))
);

CREATE TABLE IF NOT EXISTS profile_skills (
    profile_id          VARCHAR(36) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    skill_id            VARCHAR(36) NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    proficiency_level   VARCHAR(24) NOT NULL DEFAULT 'Beginner' CHECK (proficiency_level IN ('Beginner', 'Developing', 'Intermediate', 'Advanced')),
    PRIMARY KEY (profile_id, skill_id)
);

-- 4. SOCIAL CHANNEL CONNECTIONS
CREATE TABLE IF NOT EXISTS social_channel_connections (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform            VARCHAR(24) NOT NULL CHECK (platform IN ('YouTube', 'TikTok', 'Instagram', 'Facebook', 'LinkedIn', 'X')),
    handle              VARCHAR(120) NOT NULL,
    external_account_id VARCHAR(120),
    connection_state    VARCHAR(24) NOT NULL DEFAULT 'not_connected' CHECK (connection_state IN ('demo_connected', 'not_connected', 'connection_planned', 'oauth_connected', 'revoked')),
    oauth_scopes        TEXT,
    last_synced_at      TIMESTAMP WITH TIME ZONE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, platform, handle)
);

-- 5. SOCIAL CHANNEL METRICS (Strict separation: Attention vs. Business Outcomes)
CREATE TABLE IF NOT EXISTS social_channel_metrics (
    id                      VARCHAR(36) PRIMARY KEY,
    channel_connection_id   VARCHAR(36) NOT NULL REFERENCES social_channel_connections(id) ON DELETE CASCADE,
    period_start            DATE NOT NULL,
    period_end              DATE NOT NULL,
    data_source             VARCHAR(24) NOT NULL DEFAULT 'demo' CHECK (data_source IN ('demo', 'official_api', 'manual_verified')),
    -- Attention metrics (evaluated per platform; never naively summed across platforms)
    followers               INTEGER NOT NULL DEFAULT 0 CHECK (followers >= 0),
    follower_delta_pct      NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    views                   INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0),
    reach                   INTEGER NOT NULL DEFAULT 0 CHECK (reach >= 0),
    likes                   INTEGER NOT NULL DEFAULT 0 CHECK (likes >= 0),
    comments                INTEGER NOT NULL DEFAULT 0 CHECK (comments >= 0),
    shares                  INTEGER NOT NULL DEFAULT 0 CHECK (shares >= 0),
    saves                   INTEGER NOT NULL DEFAULT 0 CHECK (saves >= 0),
    engagement_rate_pct     NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    -- Business outcome metrics
    link_clicks             INTEGER NOT NULL DEFAULT 0 CHECK (link_clicks >= 0),
    inquiries               INTEGER NOT NULL DEFAULT 0 CHECK (inquiries >= 0),
    qualified_leads         INTEGER NOT NULL DEFAULT 0 CHECK (qualified_leads >= 0),
    product_registrations   INTEGER NOT NULL DEFAULT 0 CHECK (product_registrations >= 0),
    app_downloads           INTEGER NOT NULL DEFAULT 0 CHECK (app_downloads >= 0),
    sales_count             INTEGER NOT NULL DEFAULT 0 CHECK (sales_count >= 0),
    attributed_revenue_usd  NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    recorded_at             TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. PRODUCTS AND SERVICES
CREATE TABLE IF NOT EXISTS products_and_services (
    id                  VARCHAR(36) PRIMARY KEY,
    owner_user_id       VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name                VARCHAR(140) NOT NULL,
    category            VARCHAR(48) NOT NULL,
    problem_solved      TEXT NOT NULL,
    target_audience     TEXT NOT NULL,
    website_or_demo_url TEXT,
    launch_stage        VARCHAR(24) NOT NULL DEFAULT 'beta' CHECK (launch_stage IN ('concept', 'beta', 'launched', 'scaling')),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. OPPORTUNITIES (Explicit transparent compensation required; never defaults to unpaid)
CREATE TABLE IF NOT EXISTS opportunities (
    id                      VARCHAR(36) PRIMARY KEY,
    owner_user_id           VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id              VARCHAR(36) REFERENCES products_and_services(id) ON DELETE SET NULL,
    title                   VARCHAR(180) NOT NULL,
    problem_solved          TEXT NOT NULL,
    target_audience         TEXT NOT NULL,
    content_needed          TEXT NOT NULL,
    preferred_platforms     VARCHAR(255) NOT NULL,
    experience_level        VARCHAR(24) NOT NULL CHECK (experience_level IN ('Beginner', 'Developing', 'Intermediate', 'Advanced')),
    expected_deliverables   TEXT NOT NULL,
    campaign_objective      TEXT NOT NULL,
    compensation_type       VARCHAR(32) NOT NULL CHECK (compensation_type IN ('paid_collaboration', 'revenue_sharing', 'skill_exchange', 'learning_partnership')),
    compensation_details    TEXT NOT NULL,
    timeline                VARCHAR(100) NOT NULL,
    status                  VARCHAR(24) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_discussion', 'matched', 'closed')),
    created_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. APPLICATIONS
CREATE TABLE IF NOT EXISTS applications (
    id                  VARCHAR(36) PRIMARY KEY,
    opportunity_id      VARCHAR(36) NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    creator_user_id     VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    proposed_format     TEXT NOT NULL,
    pitch_note          TEXT NOT NULL,
    terms_acknowledged  BOOLEAN NOT NULL DEFAULT TRUE,
    status              VARCHAR(24) NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'shortlisted', 'accepted', 'declined', 'withdrawn')),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (opportunity_id, creator_user_id)
);

-- 9. COLLABORATIONS
CREATE TABLE IF NOT EXISTS collaborations (
    id                      VARCHAR(36) PRIMARY KEY,
    opportunity_id          VARCHAR(36) REFERENCES opportunities(id) ON DELETE SET NULL,
    product_owner_id        VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    content_creator_id      VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    title                   VARCHAR(180) NOT NULL,
    compensation_summary    TEXT NOT NULL,
    growth_path_note        TEXT,
    current_workflow_step   SMALLINT NOT NULL DEFAULT 1 CHECK (current_workflow_step BETWEEN 1 AND 8),
    status                  VARCHAR(24) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused', 'cancelled')),
    owner_reflection        TEXT,
    creator_reflection      TEXT,
    started_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at            TIMESTAMP WITH TIME ZONE
);

-- 10. CAMPAIGNS
CREATE TABLE IF NOT EXISTS campaigns (
    id                  VARCHAR(36) PRIMARY KEY,
    collaboration_id    VARCHAR(36) NOT NULL REFERENCES collaborations(id) ON DELETE CASCADE,
    name                VARCHAR(160) NOT NULL,
    shared_objectives   TEXT NOT NULL,
    tracking_utm_tag    VARCHAR(100),
    start_date          DATE,
    end_date            DATE,
    status              VARCHAR(24) NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'in_production', 'published', 'reviewed'))
);

-- 11. CAMPAIGN DELIVERABLES
CREATE TABLE IF NOT EXISTS campaign_deliverables (
    id                  VARCHAR(36) PRIMARY KEY,
    campaign_id         VARCHAR(36) NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    assigned_user_id    VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    title               VARCHAR(180) NOT NULL,
    platform            VARCHAR(24) NOT NULL CHECK (platform IN ('YouTube', 'TikTok', 'Instagram', 'Facebook', 'LinkedIn', 'X')),
    content_format      VARCHAR(80) NOT NULL,
    due_date            DATE,
    published_url       TEXT,
    is_completed        BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at        TIMESTAMP WITH TIME ZONE
);

-- 12. LEADS AND CONVERSIONS
CREATE TABLE IF NOT EXISTS leads_and_conversions (
    id                  VARCHAR(36) PRIMARY KEY,
    campaign_id         VARCHAR(36) REFERENCES campaigns(id) ON DELETE SET NULL,
    deliverable_id      VARCHAR(36) REFERENCES campaign_deliverables(id) ON DELETE SET NULL,
    source_platform     VARCHAR(24) NOT NULL CHECK (source_platform IN ('YouTube', 'TikTok', 'Instagram', 'Facebook', 'LinkedIn', 'X')),
    conversion_type     VARCHAR(32) NOT NULL CHECK (conversion_type IN ('link_click', 'inquiry', 'qualified_lead', 'registration', 'app_download', 'sale')),
    quantity            INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 0),
    attributed_revenue  NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    verification_status VARCHAR(24) NOT NULL DEFAULT 'demo' CHECK (verification_status IN ('demo', 'self_reported', 'tracked_verified')),
    recorded_at         TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. LEARNING PROGRESS
CREATE TABLE IF NOT EXISTS learning_progress (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_slug         VARCHAR(80) NOT NULL,
    category            VARCHAR(60) NOT NULL,
    checklist_state     TEXT,
    is_completed        BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at        TIMESTAMP WITH TIME ZONE,
    UNIQUE (user_id, lesson_slug)
);

-- 14. GROWTH MILESTONES (Supports transparent CARBON Growth Index snapshots & progression tiers)
CREATE TABLE IF NOT EXISTS growth_milestones (
    id                          VARCHAR(36) PRIMARY KEY,
    user_id                     VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tier_level                  SMALLINT NOT NULL CHECK (tier_level BETWEEN 1 AND 5),
    tier_name                   VARCHAR(40) NOT NULL CHECK (tier_name IN ('Starter', 'Builder', 'Market Ready', 'Growth Partner', 'Impact Leader')),
    growth_index_score          SMALLINT CHECK (growth_index_score BETWEEN 0 AND 100),
    weight_business_outcomes    SMALLINT NOT NULL DEFAULT 35,
    weight_engagement           SMALLINT NOT NULL DEFAULT 25,
    weight_reliability          SMALLINT NOT NULL DEFAULT 20,
    weight_audience_growth      SMALLINT NOT NULL DEFAULT 20,
    evidence_summary            TEXT NOT NULL,
    achieved_at                 TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_growth_weights_sum CHECK (
        weight_business_outcomes + weight_engagement + weight_reliability + weight_audience_growth = 100
    )
);

-- ============================================================================
-- INDEXES FOR CORE QUERY PATHS
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_experience_level ON profiles(experience_level);
CREATE INDEX IF NOT EXISTS idx_opportunities_status_comp ON opportunities(status, compensation_type);
CREATE INDEX IF NOT EXISTS idx_collaborations_participants ON collaborations(product_owner_id, content_creator_id);
CREATE INDEX IF NOT EXISTS idx_channel_metrics_conn_period ON social_channel_metrics(channel_connection_id, period_end DESC);
CREATE INDEX IF NOT EXISTS idx_leads_campaign_platform ON leads_and_conversions(campaign_id, source_platform);
CREATE INDEX IF NOT EXISTS idx_learning_progress_user ON learning_progress(user_id, is_completed);
