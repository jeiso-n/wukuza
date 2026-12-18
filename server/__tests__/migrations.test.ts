import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  computeChecksum,
  loadMigrationFiles,
  planMigrations,
  type AppliedMigration,
} from '../migrations/runner';

describe('Migration planning', () => {
  it('loads the real openGauss migrations in version order', () => {
    const files = loadMigrationFiles('database/opengauss');
    const expected = fs
      .readdirSync('database/opengauss')
      .filter((name) => name.endsWith('.sql'))
      .sort((a, b) => a.localeCompare(b, 'en'));
    assert.ok(expected.length >= 2);
    assert.deepEqual(
      files.map((file) => file.version),
      expected
    );
    for (const file of files) {
      assert.match(file.checksum, /^[0-9a-f]{64}$/);
      assert.ok(file.sql.includes('CREATE TABLE'));
    }
  });

  it('produces stable checksums and changes when content changes', () => {
    const a = computeChecksum('CREATE TABLE t (id int);');
    const b = computeChecksum('CREATE TABLE t (id int);');
    const c = computeChecksum('CREATE TABLE t (id bigint);');
    assert.equal(a, b);
    assert.notEqual(a, c);
  });

  it('throws a clear error for a missing or empty migrations directory', () => {
    assert.throws(() => loadMigrationFiles('/tmp/opencode/definitely-missing-dir'), /not found/);
    const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wukuza-empty-'));
    try {
      assert.throws(() => loadMigrationFiles(emptyDir), /No \.sql migration files/);
    } finally {
      fs.rmSync(emptyDir, { recursive: true, force: true });
    }
  });

  it('plans all migrations as pending when none are applied', () => {
    const files = loadMigrationFiles('database/opengauss');
    const plan = planMigrations(files, []);
    assert.deepEqual(
      plan.pending.map((file) => file.version),
      files.map((file) => file.version)
    );
    assert.equal(plan.modified.length, 0);
    assert.equal(plan.applied.length, 0);
  });

  it('plans nothing when all applied checksums match', () => {
    const files = loadMigrationFiles('database/opengauss');
    const applied: AppliedMigration[] = files.map((file) => ({
      version: file.version,
      checksum: file.checksum,
      appliedAt: new Date(),
      executionMs: 5,
    }));
    const plan = planMigrations(files, applied);
    assert.equal(plan.pending.length, 0);
    assert.equal(plan.modified.length, 0);
    assert.deepEqual(plan.applied, files.map((file) => file.version));
  });

  it('detects modified applied migrations and ignores unknown applied versions', () => {
    const files = loadMigrationFiles('database/opengauss');
    const applied: AppliedMigration[] = [
      {
        version: files[0]!.version,
        checksum: 'tampered-checksum',
        appliedAt: new Date(),
        executionMs: 5,
      },
      {
        version: '000_removed_migration.sql',
        checksum: 'whatever',
        appliedAt: new Date(),
        executionMs: 1,
      },
    ];
    const plan = planMigrations(files, applied);
    assert.equal(plan.modified.length, 1);
    assert.equal(plan.modified[0]?.version, files[0]!.version);
    assert.equal(plan.pending.length, files.length - 1);
    assert.deepEqual(plan.applied, []);
  });
});
