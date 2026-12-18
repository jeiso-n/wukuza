import type { QueryResultRow } from 'pg';
import type { Database } from '../../db/pool';
import { generateId } from './tokens';
import type { AuditEventInput, SessionRecord, UserAccount } from './auth.types';

interface UserRow extends QueryResultRow {
  id: string;
  email: string;
  password_hash: string;
  role_type: string;
  account_status: string;
  email_verified_at: Date | null;
  last_login_at: Date | null;
  failed_login_attempts: number;
  locked_until: Date | null;
  created_at: Date;
  updated_at: Date;
}

interface SessionRow extends QueryResultRow {
  id: string;
  user_id: string;
  token_hash: string;
  csrf_token_hash: string;
  created_at: Date;
  last_seen_at: Date;
  expires_at: Date;
  revoked_at: Date | null;
  ip_address: string | null;
  user_agent: string | null;
}

const mapUser = (row: UserRow): UserAccount => ({
  id: row.id,
  email: row.email,
  passwordHash: row.password_hash,
  roleType: row.role_type,
  accountStatus: row.account_status,
  emailVerifiedAt: row.email_verified_at,
  lastLoginAt: row.last_login_at,
  failedLoginAttempts: row.failed_login_attempts,
  lockedUntil: row.locked_until,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapSession = (row: SessionRow): SessionRecord => ({
  id: row.id,
  userId: row.user_id,
  tokenHash: row.token_hash,
  csrfTokenHash: row.csrf_token_hash,
  createdAt: row.created_at,
  lastSeenAt: row.last_seen_at,
  expiresAt: row.expires_at,
  revokedAt: row.revoked_at,
  ipAddress: row.ip_address,
  userAgent: row.user_agent,
});

const USER_COLUMNS = `id, email, password_hash, role_type, account_status, email_verified_at,
  last_login_at, failed_login_attempts, locked_until, created_at, updated_at`;

export class AuthRepository {
  constructor(private readonly db: Database) {}

  async findAccountByEmail(email: string): Promise<UserAccount | null> {
    const result = await this.db.query<UserRow>(
      `SELECT ${USER_COLUMNS} FROM users WHERE lower(email) = lower($1)`,
      [email]
    );
    return result.rows[0] ? mapUser(result.rows[0]) : null;
  }

  async findAccountById(id: string): Promise<UserAccount | null> {
    const result = await this.db.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [
      id,
    ]);
    return result.rows[0] ? mapUser(result.rows[0]) : null;
  }

  async createAccount(input: {
    userId: string;
    email: string;
    passwordHash: string;
    displayName: string;
    countryCode: string | null;
  }): Promise<void> {
    await this.db.withTransaction(async (client) => {
      await client.query(
        `INSERT INTO users (id, email, password_hash, role_type, account_status)
         VALUES ($1, $2, $3, 'dual_role', 'active')`,
        [input.userId, input.email, input.passwordHash]
      );
      await client.query(
        `INSERT INTO profiles (id, user_id, display_name, headline, experience_level, country_code)
         VALUES ($1, $2, $3, $4, 'Beginner', $5)`,
        [generateId(), input.userId, input.displayName, 'WUKUZA member', input.countryCode]
      );
      await client.query(
        `INSERT INTO auth_user_roles (user_id, role_code) VALUES ($1, 'user')
         ON CONFLICT (user_id, role_code) DO NOTHING`,
        [input.userId]
      );
    });
  }

  async recordSuccessfulLogin(userId: string): Promise<void> {
    await this.db.query(
      `UPDATE users
          SET last_login_at = CURRENT_TIMESTAMP,
              failed_login_attempts = 0,
              locked_until = NULL,
              updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
      [userId]
    );
  }

  async recordFailedLogin(userId: string, lockAfter: number, lockMinutes: number): Promise<void> {
    await this.db.query(
      `UPDATE users
          SET failed_login_attempts = failed_login_attempts + 1,
              locked_until = CASE
                WHEN failed_login_attempts + 1 >= $2
                  THEN CURRENT_TIMESTAMP + ($3 || ' minutes')::interval
                ELSE locked_until
              END,
              updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
      [userId, lockAfter, lockMinutes]
    );
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.db.query(
      `UPDATE users SET password_hash = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [userId, passwordHash]
    );
  }

  async markEmailVerified(userId: string): Promise<void> {
    await this.db.query(
      `UPDATE users
          SET email_verified_at = COALESCE(email_verified_at, CURRENT_TIMESTAMP),
              updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
      [userId]
    );
  }

  async createSession(input: {
    id: string;
    userId: string;
    tokenHash: string;
    csrfTokenHash: string;
    expiresAt: Date;
    ipAddress: string | null;
    userAgent: string | null;
  }): Promise<void> {
    await this.db.query(
      `INSERT INTO auth_sessions
         (id, user_id, token_hash, csrf_token_hash, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        input.id,
        input.userId,
        input.tokenHash,
        input.csrfTokenHash,
        input.expiresAt,
        input.ipAddress,
        input.userAgent,
      ]
    );
  }

  async findActiveSessionByTokenHash(tokenHash: string): Promise<SessionRecord | null> {
    const result = await this.db.query<SessionRow>(
      `SELECT id, user_id, token_hash, csrf_token_hash, created_at, last_seen_at,
              expires_at, revoked_at, ip_address, user_agent
         FROM auth_sessions
        WHERE token_hash = $1
          AND revoked_at IS NULL
          AND expires_at > CURRENT_TIMESTAMP`,
      [tokenHash]
    );
    return result.rows[0] ? mapSession(result.rows[0]) : null;
  }

  async touchSession(sessionId: string): Promise<void> {
    await this.db.query(
      `UPDATE auth_sessions
          SET last_seen_at = CURRENT_TIMESTAMP
        WHERE id = $1
          AND last_seen_at < CURRENT_TIMESTAMP - INTERVAL '5 minutes'`,
      [sessionId]
    );
  }

  async revokeSessionByTokenHash(tokenHash: string): Promise<void> {
    await this.db.query(
      `UPDATE auth_sessions SET revoked_at = CURRENT_TIMESTAMP
        WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash]
    );
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.db.query(
      `UPDATE auth_sessions SET revoked_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND revoked_at IS NULL`,
      [sessionId]
    );
  }

  async revokeAllSessionsForUser(userId: string, exceptSessionId?: string): Promise<void> {
    await this.db.query(
      `UPDATE auth_sessions SET revoked_at = CURRENT_TIMESTAMP
        WHERE user_id = $1 AND revoked_at IS NULL AND ($2::varchar IS NULL OR id <> $2)`,
      [userId, exceptSessionId ?? null]
    );
  }

  async getUserRoles(userId: string): Promise<string[]> {
    const result = await this.db.query<{ role_code: string }>(
      `SELECT role_code FROM auth_user_roles WHERE user_id = $1 ORDER BY role_code`,
      [userId]
    );
    return result.rows.map((row) => row.role_code);
  }

  async getUserPermissions(userId: string): Promise<string[]> {
    const result = await this.db.query<{ permission_code: string }>(
      `SELECT DISTINCT rp.permission_code
         FROM auth_user_roles ur
         JOIN auth_role_permissions rp ON rp.role_code = ur.role_code
        WHERE ur.user_id = $1
        ORDER BY rp.permission_code`,
      [userId]
    );
    return result.rows.map((row) => row.permission_code);
  }

  async grantRole(userId: string, roleCode: string): Promise<void> {
    await this.db.query(
      `INSERT INTO auth_user_roles (user_id, role_code) VALUES ($1, $2)
       ON CONFLICT (user_id, role_code) DO NOTHING`,
      [userId, roleCode]
    );
  }

  async recordAuditEvent(event: AuditEventInput): Promise<void> {
    await this.db.query(
      `INSERT INTO auth_audit_events
         (id, user_id, event_type, outcome, ip_address, user_agent, metadata_json)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
      [
        generateId(),
        event.userId,
        event.eventType,
        event.outcome,
        event.ipAddress ?? null,
        event.userAgent ?? null,
        JSON.stringify(event.metadata ?? {}),
      ]
    );
  }

  async createEmailVerificationToken(input: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.db.query(
      `INSERT INTO auth_email_verification_tokens (id, user_id, token_hash, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [input.id, input.userId, input.tokenHash, input.expiresAt]
    );
  }

  async findValidEmailToken(
    tokenHash: string
  ): Promise<{ id: string; userId: string } | null> {
    const result = await this.db.query<{ id: string; user_id: string }>(
      `SELECT id, user_id FROM auth_email_verification_tokens
        WHERE token_hash = $1 AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP`,
      [tokenHash]
    );
    const row = result.rows[0];
    return row ? { id: row.id, userId: row.user_id } : null;
  }

  async markEmailTokenUsed(id: string): Promise<void> {
    await this.db.query(
      `UPDATE auth_email_verification_tokens SET used_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND used_at IS NULL`,
      [id]
    );
  }

  async createPasswordResetToken(input: {
    id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    requestedIp: string | null;
  }): Promise<void> {
    await this.db.query(
      `INSERT INTO auth_password_reset_tokens (id, user_id, token_hash, expires_at, requested_ip)
       VALUES ($1, $2, $3, $4, $5)`,
      [input.id, input.userId, input.tokenHash, input.expiresAt, input.requestedIp]
    );
  }

  async findValidResetToken(
    tokenHash: string
  ): Promise<{ id: string; userId: string } | null> {
    const result = await this.db.query<{ id: string; user_id: string }>(
      `SELECT id, user_id FROM auth_password_reset_tokens
        WHERE token_hash = $1 AND used_at IS NULL AND expires_at > CURRENT_TIMESTAMP`,
      [tokenHash]
    );
    const row = result.rows[0];
    return row ? { id: row.id, userId: row.user_id } : null;
  }

  async markResetTokenUsed(id: string): Promise<void> {
    await this.db.query(
      `UPDATE auth_password_reset_tokens SET used_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND used_at IS NULL`,
      [id]
    );
  }

  async invalidateResetTokensForUser(userId: string): Promise<void> {
    await this.db.query(
      `UPDATE auth_password_reset_tokens SET used_at = CURRENT_TIMESTAMP
        WHERE user_id = $1 AND used_at IS NULL`,
      [userId]
    );
  }

}
