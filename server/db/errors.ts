import { AppError } from '../errors/AppError';

export interface NormalizedDatabaseError {
  code: string;
  message: string;
  detail?: string;
  constraint?: string;
  table?: string;
}

interface PgLikeError {
  code?: unknown;
  message?: unknown;
  detail?: unknown;
  constraint?: unknown;
  table?: unknown;
}

function asPgLikeError(error: unknown): PgLikeError | null {
  return error !== null && typeof error === 'object' ? (error as PgLikeError) : null;
}

export function normalizeDatabaseError(error: unknown): NormalizedDatabaseError {
  const pgError = asPgLikeError(error);
  if (!pgError) {
    return { code: 'DATABASE_ERROR', message: String(error) };
  }

  const normalized: NormalizedDatabaseError = {
    code: typeof pgError.code === 'string' ? pgError.code : 'DATABASE_ERROR',
    message: typeof pgError.message === 'string' ? pgError.message : 'Unknown database error',
  };
  if (typeof pgError.detail === 'string') normalized.detail = pgError.detail;
  if (typeof pgError.constraint === 'string') normalized.constraint = pgError.constraint;
  if (typeof pgError.table === 'string') normalized.table = pgError.table;
  return normalized;
}

export class DatabaseError extends AppError {
  readonly databaseCode: string;

  constructor(error: unknown) {
    const normalized = normalizeDatabaseError(error);
    super(503, 'DATABASE_UNAVAILABLE', 'The database is temporarily unavailable.', {
      cause: error,
      details: {
        code: normalized.code,
        constraint: normalized.constraint,
        table: normalized.table,
      },
    });
    this.name = 'DatabaseError';
    this.databaseCode = normalized.code;
  }
}
