-- ============================================================================
-- WUKUZA — Learning Progress Persistence
-- Target Database: Huawei openGauss (DBCOMPATIBILITY = 'PG')
-- Depends On: 001, 002, 003. Forward-only migration; never modify earlier files.
-- ============================================================================

-- 1. ACTIVITY COMPLETIONS (interactive roadmap challenges)
CREATE TABLE IF NOT EXISTS learning_activity_completions (
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_id         VARCHAR(80) NOT NULL,
    completed_at        TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, activity_id)
);

-- 2. CHECKLIST ITEM COMPLETIONS
CREATE TABLE IF NOT EXISTS learning_checklist_completions (
    user_id             VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    checklist_id        VARCHAR(80) NOT NULL,
    completed_at        TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, checklist_id)
);

-- 3. ASSIGNMENT RESPONSES
-- Assignment identifiers come from the TypeScript curriculum (src/data/curriculumData.ts),
-- which is not yet mirrored into practical_assignments. Drop the FK to that empty table and
-- widen the identifier so real curriculum assignment ids can be stored.
ALTER TABLE user_assignment_submissions
    DROP CONSTRAINT IF EXISTS user_assignment_submissions_assignment_id_fkey;

ALTER TABLE user_assignment_submissions
    ALTER COLUMN assignment_id TYPE VARCHAR(80);

CREATE INDEX IF NOT EXISTS idx_assignment_submissions_user
    ON user_assignment_submissions(user_id);
