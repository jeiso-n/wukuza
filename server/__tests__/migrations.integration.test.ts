import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createSilentLogger } from '../logging/logger';
import {
  applyPendingMigrations,
  getAppliedMigrations,
  MIGRATIONS_TABLE,
} from '../migrations/runner';
import { createIsolatedSchema, hasTestDatabase } from './helpers/testDatabase';

const MIGRATIONS_DIR = 'database/opengauss';
const logger = createSilentLogger();

const migrationVersions = fs
  .readdirSync(MIGRATIONS_DIR)
  .filter((name) => name.endsWith('.sql'))
  .sort((a, b) => a.localeCompare(b, 'en'));

const expectedTableCount = migrationVersions.reduce((count, fileName) => {
  const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, fileName), 'utf8');
  return count + (sql.match(/CREATE TABLE IF NOT EXISTS/g)?.length ?? 0);
}, 0);

function copyMigrationsToTempDir(): string {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wukuza-migrations-'));
  for (const fileName of fs.readdirSync(MIGRATIONS_DIR)) {
    fs.copyFileSync(path.join(MIGRATIONS_DIR, fileName), path.join(tempDir, fileName));
  }
  return tempDir;
}

describe(
  'Migration runner (integration)',
  { skip: hasTestDatabase ? false : 'TEST_DATABASE_URL is not set' },
  () => {
    it('applies the real openGauss schema, records versions, and is idempotent', async () => {
      const isolated = await createIsolatedSchema();
      try {
        const first = await applyPendingMigrations(isolated.database, {
          directory: MIGRATIONS_DIR,
          logger,
        });
        assert.deepEqual(first.applied, migrationVersions);

        const applied = await getAppliedMigrations(isolated.database);
        assert.equal(applied.length, migrationVersions.length);
        assert.match(applied[0]?.checksum ?? '', /^[0-9a-f]{64}$/);

        const tableCount = await isolated.database.query<{ count: number }>(
          `SELECT count(*)::int AS count
             FROM information_schema.tables
            WHERE table_schema = current_schema()
              AND table_name <> $1`,
          [MIGRATIONS_TABLE]
        );
        assert.equal(tableCount.rows[0]?.count, expectedTableCount);

        const usersTable = await isolated.database.query<{ present: string | null }>(
          "SELECT to_regclass('users')::text AS present"
        );
        assert.equal(usersTable.rows[0]?.present, 'users');

        const second = await applyPendingMigrations(isolated.database, {
          directory: MIGRATIONS_DIR,
          logger,
        });
        assert.deepEqual(second.applied, []);
      } finally {
        await isolated.drop();
      }
    });

    it('supports dry runs without modifying the database', async () => {
      const isolated = await createIsolatedSchema();
      try {
        const dryRun = await applyPendingMigrations(isolated.database, {
          directory: MIGRATIONS_DIR,
          logger,
          dryRun: true,
        });
        assert.equal(dryRun.pending.length, migrationVersions.length);
        assert.deepEqual(dryRun.applied, []);
        const usersTable = await isolated.database.query<{ present: string | null }>(
          "SELECT to_regclass('users')::text AS present"
        );
        assert.equal(usersTable.rows[0]?.present, null);
      } finally {
        await isolated.drop();
      }
    });

    it('refuses to run when an applied migration file was modified', async () => {
      const isolated = await createIsolatedSchema();
      const tempDir = copyMigrationsToTempDir();
      try {
        await applyPendingMigrations(isolated.database, { directory: tempDir, logger });
        const target = path.join(tempDir, '002_education_monetization_expansion.sql');
        fs.appendFileSync(target, '\n-- tampered after being applied\n');

        await assert.rejects(
          applyPendingMigrations(isolated.database, { directory: tempDir, logger }),
          /were modified after being applied/
        );
      } finally {
        fs.rmSync(tempDir, { recursive: true, force: true });
        await isolated.drop();
      }
    });

    it('rolls back the entire run when any pending migration fails', async () => {
      const isolated = await createIsolatedSchema();
      const tempDir = copyMigrationsToTempDir();
      try {
        fs.writeFileSync(
          path.join(tempDir, '003_broken.sql'),
          'CREATE TABLE broken_table (id INT NOT NULL;\n'
        );

        await assert.rejects(
          applyPendingMigrations(isolated.database, { directory: tempDir, logger }),
          /003_broken\.sql failed/
        );

        const usersTable = await isolated.database.query<{ present: string | null }>(
          "SELECT to_regclass('users')::text AS present"
        );
        assert.equal(usersTable.rows[0]?.present, null);

        const trackingTable = await isolated.database.query<{ present: string | null }>(
          'SELECT to_regclass($1)::text AS present',
          [MIGRATIONS_TABLE]
        );
        assert.equal(trackingTable.rows[0]?.present, null);
      } finally {
        fs.rmSync(tempDir, { recursive: true, force: true });
        await isolated.drop();
      }
    });
  }
);
