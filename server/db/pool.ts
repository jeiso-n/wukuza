import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import type { Logger } from '../logging/logger';
import { DatabaseError, normalizeDatabaseError } from './errors';

export interface DatabaseHealth {
  status: 'up' | 'down';
  latencyMs: number;
  error?: string;
}

export interface Database {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: readonly unknown[]
  ): Promise<QueryResult<T>>;
  withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T>;
  checkHealth(): Promise<DatabaseHealth>;
  close(): Promise<void>;
}

export interface CreateDatabaseOptions {
  url: string;
  ssl: boolean;
  poolMax: number;
  logger: Logger;
}

export function createDatabase(options: CreateDatabaseOptions): Database {
  const pool = new Pool({
    connectionString: options.url,
    max: options.poolMax,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: 'wukuza-api',
    ssl: options.ssl ? { rejectUnauthorized: true } : undefined,
  });

  pool.on('error', (error) => {
    options.logger.error('idle database client error', {
      databaseCode: normalizeDatabaseError(error).code,
      error,
    });
  });

  return {
    async query<T extends QueryResultRow = QueryResultRow>(
      text: string,
      params?: readonly unknown[]
    ): Promise<QueryResult<T>> {
      try {
        return await pool.query<T>(text, params as unknown[] | undefined);
      } catch (error) {
        throw new DatabaseError(error);
      }
    },

    async withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
      let client: PoolClient;
      try {
        client = await pool.connect();
      } catch (error) {
        throw new DatabaseError(error);
      }
      try {
        await client.query('BEGIN');
        const result = await fn(client);
        await client.query('COMMIT');
        return result;
      } catch (error) {
        try {
          await client.query('ROLLBACK');
        } catch {
          // The original error is more useful than a rollback failure.
        }
        throw error;
      } finally {
        client.release();
      }
    },

    async checkHealth(): Promise<DatabaseHealth> {
      const startedAt = Date.now();
      try {
        await pool.query('SELECT 1');
        return { status: 'up', latencyMs: Date.now() - startedAt };
      } catch (error) {
        return {
          status: 'down',
          latencyMs: Date.now() - startedAt,
          error: normalizeDatabaseError(error).message,
        };
      }
    },

    async close(): Promise<void> {
      await pool.end();
    },
  };
}
