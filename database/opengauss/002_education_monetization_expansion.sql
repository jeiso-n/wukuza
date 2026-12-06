-- ============================================================================
-- CARBON — Education-First & Country Monetization Schema Expansion (Migration 002)
-- Target Database: Huawei openGauss (initialized with DBCOMPATIBILITY = 'PG')
-- Depends On: 001_initial_schema.sql (non-destructive expansion)
-- Reference Docs: https://docs.opengauss.org/en/
--
-- Notes:
--   1. Extends CARBON's initial collaboration schema to support personalized
--      6-step onboarding, country-specific direct/indirect monetization rules,
--      multi-platform 8-level curricula, practical assignments, verified public
--      success stories, manual business outcome logs, and optional expert
--      service listings.
--   2. No live openGauss database connection is claimed in this prototype;
--      DDL is authored for clean execution once a live openGauss instance is
--      provisioned in Milestone 2/3.
-- ============================================================================

-- 1. COUNTRIES (ISO-3166-1 alpha-2 codes; Uganda default for regional pilots)
CREATE TABLE IF NOT EXISTS countries (
    code                CHAR(2) PRIMARY KEY,
    name                VARCHAR(100) NOT NULL UNIQUE,
    region              VARCHAR(64) NOT NULL,
    has_verified_data   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. SOCIAL PLATFORMS (Supports all 7 CARBON platforms including Pinterest)
CREATE TABLE IF NOT EXISTS social_platforms (
    id                  VARCHAR(32) PRIMARY KEY,
    name                VARCHAR(40) NOT NULL UNIQUE,
    tagline             VARCHAR(240) NOT NULL,
    official_policy_url TEXT NOT NULL,
    oauth_status        VARCHAR(32) NOT NULL DEFAULT 'planned'
                        CHECK (oauth_status IN ('available', 'planned', 'manual_only')),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. COUNTRY x PLATFORM MONETIZATION ELIGIBILITY (Verified vs. Needs verification)
CREATE TABLE IF NOT EXISTS country_platform_monetization (
    id                      VARCHAR(36) PRIMARY KEY,
    country_code            CHAR(2) NOT NULL REFERENCES countries(code) ON DELETE CASCADE,
    platform_id             VARCHAR(32) NOT NULL REFERENCES social_platforms(id) ON DELETE CASCADE,
    direct_availability     VARCHAR(32) NOT NULL
                            CHECK (direct_availability IN (
                                'Officially available',
                                'Limited features',
                                'Not directly available',
                                'Indirect business model',
                                'Needs verification'
                            )),
    direct_summary          TEXT NOT NULL,
    supported_features_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    eligibility_rules_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
    ad_revenue_explanation  TEXT NOT NULL,
    indirect_methods_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
    official_sources_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
    verification_status     VARCHAR(24) NOT NULL DEFAULT 'Needs verification'
                            CHECK (verification_status IN ('Verified', 'Needs verification')),
    last_verified_date      DATE,
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (country_code, platform_id)
);

-- 4. USER ONBOARDING PROFILES (Personalizes learning path, tools, and niche)
CREATE TABLE IF NOT EXISTS user_onboarding_profiles (
    user_id                 VARCHAR(36) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    country_code            CHAR(2) NOT NULL DEFAULT 'UG' REFERENCES countries(code),
    primary_platform_id     VARCHAR(32) NOT NULL REFERENCES social_platforms(id),
    onboarding_completed    BOOLEAN NOT NULL DEFAULT FALSE,
    has_used_platform       BOOLEAN NOT NULL DEFAULT FALSE,
    has_existing_account    BOOLEAN NOT NULL DEFAULT FALSE,
    has_existing_audience   BOOLEAN NOT NULL DEFAULT FALSE,
    platform_interest_note  TEXT,
    skills_summary          TEXT,
    passions_summary        TEXT,
    asked_for_help_with     TEXT,
    can_teach_summary       TEXT,
    main_objective          VARCHAR(120) NOT NULL,
    linkedin_goals_json     JSONB NOT NULL DEFAULT '[]'::jsonb,
    content_preference      VARCHAR(16) NOT NULL DEFAULT 'unsure'
                            CHECK (content_preference IN ('face', 'faceless', 'both', 'unsure')),
    equipment_json          JSONB NOT NULL DEFAULT '{}'::jsonb,
    selected_niche_title    VARCHAR(160),
    selected_niche_angle    TEXT,
    selected_niche_audience VARCHAR(200),
    updated_at              TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. USER PLATFORMS (Multi-platform learning without losing prior progress)
CREATE TABLE IF NOT EXISTS user_platforms (
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform_id         VARCHAR(32) NOT NULL REFERENCES social_platforms(id) ON DELETE CASCADE,
    is_primary          BOOLEAN NOT NULL DEFAULT FALSE,
    added_at            TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, platform_id)
);

-- 6. LEARNING PATHS (Platform-specific structured curricula)
CREATE TABLE IF NOT EXISTS learning_paths (
    id                  VARCHAR(36) PRIMARY KEY,
    platform_id         VARCHAR(32) NOT NULL UNIQUE REFERENCES social_platforms(id) ON DELETE CASCADE,
    title               VARCHAR(160) NOT NULL,
    overview_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_published        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. LEARNING LEVELS (e.g., YouTube Levels 1 through 8)
CREATE TABLE IF NOT EXISTS learning_levels (
    id                  VARCHAR(36) PRIMARY KEY,
    learning_path_id    VARCHAR(36) NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
    level_number        SMALLINT NOT NULL CHECK (level_number >= 1),
    title               VARCHAR(160) NOT NULL,
    subtitle            VARCHAR(200) NOT NULL,
    focus_summary       TEXT NOT NULL,
    green_flags_json    JSONB NOT NULL DEFAULT '[]'::jsonb,
    red_flags_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
    policy_links_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
    UNIQUE (learning_path_id, level_number)
);

-- 8. LEARNING LESSONS (Supports Face, Faceless, or Universal tracks)
CREATE TABLE IF NOT EXISTS learning_lessons (
    id                      VARCHAR(36) PRIMARY KEY,
    learning_level_id       VARCHAR(36) NOT NULL REFERENCES learning_levels(id) ON DELETE CASCADE,
    sort_order              SMALLINT NOT NULL DEFAULT 1,
    title                   VARCHAR(180) NOT NULL,
    duration_minutes        SMALLINT NOT NULL DEFAULT 5 CHECK (duration_minutes > 0),
    summary                 TEXT NOT NULL,
    key_points_json         JSONB NOT NULL DEFAULT '[]'::jsonb,
    checklist_json          JSONB NOT NULL DEFAULT '[]'::jsonb,
    production_track        VARCHAR(16) NOT NULL DEFAULT 'all'
                            CHECK (production_track IN ('all', 'face', 'faceless')),
    official_reference_url  TEXT
);

-- 9. PRACTICAL ASSIGNMENTS (One hands-on deliverable per level)
CREATE TABLE IF NOT EXISTS practical_assignments (
    id                  VARCHAR(36) PRIMARY KEY,
    learning_level_id   VARCHAR(36) NOT NULL UNIQUE REFERENCES learning_levels(id) ON DELETE CASCADE,
    title               VARCHAR(180) NOT NULL,
    prompt              TEXT NOT NULL,
    example_placeholder TEXT
);

-- 10. USER ASSIGNMENT SUBMISSIONS
CREATE TABLE IF NOT EXISTS user_assignment_submissions (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assignment_id       VARCHAR(36) NOT NULL REFERENCES practical_assignments(id) ON DELETE CASCADE,
    response_text       TEXT NOT NULL,
    submitted_at        TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, assignment_id)
);

-- 11. SUCCESS STORIES (Strict distinction: Verified Public Example vs Illustrative Sample)
CREATE TABLE IF NOT EXISTS success_stories (
    id                  VARCHAR(36) PRIMARY KEY,
    name                VARCHAR(160) NOT NULL,
    country_code        CHAR(2) NOT NULL REFERENCES countries(code),
    scope               VARCHAR(20) NOT NULL CHECK (scope IN ('Local', 'Regional', 'International')),
    platform_id         VARCHAR(32) NOT NULL REFERENCES social_platforms(id),
    niche               VARCHAR(160) NOT NULL,
    known_for           TEXT NOT NULL,
    content_type        TEXT NOT NULL,
    professional_use    TEXT NOT NULL,
    public_url          TEXT NOT NULL,
    beginner_lesson     TEXT NOT NULL,
    verification_status VARCHAR(32) NOT NULL
                        CHECK (verification_status IN ('Verified Public Example', 'Illustrative Sample')),
    source_label        VARCHAR(200) NOT NULL,
    last_verified_date  DATE NOT NULL
);

-- 12. MANUAL BUSINESS OUTCOME LOGS (Tracks real inquiries, clicks, leads & sales without API lock-in)
CREATE TABLE IF NOT EXISTS manual_business_outcome_logs (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform_id         VARCHAR(32) NOT NULL REFERENCES social_platforms(id),
    log_date            DATE NOT NULL DEFAULT CURRENT_DATE,
    note                TEXT NOT NULL,
    link_clicks         INTEGER NOT NULL DEFAULT 0 CHECK (link_clicks >= 0),
    inquiries           INTEGER NOT NULL DEFAULT 0 CHECK (inquiries >= 0),
    leads               INTEGER NOT NULL DEFAULT 0 CHECK (leads >= 0),
    sales               INTEGER NOT NULL DEFAULT 0 CHECK (sales >= 0),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. EXPERT SERVICE LISTINGS (Optional paid/collaborative production services)
CREATE TABLE IF NOT EXISTS expert_service_listings (
    id                  VARCHAR(36) PRIMARY KEY,
    profile_id          VARCHAR(36) NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    service_title       VARCHAR(160) NOT NULL,
    service_category    VARCHAR(64) NOT NULL,
    rate_note           VARCHAR(120),
    deliverable_summary TEXT NOT NULL,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Helpful composite indexes for country-first and platform-first queries
CREATE INDEX IF NOT EXISTS idx_monetization_country_platform
    ON country_platform_monetization (country_code, platform_id);

CREATE INDEX IF NOT EXISTS idx_stories_country_platform_scope
    ON success_stories (country_code, platform_id, scope);

CREATE INDEX IF NOT EXISTS idx_manual_outcomes_user_date
    ON manual_business_outcome_logs (user_id, log_date DESC);

CREATE INDEX IF NOT EXISTS idx_expert_services_category
    ON expert_service_listings (service_category, is_active);
