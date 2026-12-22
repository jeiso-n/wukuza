-- ============================================================================
-- WUKUZA — Full Verified Backend Expansion (Migration 003)
-- Target Database: Huawei openGauss (initialized with DBCOMPATIBILITY = 'PG')
-- Depends On: 001_initial_schema.sql, 002_education_monetization_expansion.sql
-- Reference Docs: https://docs.opengauss.org/en/
--
-- Notes:
--   1. Non-destructive expansion supporting persistent user sessions,
--      cloud-synced learning progress, per-user Growth Index weights
--      enforcing SUM = 100, Huawei Cloud OBS artifact checksum tracking,
--      and non-PII service telemetry for competition diagnostics.
--   2. Safe to execute repeatedly (uses IF NOT EXISTS guards).
-- ============================================================================

-- 1. Extend user_onboarding_profiles for full WUKUZA personalization state
ALTER TABLE user_onboarding_profiles
    ADD COLUMN IF NOT EXISTS selected_field VARCHAR(32) NOT NULL DEFAULT 'technology';

ALTER TABLE user_onboarding_profiles
    ADD COLUMN IF NOT EXISTS selected_subfield VARCHAR(120);

ALTER TABLE user_onboarding_profiles
    ADD COLUMN IF NOT EXISTS participation_pathway VARCHAR(24) NOT NULL DEFAULT 'create'
    CHECK (participation_pathway IN ('create', 'commission', 'coordinate'));

ALTER TABLE user_onboarding_profiles
    ADD COLUMN IF NOT EXISTS added_platforms_json JSONB NOT NULL DEFAULT '["YouTube"]'::jsonb;

ALTER TABLE user_onboarding_profiles
    ADD COLUMN IF NOT EXISTS active_platform_id VARCHAR(32) NOT NULL DEFAULT 'YouTube';

-- 2. USER SESSIONS (Revocable SHA-256 hashed bearer tokens)
CREATE TABLE IF NOT EXISTS user_sessions (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_sha256        VARCHAR(64) NOT NULL UNIQUE,
    user_agent          VARCHAR(255),
    expires_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at          TIMESTAMP WITH TIME ZONE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. USER LEARNING STATES (Synced roadmap progress, checklists, activities & connections)
CREATE TABLE IF NOT EXISTS user_learning_states (
    user_id                     VARCHAR(36) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    active_perspective          VARCHAR(16) NOT NULL DEFAULT 'creator'
                                CHECK (active_perspective IN ('owner', 'creator')),
    completed_lessons_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
    completed_checklists_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
    completed_activities_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
    assignment_responses_json   JSONB NOT NULL DEFAULT '{}'::jsonb,
    connected_profile_ids_json  JSONB NOT NULL DEFAULT '[]'::jsonb,
    simulate_insufficient_data  BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at                  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. USER GROWTH WEIGHTS (Strict relational CHECK: weights must sum to 100)
CREATE TABLE IF NOT EXISTS user_growth_weights (
    user_id                     VARCHAR(36) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    weight_business_outcomes    SMALLINT NOT NULL DEFAULT 35 CHECK (weight_business_outcomes BETWEEN 0 AND 100),
    weight_engagement           SMALLINT NOT NULL DEFAULT 25 CHECK (weight_engagement BETWEEN 0 AND 100),
    weight_reliability          SMALLINT NOT NULL DEFAULT 20 CHECK (weight_reliability BETWEEN 0 AND 100),
    weight_audience_growth      SMALLINT NOT NULL DEFAULT 20 CHECK (weight_audience_growth BETWEEN 0 AND 100),
    updated_at                  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_user_growth_weights_sum CHECK (
        weight_business_outcomes + weight_engagement + weight_reliability + weight_audience_growth = 100
    )
);

-- 5. HUAWEI CLOUD OBS MEDIA & VERIFIED ARTIFACTS
CREATE TABLE IF NOT EXISTS obs_media_objects (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    bucket_name         VARCHAR(120) NOT NULL,
    object_key          VARCHAR(255) NOT NULL UNIQUE,
    artifact_type       VARCHAR(48) NOT NULL
                        CHECK (artifact_type IN ('progress_certificate', 'assignment_portfolio', 'campaign_report')),
    title               VARCHAR(180) NOT NULL,
    content_type        VARCHAR(80) NOT NULL,
    byte_size           INTEGER NOT NULL CHECK (byte_size >= 0),
    sha256_checksum     CHAR(64) NOT NULL,
    storage_backend     VARCHAR(32) NOT NULL
                        CHECK (storage_backend IN ('huawei_obs', 'local_obs_mirror')),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. HUAWEI SERVICE TELEMETRY EVENTS (Non-PII operational diagnostics)
CREATE TABLE IF NOT EXISTS huawei_telemetry_events (
    id                  VARCHAR(36) PRIMARY KEY,
    service_component   VARCHAR(48) NOT NULL,
    event_type          VARCHAR(64) NOT NULL,
    provider            VARCHAR(48),
    latency_ms          INTEGER NOT NULL DEFAULT 0 CHECK (latency_ms >= 0),
    status_code         SMALLINT NOT NULL DEFAULT 200,
    metadata_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
    recorded_at         TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Helpful indexes for sessions, OBS artifacts, and telemetry
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_active
    ON user_sessions (user_id, revoked_at, expires_at);

CREATE INDEX IF NOT EXISTS idx_obs_media_user_created
    ON obs_media_objects (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_huawei_telemetry_component_time
    ON huawei_telemetry_events (service_component, recorded_at DESC);
