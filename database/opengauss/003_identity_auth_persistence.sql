-- ============================================================================
-- WUKUZA — Identity, Sessions, Authorization & Onboarding Persistence
-- Target Database: Huawei openGauss (DBCOMPATIBILITY = 'PG')
-- Depends On: 001_initial_schema.sql, 002_education_monetization_expansion.sql
-- Forward-only migration. Never modify 001 or 002.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. EXTEND EXISTING ACCOUNT & PROFILE TABLES (no duplicate tables)
-- ----------------------------------------------------------------------------
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS email_verified_at       TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS last_login_at            TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS failed_login_attempts    INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS locked_until             TIMESTAMP WITH TIME ZONE;

ALTER TABLE profiles
    ADD COLUMN IF NOT EXISTS country_code            CHAR(2) REFERENCES countries(code) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS preferred_language      VARCHAR(8) NOT NULL DEFAULT 'en';

-- Onboarding may be saved partially, so platform and objective cannot be mandatory.
ALTER TABLE user_onboarding_profiles
    ALTER COLUMN primary_platform_id DROP NOT NULL,
    ALTER COLUMN main_objective DROP NOT NULL;

ALTER TABLE user_onboarding_profiles
    ADD COLUMN IF NOT EXISTS selected_field          VARCHAR(40),
    ADD COLUMN IF NOT EXISTS selected_subfield       VARCHAR(120),
    ADD COLUMN IF NOT EXISTS participation_pathway   VARCHAR(24),
    ADD COLUMN IF NOT EXISTS added_platforms_json    JSONB NOT NULL DEFAULT '[]'::jsonb;

-- ----------------------------------------------------------------------------
-- 2. SERVER-MANAGED SESSIONS (opaque token hash only; raw token lives in a cookie)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS auth_sessions (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash          CHAR(64) NOT NULL UNIQUE,
    csrf_token_hash     CHAR(64) NOT NULL,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_seen_at        TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at          TIMESTAMP WITH TIME ZONE,
    ip_address          VARCHAR(45),
    user_agent          VARCHAR(255)
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user_expiry ON auth_sessions(user_id, expires_at);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_expiry ON auth_sessions(expires_at);

-- ----------------------------------------------------------------------------
-- 3. SINGLE-USE, HASHED TOKENS FOR EMAIL VERIFICATION & PASSWORD RESET
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS auth_email_verification_tokens (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash          CHAR(64) NOT NULL UNIQUE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at             TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_auth_email_tokens_user ON auth_email_verification_tokens(user_id);

CREATE TABLE IF NOT EXISTS auth_password_reset_tokens (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash          CHAR(64) NOT NULL UNIQUE,
    requested_ip        VARCHAR(45),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at             TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_auth_reset_tokens_user ON auth_password_reset_tokens(user_id);

-- ----------------------------------------------------------------------------
-- 4. ROLE-BASED ACCESS CONTROL
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS auth_roles (
    code                VARCHAR(32) PRIMARY KEY,
    description         VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_permissions (
    code                VARCHAR(64) PRIMARY KEY,
    description         VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_role_permissions (
    role_code           VARCHAR(32) NOT NULL REFERENCES auth_roles(code) ON DELETE CASCADE,
    permission_code     VARCHAR(64) NOT NULL REFERENCES auth_permissions(code) ON DELETE CASCADE,
    PRIMARY KEY (role_code, permission_code)
);

CREATE TABLE IF NOT EXISTS auth_user_roles (
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_code           VARCHAR(32) NOT NULL REFERENCES auth_roles(code) ON DELETE CASCADE,
    granted_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_code)
);

-- ----------------------------------------------------------------------------
-- 5. AUTHENTICATION AUDIT EVENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS auth_audit_events (
    id                  VARCHAR(36) PRIMARY KEY,
    user_id             VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    event_type          VARCHAR(48) NOT NULL,
    outcome             VARCHAR(16) NOT NULL DEFAULT 'success'
                        CHECK (outcome IN ('success', 'failure')),
    ip_address          VARCHAR(45),
    user_agent          VARCHAR(255),
    metadata_json       JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_auth_audit_user_time ON auth_audit_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_auth_audit_event_time ON auth_audit_events(event_type, created_at DESC);

-- ----------------------------------------------------------------------------
-- 6. REFERENCE DATA REQUIRED BY FOREIGN KEYS
--    (Mirrors src/data/monetizationData.ts; the app remains the source for guidance.)
-- ----------------------------------------------------------------------------
INSERT INTO countries (code, name, region, has_verified_data) VALUES
    ('UG', 'Uganda', 'East Africa', TRUE),
    ('KE', 'Kenya', 'East Africa', TRUE),
    ('RW', 'Rwanda', 'East Africa', TRUE),
    ('NG', 'Nigeria', 'West Africa', TRUE),
    ('GB', 'United Kingdom', 'Europe', TRUE),
    ('US', 'United States', 'North America', TRUE),
    ('TZ', 'Tanzania', 'East Africa', FALSE),
    ('GH', 'Ghana', 'West Africa', FALSE),
    ('ZA', 'South Africa', 'Southern Africa', FALSE),
    ('ET', 'Ethiopia', 'East Africa', FALSE),
    ('EG', 'Egypt', 'North Africa', FALSE),
    ('IN', 'India', 'South Asia', FALSE),
    ('CA', 'Canada', 'North America', FALSE),
    ('DE', 'Germany', 'Europe', FALSE),
    ('FR', 'France', 'Europe', FALSE),
    ('BR', 'Brazil', 'South America', FALSE),
    ('AU', 'Australia', 'Oceania', FALSE),
    ('AE', 'United Arab Emirates', 'Middle East', FALSE),
    ('SG', 'Singapore', 'Southeast Asia', FALSE),
    ('PH', 'Philippines', 'Southeast Asia', FALSE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO social_platforms (id, name, tagline, official_policy_url) VALUES
    ('YouTube', 'YouTube', 'Long-form tutorials, demonstrations, and searchable evergreen content', 'https://support.google.com/youtube/answer/72851'),
    ('TikTok', 'TikTok', 'Fast organic short-form discovery for skills and local businesses', 'https://support.tiktok.com/'),
    ('Instagram', 'Instagram', 'Visual portfolio, reels, and DM-driven service inquiries', 'https://help.instagram.com/'),
    ('Facebook', 'Facebook', 'Local community reach, pages, groups, and WhatsApp customer flow', 'https://www.facebook.com/business/help'),
    ('LinkedIn', 'LinkedIn', 'Professional reputation, B2B leads, and employment opportunities', 'https://www.linkedin.com/help/linkedin'),
    ('X', 'X', 'Build-in-public updates, technical audience, and early adopters', 'https://help.x.com/'),
    ('Pinterest', 'Pinterest', 'Evergreen visual search traffic for products and tutorials', 'https://help.pinterest.com/')
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 7. ROLE AND PERMISSION CATALOGUE
-- ----------------------------------------------------------------------------
INSERT INTO auth_roles (code, description) VALUES
    ('user', 'Standard WUKUZA learner'),
    ('mentor', 'Experienced user who can review other profiles'),
    ('content_manager', 'Manages curriculum and content records'),
    ('country_verifier', 'Maintains country monetization verification data'),
    ('admin', 'Full platform administration')
ON CONFLICT (code) DO NOTHING;

INSERT INTO auth_permissions (code, description) VALUES
    ('profile:read', 'Read own account and profile'),
    ('profile:update', 'Update own account and profile'),
    ('onboarding:read', 'Read own onboarding responses'),
    ('onboarding:update', 'Update own onboarding responses'),
    ('users:read', 'Read other users'' public-safe account summaries'),
    ('users:manage', 'Manage user accounts, roles, and status'),
    ('content:manage', 'Manage curriculum and content records'),
    ('country:verify', 'Maintain country monetization verification data'),
    ('admin:all', 'Unrestricted administrative access')
ON CONFLICT (code) DO NOTHING;

INSERT INTO auth_role_permissions (role_code, permission_code) VALUES
    ('user', 'profile:read'),
    ('user', 'profile:update'),
    ('user', 'onboarding:read'),
    ('user', 'onboarding:update'),
    ('mentor', 'profile:read'),
    ('mentor', 'users:read'),
    ('content_manager', 'content:manage'),
    ('country_verifier', 'country:verify'),
    ('admin', 'profile:read'),
    ('admin', 'profile:update'),
    ('admin', 'onboarding:read'),
    ('admin', 'onboarding:update'),
    ('admin', 'users:read'),
    ('admin', 'users:manage'),
    ('admin', 'content:manage'),
    ('admin', 'country:verify'),
    ('admin', 'admin:all')
ON CONFLICT (role_code, permission_code) DO NOTHING;
