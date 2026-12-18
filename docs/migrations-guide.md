# Migrations Guide

WUKUZA uses a small, dependency-free migration runner: `server/migrations/runner.ts`.
Migration SQL lives in `database/opengauss/` (configurable via `MIGRATIONS_DIR`).

## 1. Rules

1. Migrations are **forward-only**. Never edit a file that has been applied anywhere.
2. Fix mistakes with a new migration (e.g. `003_fix_platform_enums.sql`).
3. Destructive statements (`DROP`, `TRUNCATE`, data rewrites) require an explicit safety review
   and a fresh database backup before execution.
4. Migration files are named with a sortable prefix: `NNN_description.sql`.

## 2. How it works

- On each run, files are sorted lexicographically and hashed (SHA-256).
- Applied versions are tracked in `wukuza_schema_migrations`
  (`version`, `checksum`, `applied_at`, `execution_ms`).
- The whole run executes in **one transaction** guarded by a PostgreSQL advisory lock
  (`pg_advisory_xact_lock`), so concurrent runners cannot double-apply, and any failure rolls the
  entire run back.
- If an applied file's checksum no longer matches, the run is refused with a clear error.
- `--dry-run` reports pending migrations without writing anything.

## 3. Commands

```bash
npm run db:migrate              # apply all pending migrations
npm run db:migrate -- --dry-run # show what would run
npm run db:migrate:status       # applied / pending / MODIFIED listing
```

Requires `DATABASE_URL` in the environment (see `docs/database-setup.md`).

## 4. Adding a migration

1. Create `database/opengauss/003_short_description.sql` with plain SQL.
2. Keep it idempotent where practical (`IF NOT EXISTS`), but do not rely on it for correctness.
3. Run `npm run db:migrate -- --dry-run`, then `npm run db:migrate`.
4. Run the integration tests:
   `TEST_DATABASE_URL=postgresql://postgres@127.0.0.1:5432/postgres npm test`
5. Commit the SQL file and, if documentation changed, the relevant docs.

## 5. Testing

`server/__tests__/migrations.test.ts` covers planning/checksum logic without a database.
`server/__tests__/migrations.integration.test.ts` (skipped unless `TEST_DATABASE_URL` is set)
verifies applying the real schema, idempotency, dry runs, tampering detection, and full rollback
on failure. It uses a throwaway schema and drops it afterwards.

## 6. Existing schema notes (Sprint 1 discovery)

- Migration `001` defines 15 tables and `002` defines 13 (28 total). Some project documentation
  still says 27 / 14; the SQL is authoritative.
- Known inconsistencies to address with a future forward migration:
  - `profiles.current_level` allows 1–5 while the product implements 8 learning levels.
  - Platform `CHECK` enums omit `Pinterest` in migration `001`.
- openGauss compatibility of every statement is verified only against PostgreSQL 18.7 so far.
