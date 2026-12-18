import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createDatabase } from '../db/pool';
import { createSilentLogger } from '../logging/logger';
import { createIsolatedSchema, hasTestDatabase } from './helpers/testDatabase';

describe(
  'Database connection layer (integration)',
  { skip: hasTestDatabase ? false : 'TEST_DATABASE_URL is not set' },
  () => {
    it('reports a healthy connection', async () => {
      const isolated = await createIsolatedSchema();
      try {
        const health = await isolated.database.checkHealth();
        assert.equal(health.status, 'up');
        assert.ok(health.latencyMs >= 0);
        assert.equal(health.error, undefined);
      } finally {
        await isolated.drop();
      }
    });

    it('executes parameterised queries', async () => {
      const isolated = await createIsolatedSchema();
      try {
        const result = await isolated.database.query<{ value: string; number: number }>(
          'SELECT $1::text AS value, $2::int AS number',
          ['hello', 42]
        );
        assert.deepEqual(result.rows[0], { value: 'hello', number: 42 });
      } finally {
        await isolated.drop();
      }
    });

    it('commits successful transactions', async () => {
      const isolated = await createIsolatedSchema();
      try {
        await isolated.database.query('CREATE TABLE tx_probe (id INT PRIMARY KEY)');
        await isolated.database.withTransaction(async (client) => {
          await client.query('INSERT INTO tx_probe (id) VALUES ($1)', [1]);
        });
        const count = await isolated.database.query<{ count: number }>(
          'SELECT count(*)::int AS count FROM tx_probe'
        );
        assert.equal(count.rows[0]?.count, 1);
      } finally {
        await isolated.drop();
      }
    });

    it('rolls back failed transactions and rethrows the original error', async () => {
      const isolated = await createIsolatedSchema();
      try {
        await isolated.database.query('CREATE TABLE tx_probe (id INT PRIMARY KEY)');
        await assert.rejects(
          isolated.database.withTransaction(async (client) => {
            await client.query('INSERT INTO tx_probe (id) VALUES ($1)', [1]);
            throw new Error('business failure');
          }),
          /business failure/
        );
        const count = await isolated.database.query<{ count: number }>(
          'SELECT count(*)::int AS count FROM tx_probe'
        );
        assert.equal(count.rows[0]?.count, 0);
      } finally {
        await isolated.drop();
      }
    });

    it('reports down health for an unreachable database instead of throwing', async () => {
      const unreachable = createDatabase({
        url: 'postgresql://postgres@127.0.0.1:1/postgres',
        ssl: false,
        poolMax: 1,
        logger: createSilentLogger(),
      });
      try {
        const health = await unreachable.checkHealth();
        assert.equal(health.status, 'down');
        assert.equal(typeof health.error, 'string');
      } finally {
        await unreachable.close();
      }
    });

    it('wraps query failures in a DatabaseError with a safe message', async () => {
      const isolated = await createIsolatedSchema();
      try {
        await assert.rejects(
          isolated.database.query('SELECT * FROM table_that_does_not_exist'),
          (error: unknown) => {
            const appError = error as { code?: string; message?: string };
            assert.equal(appError.code, 'DATABASE_UNAVAILABLE');
            assert.equal(appError.message, 'The database is temporarily unavailable.');
            return true;
          }
        );
      } finally {
        await isolated.drop();
      }
    });
  }
);
