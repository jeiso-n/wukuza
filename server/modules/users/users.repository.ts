import type { QueryResultRow } from 'pg';
import type { Database } from '../../db/pool';
import type { UserProfile } from '../auth/auth.types';

interface ProfileRow extends QueryResultRow {
  id: string;
  user_id: string;
  display_name: string;
  headline: string;
  bio: string | null;
  experience_level: string;
  location: string | null;
  avatar_url: string | null;
  looking_for: string | null;
  portfolio_highlight: string | null;
  country_code: string | null;
  preferred_language: string;
  created_at: Date;
  updated_at: Date;
}

const PROFILE_COLUMNS = `id, user_id, display_name, headline, bio, experience_level, location,
  avatar_url, looking_for, portfolio_highlight, country_code, preferred_language, created_at, updated_at`;

const mapProfile = (row: ProfileRow): UserProfile => ({
  id: row.id,
  userId: row.user_id,
  displayName: row.display_name,
  headline: row.headline,
  bio: row.bio,
  experienceLevel: row.experience_level,
  location: row.location,
  avatarUrl: row.avatar_url,
  lookingFor: row.looking_for,
  portfolioHighlight: row.portfolio_highlight,
  countryCode: row.country_code,
  preferredLanguage: row.preferred_language,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export interface ProfileUpdate {
  displayName?: string;
  headline?: string;
  bio?: string;
  location?: string;
  avatarUrl?: string;
  lookingFor?: string;
  portfolioHighlight?: string;
  experienceLevel?: string;
  countryCode?: string;
  preferredLanguage?: string;
}

export class UsersRepository {
  constructor(private readonly db: Database) {}

  async getProfileByUserId(userId: string): Promise<UserProfile | null> {
    const result = await this.db.query<ProfileRow>(
      `SELECT ${PROFILE_COLUMNS} FROM profiles WHERE user_id = $1`,
      [userId]
    );
    return result.rows[0] ? mapProfile(result.rows[0]) : null;
  }

  async updateProfile(userId: string, patch: ProfileUpdate): Promise<UserProfile | null> {
    const result = await this.db.query<ProfileRow>(
      `UPDATE profiles SET
         display_name = COALESCE($2, display_name),
         headline = COALESCE($3, headline),
         bio = COALESCE($4, bio),
         location = COALESCE($5, location),
         avatar_url = COALESCE($6, avatar_url),
         looking_for = COALESCE($7, looking_for),
         portfolio_highlight = COALESCE($8, portfolio_highlight),
         experience_level = COALESCE($9, experience_level),
         country_code = COALESCE($10, country_code),
         preferred_language = COALESCE($11, preferred_language),
         updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $1
       RETURNING ${PROFILE_COLUMNS}`,
      [
        userId,
        patch.displayName ?? null,
        patch.headline ?? null,
        patch.bio ?? null,
        patch.location ?? null,
        patch.avatarUrl ?? null,
        patch.lookingFor ?? null,
        patch.portfolioHighlight ?? null,
        patch.experienceLevel ?? null,
        patch.countryCode ?? null,
        patch.preferredLanguage ?? null,
      ]
    );
    return result.rows[0] ? mapProfile(result.rows[0]) : null;
  }

  async countryExists(code: string): Promise<boolean> {
    const result = await this.db.query('SELECT 1 FROM countries WHERE code = $1', [code]);
    return result.rows.length > 0;
  }
}
