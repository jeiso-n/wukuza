# Database Setup (Huawei openGauss)

WUKUZA targets **Huawei openGauss** initialised with `DBCOMPATIBILITY = 'PG'`. The application
talks to it through the standard PostgreSQL wire protocol using the `pg` driver.

> **Verification status:** no openGauss instance was reachable in the development environment used
> for Sprint 1. The connection layer and migrations were verified against PostgreSQL 18.7, which is
> wire-compatible in PG mode. They must be re-validated on a real openGauss instance before
> production claims. openGauss version support is therefore **unverified**.

## 1. Prerequisites

- A running openGauss instance (see the official documentation referenced in
  `docs/architecture.md` and `database/opengauss/*.sql`).
- A database (e.g. `wukuza`) created with `DBCOMPATIBILITY = 'PG'`.
- A database user with privileges to create tables in that database.

## 2. Configure the environment

Create `.env` from `.env.example` (never commit it):

```bash
DATABASE_URL="postgresql://wukuza_user:change-me@localhost:5432/wukuza"
DATABASE_SSL="false"      # true when the server enforces TLS
DATABASE_POOL_MAX="10"
```

`DATABASE_URL` is optional for the app to boot, but required for migrations and any
database-backed feature. When it is missing:

- the app still serves the frontend and AI routes;
- `GET /api/v1/ready` returns `200` with `{"checks":{"database":"not_configured"},"degraded":true}`;
- a startup warning is logged.

When it is configured but unreachable, `/api/v1/ready` returns `503` with `database: "down"`.

## 3. Apply the schema

```bash
npm run db:migrate          # apply pending migrations
npm run db:migrate:status   # show applied / pending / modified
npm run db:migrate -- --dry-run
```

See `docs/migrations-guide.md` for details.

## 4. Verify connectivity

```bash
npm run start
curl http://localhost:3000/api/v1/ready
```

Expected with a working database: `{"status":"ready","checks":{"database":"up","latencyMs":…}}`.

## 5. Local development and integration tests

Integration tests need any PostgreSQL-compatible server and are skipped otherwise:

```bash
TEST_DATABASE_URL="postgresql://postgres@127.0.0.1:5432/postgres" npm test
```

Each integration test creates a random schema (`wukuza_test_<timestamp>_<random>`), runs inside
it via `search_path`, and drops it afterwards. It never touches other schemas or real user data.

## 6. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `/api/v1/ready` → `database: "not_configured"` | `DATABASE_URL` unset | Set it in `.env` and restart |
| `/api/v1/ready` → 503 `database: "down"` | Server unreachable / bad credentials | Check host, port, user, password, and firewall |
| `password authentication failed` | Wrong credentials or `pg_hba` settings | Verify the user/password and openGauss `pg_hba.conf` |
| TLS errors (`self-signed certificate`) | `DATABASE_SSL=true` with an untrusted certificate | Provide a trusted CA or disable SSL for local development |
| Migration checksum error | An applied `.sql` file was edited | Restore the file; create a new forward migration instead |
