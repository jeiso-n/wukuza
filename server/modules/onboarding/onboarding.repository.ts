import type { QueryResultRow } from 'pg';
import type { Database } from '../../db/pool';
import type { OnboardingRecord } from '../auth/auth.types';

interface OnboardingRow extends QueryResultRow {
  user_id: string;
  country_code: string;
  primary_platform_id: string | null;
  onboarding_completed: boolean;
  has_used_platform: boolean;
  has_existing_account: boolean;
  has_existing_audience: boolean;
  platform_interest_note: string | null;
  skills_summary: string | null;
  passions_summary: string | null;
  asked_for_help_with: string | null;
  can_teach_summary: string | null;
  main_objective: string | null;
  linkedin_goals_json: string[] | null;
  content_preference: string;
  equipment_json: Record<string, boolean> | null;
  selected_niche_title: string | null;
  selected_niche_angle: string | null;
  selected_niche_audience: string | null;
  selected_field: string | null;
  selected_subfield: string | null;
  participation_pathway: string | null;
  added_platforms_json: string[] | null;
  updated_at: Date;
}

const mapOnboarding = (row: OnboardingRow): OnboardingRecord => ({
  userId: row.user_id,
  countryCode: row.country_code,
  primaryPlatform: row.primary_platform_id,
  completed: row.onboarding_completed,
  hasUsedPlatform: row.has_used_platform,
  hasExistingAccount: row.has_existing_account,
  hasExistingAudience: row.has_existing_audience,
  platformInterestNote: row.platform_interest_note,
  skills: row.skills_summary,
  passions: row.passions_summary,
  askedForHelpWith: row.asked_for_help_with,
  canTeach: row.can_teach_summary,
  mainObjective: row.main_objective,
  linkedinGoals: row.linkedin_goals_json ?? [],
  contentPreference: row.content_preference,
  equipment: row.equipment_json ?? {},
  selectedNiche:
    row.selected_niche_title !== null
      ? {
          title: row.selected_niche_title,
          angle: row.selected_niche_angle ?? '',
          audience: row.selected_niche_audience ?? '',
        }
      : null,
  selectedField: row.selected_field,
  selectedSubfield: row.selected_subfield,
  participationPathway: row.participation_pathway,
  addedPlatforms: row.added_platforms_json ?? [],
  updatedAt: row.updated_at,
});

export class OnboardingRepository {
  constructor(private readonly db: Database) {}

  async countryExists(code: string): Promise<boolean> {
    const result = await this.db.query('SELECT 1 FROM countries WHERE code = $1', [code]);
    return result.rows.length > 0;
  }

  async platformExists(platformId: string): Promise<boolean> {
    const result = await this.db.query('SELECT 1 FROM social_platforms WHERE id = $1', [
      platformId,
    ]);
    return result.rows.length > 0;
  }

  async getByUserId(userId: string): Promise<OnboardingRecord | null> {
    const result = await this.db.query<OnboardingRow>(
      'SELECT * FROM user_onboarding_profiles WHERE user_id = $1',
      [userId]
    );
    return result.rows[0] ? mapOnboarding(result.rows[0]) : null;
  }

  async upsert(record: OnboardingRecord): Promise<OnboardingRecord> {
    const result = await this.db.query<OnboardingRow>(
      `INSERT INTO user_onboarding_profiles (
         user_id, country_code, primary_platform_id, onboarding_completed,
         has_used_platform, has_existing_account, has_existing_audience,
         platform_interest_note, skills_summary, passions_summary,
         asked_for_help_with, can_teach_summary, main_objective,
         linkedin_goals_json, content_preference, equipment_json,
         selected_niche_title, selected_niche_angle, selected_niche_audience,
         selected_field, selected_subfield, participation_pathway,
         added_platforms_json, updated_at
       ) VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
         $14::jsonb, $15, $16::jsonb, $17, $18, $19, $20, $21, $22, $23::jsonb, CURRENT_TIMESTAMP
       )
       ON CONFLICT (user_id) DO UPDATE SET
         country_code = EXCLUDED.country_code,
         primary_platform_id = EXCLUDED.primary_platform_id,
         onboarding_completed = EXCLUDED.onboarding_completed,
         has_used_platform = EXCLUDED.has_used_platform,
         has_existing_account = EXCLUDED.has_existing_account,
         has_existing_audience = EXCLUDED.has_existing_audience,
         platform_interest_note = EXCLUDED.platform_interest_note,
         skills_summary = EXCLUDED.skills_summary,
         passions_summary = EXCLUDED.passions_summary,
         asked_for_help_with = EXCLUDED.asked_for_help_with,
         can_teach_summary = EXCLUDED.can_teach_summary,
         main_objective = EXCLUDED.main_objective,
         linkedin_goals_json = EXCLUDED.linkedin_goals_json,
         content_preference = EXCLUDED.content_preference,
         equipment_json = EXCLUDED.equipment_json,
         selected_niche_title = EXCLUDED.selected_niche_title,
         selected_niche_angle = EXCLUDED.selected_niche_angle,
         selected_niche_audience = EXCLUDED.selected_niche_audience,
         selected_field = EXCLUDED.selected_field,
         selected_subfield = EXCLUDED.selected_subfield,
         participation_pathway = EXCLUDED.participation_pathway,
         added_platforms_json = EXCLUDED.added_platforms_json,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [
        record.userId,
        record.countryCode,
        record.primaryPlatform,
        record.completed,
        record.hasUsedPlatform,
        record.hasExistingAccount,
        record.hasExistingAudience,
        record.platformInterestNote,
        record.skills,
        record.passions,
        record.askedForHelpWith,
        record.canTeach,
        record.mainObjective,
        JSON.stringify(record.linkedinGoals),
        record.contentPreference,
        JSON.stringify(record.equipment),
        record.selectedNiche?.title ?? null,
        record.selectedNiche?.angle ?? null,
        record.selectedNiche?.audience ?? null,
        record.selectedField,
        record.selectedSubfield,
        record.participationPathway,
        JSON.stringify(record.addedPlatforms),
      ]
    );
    return mapOnboarding(result.rows[0] as OnboardingRow);
  }
}
