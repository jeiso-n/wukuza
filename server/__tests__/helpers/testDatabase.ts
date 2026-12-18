import { Pool } from 'pg';
import { createDatabase, type Database } from '../../db/pool';
import { createSilentLogger } from '../../logging/logger';

export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;
export const hasTestDatabase = Boolean(TEST_DATABASE_URL);

export interface IsolatedSchema {
  schema: string;
  database: Database;
  drop: () => Promise<void>;
}

/**
 * Creates a throwaway schema inside the configured test database and a pool
 * scoped to it via `search_path`. Never touches tables outside that schema.
 */
export async function createIsolatedSchema(): Promise<IsolatedSchema> {
  if (!TEST_DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL is not set');
  }

  const schema = `wukuza_test_${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;
  const admin = new Pool({ connectionString: TEST_DATABASE_URL, max: 1 });
  try {
    await admin.query(`CREATE SCHEMA "${schema}"`);
  } finally {
    await admin.end();
  }

  const url = new URL(TEST_DATABASE_URL);
  url.searchParams.set('options', `-csearch_path=${schema}`);
  const database = createDatabase({
    url: url.toString(),
    ssl: false,
    poolMax: 2,
    logger: createSilentLogger(),
  });

  return {
    schema,
    database,
    drop: async () => {
      await database.close();
      const cleanup = new Pool({ connectionString: TEST_DATABASE_URL, max: 1 });
      try {
        await cleanup.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      } finally {
        await cleanup.end();
      }
    },
  };
}
