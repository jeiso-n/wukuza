import type { QueryResultRow } from 'pg';
import type { Database } from '../../db/pool';
import { generateId } from '../auth/tokens';

export interface OutcomeLogRecord {
  id: string;
  date: string;
  platform: string;
  note: string;
  linkClicks: number;
  inquiries: number;
  leads: number;
  sales: number;
}

export interface OutcomeLogInput {
  platform: string;
  note: string;
  linkClicks: number;
  inquiries: number;
  leads: number;
  sales: number;
}

export interface LearningSnapshot {
  completedLessonIds: string[];
  completedChecklistIds: string[];
  completedActivityIds: string[];
  assignmentResponses: Record<string, string>;
  outcomeLogs: OutcomeLogRecord[];
  activePlatform: string | null;
  addedPlatforms: string[];
}

interface OutcomeRow extends QueryResultRow {
  id: string;
  log_date: Date;
  platform_id: string;
  note: string;
  link_clicks: number;
  inquiries: number;
  leads: number;
  sales: number;
}

const mapOutcome = (row: OutcomeRow): OutcomeLogRecord => ({
  id: row.id,
  date: row.log_date.toISOString().slice(0, 10),
  platform: row.platform_id,
  note: row.note,
  linkClicks: row.link_clicks,
  inquiries: row.inquiries,
  leads: row.leads,
  sales: row.sales,
});

export class LearningRepository {
  constructor(private readonly db: Database) {}

  async getSnapshot(userId: string): Promise<LearningSnapshot> {
    const [lessons, checklists, activities, assignments, outcomes, platforms] = await Promise.all([
      this.db.query<{ lesson_slug: string }>(
        `SELECT lesson_slug FROM learning_progress
          WHERE user_id = $1 AND is_completed = TRUE ORDER BY lesson_slug`,
        [userId]
      ),
      this.db.query<{ checklist_id: string }>(
        `SELECT checklist_id FROM learning_checklist_completions
          WHERE user_id = $1 ORDER BY checklist_id`,
        [userId]
      ),
      this.db.query<{ activity_id: string }>(
        `SELECT activity_id FROM learning_activity_completions
          WHERE user_id = $1 ORDER BY activity_id`,
        [userId]
      ),
      this.db.query<{ assignment_id: string; response_text: string }>(
        `SELECT assignment_id, response_text FROM user_assignment_submissions
          WHERE user_id = $1 ORDER BY assignment_id`,
        [userId]
      ),
      this.db.query<OutcomeRow>(
        `SELECT id, log_date, platform_id, note, link_clicks, inquiries, leads, sales
           FROM manual_business_outcome_logs
          WHERE user_id = $1 ORDER BY log_date DESC, created_at DESC`,
        [userId]
      ),
      this.db.query<{ platform_id: string; is_primary: boolean }>(
        `SELECT platform_id, is_primary FROM user_platforms
          WHERE user_id = $1 ORDER BY is_primary DESC, platform_id`,
        [userId]
      ),
    ]);

    return {
      completedLessonIds: lessons.rows.map((row) => row.lesson_slug),
      completedChecklistIds: checklists.rows.map((row) => row.checklist_id),
      completedActivityIds: activities.rows.map((row) => row.activity_id),
      assignmentResponses: Object.fromEntries(
        assignments.rows.map((row) => [row.assignment_id, row.response_text])
      ),
      outcomeLogs: outcomes.rows.map(mapOutcome),
      activePlatform: platforms.rows.find((row) => row.is_primary)?.platform_id ?? null,
      addedPlatforms: platforms.rows.map((row) => row.platform_id),
    };
  }

  async setLessonCompleted(
    userId: string,
    lessonId: string,
    completed: boolean
  ): Promise<void> {
    if (!completed) {
      await this.db.query(
        'DELETE FROM learning_progress WHERE user_id = $1 AND lesson_slug = $2',
        [userId, lessonId]
      );
      return;
    }
    await this.db.query(
      `INSERT INTO learning_progress (id, user_id, lesson_slug, category, is_completed, completed_at)
       VALUES ($1, $2, $3, 'lesson', TRUE, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, lesson_slug) DO UPDATE
         SET is_completed = TRUE, completed_at = CURRENT_TIMESTAMP`,
      [generateId(), userId, lessonId]
    );
  }

  async setChecklistCompleted(
    userId: string,
    checklistId: string,
    completed: boolean
  ): Promise<void> {
    if (!completed) {
      await this.db.query(
        'DELETE FROM learning_checklist_completions WHERE user_id = $1 AND checklist_id = $2',
        [userId, checklistId]
      );
      return;
    }
    await this.db.query(
      `INSERT INTO learning_checklist_completions (user_id, checklist_id)
       VALUES ($1, $2) ON CONFLICT (user_id, checklist_id) DO NOTHING`,
      [userId, checklistId]
    );
  }

  async completeActivity(userId: string, activityId: string): Promise<void> {
    await this.db.query(
      `INSERT INTO learning_activity_completions (user_id, activity_id)
       VALUES ($1, $2) ON CONFLICT (user_id, activity_id) DO NOTHING`,
      [userId, activityId]
    );
  }

  async saveAssignment(
    userId: string,
    assignmentId: string,
    response: string
  ): Promise<void> {
    await this.db.query(
      `INSERT INTO user_assignment_submissions (id, user_id, assignment_id, response_text)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, assignment_id) DO UPDATE
         SET response_text = EXCLUDED.response_text, updated_at = CURRENT_TIMESTAMP`,
      [generateId(), userId, assignmentId, response]
    );
  }

  async addOutcomeLog(userId: string, input: OutcomeLogInput): Promise<OutcomeLogRecord> {
    const result = await this.db.query<OutcomeRow>(
      `INSERT INTO manual_business_outcome_logs
         (id, user_id, platform_id, note, link_clicks, inquiries, leads, sales)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, log_date, platform_id, note, link_clicks, inquiries, leads, sales`,
      [
        generateId(),
        userId,
        input.platform,
        input.note,
        input.linkClicks,
        input.inquiries,
        input.leads,
        input.sales,
      ]
    );
    return mapOutcome(result.rows[0] as OutcomeRow);
  }

  async setActivePlatform(userId: string, platform: string): Promise<void> {
    await this.db.withTransaction(async (client) => {
      await client.query('UPDATE user_platforms SET is_primary = FALSE WHERE user_id = $1', [
        userId,
      ]);
      await client.query(
        `INSERT INTO user_platforms (user_id, platform_id, is_primary)
         VALUES ($1, $2, TRUE)
         ON CONFLICT (user_id, platform_id) DO UPDATE SET is_primary = TRUE`,
        [userId, platform]
      );
    });
  }

  async platformExists(platformId: string): Promise<boolean> {
    const result = await this.db.query('SELECT 1 FROM social_platforms WHERE id = $1', [
      platformId,
    ]);
    return result.rows.length > 0;
  }

  /**
   * One-time import of pre-existing browser progress. Only inserts missing rows,
   * so it is safe to retry.
   */
  async importSnapshot(
    userId: string,
    snapshot: {
      completedLessonIds: string[];
      completedChecklistIds: string[];
      completedActivityIds: string[];
      assignmentResponses: Record<string, string>;
      addedPlatforms: string[];
      activePlatform: string | null;
    }
  ): Promise<void> {
    await this.db.withTransaction(async (client) => {
      for (const lessonId of snapshot.completedLessonIds) {
        await client.query(
          `INSERT INTO learning_progress (id, user_id, lesson_slug, category, is_completed, completed_at)
           VALUES ($1, $2, $3, 'lesson', TRUE, CURRENT_TIMESTAMP)
           ON CONFLICT (user_id, lesson_slug) DO UPDATE SET is_completed = TRUE`,
          [generateId(), userId, lessonId]
        );
      }
      for (const checklistId of snapshot.completedChecklistIds) {
        await client.query(
          `INSERT INTO learning_checklist_completions (user_id, checklist_id)
           VALUES ($1, $2) ON CONFLICT (user_id, checklist_id) DO NOTHING`,
          [userId, checklistId]
        );
      }
      for (const activityId of snapshot.completedActivityIds) {
        await client.query(
          `INSERT INTO learning_activity_completions (user_id, activity_id)
           VALUES ($1, $2) ON CONFLICT (user_id, activity_id) DO NOTHING`,
          [userId, activityId]
        );
      }
      for (const [assignmentId, response] of Object.entries(snapshot.assignmentResponses)) {
        await client.query(
          `INSERT INTO user_assignment_submissions (id, user_id, assignment_id, response_text)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, assignment_id) DO NOTHING`,
          [generateId(), userId, assignmentId, response]
        );
      }
      for (const platform of snapshot.addedPlatforms) {
        await client.query(
          `INSERT INTO user_platforms (user_id, platform_id, is_primary)
           VALUES ($1, $2, FALSE) ON CONFLICT (user_id, platform_id) DO NOTHING`,
          [userId, platform]
        );
      }
      if (snapshot.activePlatform) {
        await client.query('UPDATE user_platforms SET is_primary = FALSE WHERE user_id = $1', [
          userId,
        ]);
        await client.query(
          `INSERT INTO user_platforms (user_id, platform_id, is_primary)
           VALUES ($1, $2, TRUE)
           ON CONFLICT (user_id, platform_id) DO UPDATE SET is_primary = TRUE`,
          [userId, snapshot.activePlatform]
        );
      }
    });
  }

  async clearLearningProgress(userId: string): Promise<void> {
    await this.db.withTransaction(async (client) => {
      await client.query('DELETE FROM learning_progress WHERE user_id = $1', [userId]);
      await client.query('DELETE FROM learning_checklist_completions WHERE user_id = $1', [
        userId,
      ]);
      await client.query('DELETE FROM learning_activity_completions WHERE user_id = $1', [
        userId,
      ]);
      await client.query('DELETE FROM user_assignment_submissions WHERE user_id = $1', [userId]);
    });
  }
}
