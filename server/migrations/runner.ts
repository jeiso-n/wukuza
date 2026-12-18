import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PoolClient } from 'pg';
import { loadConfig } from '../config/env';
import { createDatabase, type Database } from '../db/pool';
import { createLogger, type Logger } from '../logging/logger';

export const MIGRATIONS_TABLE = 'wukuza_schema_migrations';
const ADVISORY_LOCK_KEY = 724031001;

export interface MigrationFile {
  version: string;
  filePath: string;
  sql: string;
  checksum: string;
}

export interface AppliedMigration {
  version: string;
  checksum: string;
  appliedAt: Date;
  executionMs: number;
}

export interface MigrationPlan {
  pending: MigrationFile[];
  modified: { version: string; expected: string; actual: string }[];
  applied: string[];
}

export function computeChecksum(sql: string): string {
  return crypto.createHash('sha256').update(sql, 'utf8').digest('hex');
}

export function loadMigrationFiles(directory: string): MigrationFile[] {
  const absolute = path.resolve(directory);
  if (!fs.existsSync(absolute)) {
    throw new Error(`Migrations directory not found: ${absolute}`);
  }
  const fileNames = fs
    .readdirSync(absolute)
    .filter((name) => name.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b, 'en'));

  if (fileNames.length === 0) {
    throw new Error(`No .sql migration files found in ${absolute}`);
  }

  return fileNames.map((fileName) => {
    const filePath = path.join(absolute, fileName);
    const sql = fs.readFileSync(filePath, 'utf8');
    return { version: fileName, filePath, sql, checksum: computeChecksum(sql) };
  });
}

export function planMigrations(
  files: MigrationFile[],
  applied: AppliedMigration[]
): MigrationPlan {
  const appliedByVersion = new Map(applied.map((record) => [record.version, record]));
  const filesByVersion = new Map(files.map((file) => [file.version, file]));
  const pending: MigrationFile[] = [];
  const modified: MigrationPlan['modified'] = [];

  for (const file of files) {
    const record = appliedByVersion.get(file.version);
    if (!record) {
      pending.push(file);
    } else if (record.checksum !== file.checksum) {
      modified.push({
        version: file.version,
        expected: record.checksum,
        actual: file.checksum,
      });
    }
  }

  return {
    pending,
    modified,
    applied: applied
      .filter((record) => filesByVersion.get(record.version)?.checksum === record.checksum)
      .map((record) => record.version),
  };
}

const createTrackingTableSql = `CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
  version VARCHAR(255) PRIMARY KEY,
  checksum VARCHAR(64) NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  execution_ms INTEGER NOT NULL DEFAULT 0
)`;

async function readAppliedWithClient(client: PoolClient): Promise<AppliedMigration[]> {
  const result = await client.query<{
    version: string;
    checksum: string;
    applied_at: Date;
    execution_ms: number;
  }>(
    `SELECT version, checksum, applied_at, execution_ms FROM ${MIGRATIONS_TABLE} ORDER BY version`
  );
  return result.rows.map((row) => ({
    version: row.version,
    checksum: row.checksum,
    appliedAt: row.applied_at,
    executionMs: row.execution_ms,
  }));
}

export async function getAppliedMigrations(db: Database): Promise<AppliedMigration[]> {
  const exists = await db.query<{ present: string | null }>(
    'SELECT to_regclass($1)::text AS present',
    [MIGRATIONS_TABLE]
  );
  if (!exists.rows[0]?.present) return [];
  const result = await db.query<{
    version: string;
    checksum: string;
    applied_at: Date;
    execution_ms: number;
  }>(
    `SELECT version, checksum, applied_at, execution_ms FROM ${MIGRATIONS_TABLE} ORDER BY version`
  );
  return result.rows.map((row) => ({
    version: row.version,
    checksum: row.checksum,
    appliedAt: row.applied_at,
    executionMs: row.execution_ms,
  }));
}

export interface ApplyMigrationsOptions {
  directory: string;
  logger: Logger;
  dryRun?: boolean;
}

export interface ApplyMigrationsResult {
  applied: string[];
  pending: string[];
}

/**
 * Applies all pending migrations atomically inside one transaction guarded by a
 * PostgreSQL advisory lock. Any failure rolls back the entire run and leaves the
 * tracking table untouched.
 */
export async function applyPendingMigrations(
  db: Database,
  options: ApplyMigrationsOptions
): Promise<ApplyMigrationsResult> {
  const files = loadMigrationFiles(options.directory);

  return db.withTransaction(async (client) => {
    await client.query('SELECT pg_advisory_xact_lock($1)', [ADVISORY_LOCK_KEY]);
    await client.query(createTrackingTableSql);

    const applied = await readAppliedWithClient(client);
    const plan = planMigrations(files, applied);

    if (plan.modified.length > 0) {
      throw new Error(
        `Applied migration(s) were modified after being applied: ${plan.modified
          .map((item) => item.version)
          .join(', ')}. Never edit applied migrations; add a new forward migration instead.`
      );
    }

    if (options.dryRun) {
      return { applied: [], pending: plan.pending.map((migration) => migration.version) };
    }

    const appliedNow: string[] = [];
    for (const migration of plan.pending) {
      const startedAt = Date.now();
      try {
        await client.query(migration.sql);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Migration ${migration.version} failed and was rolled back: ${message}`);
      }
      const executionMs = Date.now() - startedAt;
      await client.query(
        `INSERT INTO ${MIGRATIONS_TABLE} (version, checksum, execution_ms) VALUES ($1, $2, $3)`,
        [migration.version, migration.checksum, executionMs]
      );
      appliedNow.push(migration.version);
      options.logger.info('migration applied', {
        version: migration.version,
        executionMs,
      });
    }

    return { applied: appliedNow, pending: [] };
  });
}

async function runCli(): Promise<void> {
  const config = loadConfig();
  if (!config.database.url) {
    console.error('DATABASE_URL is required to run migrations.');
    process.exitCode = 1;
    return;
  }

  const logger = createLogger({
    level: config.logging.level,
    base: { service: 'wukuza-migrations' },
  });
  const db = createDatabase({
    url: config.database.url,
    ssl: config.database.ssl,
    poolMax: config.database.poolMax,
    logger,
  });

  const command = process.argv[2] ?? 'up';
  const dryRun = process.argv.includes('--dry-run');

  try {
    if (command === 'up') {
      const result = await applyPendingMigrations(db, {
        directory: config.migrations.directory,
        logger,
        dryRun,
      });
      if (dryRun) {
        console.log(
          result.pending.length > 0
            ? `Dry run: ${result.pending.length} pending migration(s): ${result.pending.join(', ')}`
            : 'Dry run: no pending migrations.'
        );
      } else {
        console.log(
          result.applied.length > 0
            ? `Applied ${result.applied.length} migration(s): ${result.applied.join(', ')}`
            : 'No pending migrations.'
        );
      }
      return;
    }

    if (command === 'status') {
      const files = loadMigrationFiles(config.migrations.directory);
      const applied = await getAppliedMigrations(db);
      const plan = planMigrations(files, applied);
      for (const version of plan.applied) console.log(`applied  ${version}`);
      for (const migration of plan.pending) console.log(`pending  ${migration.version}`);
      for (const item of plan.modified) console.log(`MODIFIED ${item.version} (checksum mismatch)`);
      if (plan.applied.length + plan.pending.length + plan.modified.length === 0) {
        console.log('No migrations found.');
      }
      return;
    }

    console.error(`Unknown command "${command}". Use: up | status [--dry-run]`);
    process.exitCode = 1;
  } finally {
    await db.close();
  }
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  runCli().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
