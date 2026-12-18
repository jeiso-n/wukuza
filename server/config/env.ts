import { z } from 'zod';

export type AppEnvironment = 'development' | 'test' | 'production';
export type LogLevelName = 'debug' | 'info' | 'warn' | 'error';

export interface AppConfig {
  env: AppEnvironment;
  isProduction: boolean;
  server: {
    port: number;
    host: string;
    appUrl: string;
  };
  database: {
    url: string | null;
    ssl: boolean;
    poolMax: number;
  };
  ai: {
    geminiApiKey: string | null;
    geminiModel: string;
  };
  logging: {
    level: LogLevelName;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
  auth: {
    sessionTtlHours: number;
    passwordResetTtlMinutes: number;
    emailVerificationTtlHours: number;
    cookieSecure: boolean;
    emailProvider: 'none' | 'console';
    rateLimit: {
      windowMs: number;
      max: number;
    };
  };
  migrations: {
    directory: string;
  };
}

export class ConfigError extends Error {
  readonly code = 'CONFIG_ERROR';

  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

const emptyToUndefined = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalString = z.preprocess(emptyToUndefined, z.string().optional());
const optionalBoolean = z.preprocess(
  emptyToUndefined,
  z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional()
);
const optionalInt = (min: number, max: number, fallback: number) =>
  z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(min).max(max).default(fallback)
  );

const isPostgresUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:';
  } catch {
    return false;
  }
};

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: optionalInt(0, 65535, 3000),
  HOST: z.preprocess(emptyToUndefined, z.string().min(1).default('0.0.0.0')),
  APP_URL: z.preprocess(emptyToUndefined, z.string().min(1).default('http://localhost:3000')),
  DATABASE_URL: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .refine(isPostgresUrl, {
        message: 'must be a postgres:// or postgresql:// connection URL',
      })
      .optional()
  ),
  DATABASE_SSL: optionalBoolean,
  DATABASE_POOL_MAX: optionalInt(1, 50, 10),
  GEMINI_API_KEY: optionalString,
  GEMINI_MODEL: z.preprocess(emptyToUndefined, z.string().min(1).default('gemini-2.5-flash')),
  LOG_LEVEL: z.preprocess(emptyToUndefined, z.enum(['debug', 'info', 'warn', 'error']).optional()),
  RATE_LIMIT_WINDOW_MS: optionalInt(1000, 3_600_000, 60_000),
  RATE_LIMIT_MAX: optionalInt(1, 1_000_000, 60),
  SESSION_TTL_HOURS: optionalInt(1, 720, 168),
  PASSWORD_RESET_TTL_MINUTES: optionalInt(5, 1440, 30),
  EMAIL_VERIFICATION_TTL_HOURS: optionalInt(1, 720, 24),
  AUTH_RATE_LIMIT_WINDOW_MS: optionalInt(1000, 3_600_000, 900_000),
  AUTH_RATE_LIMIT_MAX: optionalInt(1, 10_000, 10),
  EMAIL_PROVIDER: z.preprocess(emptyToUndefined, z.enum(['none', 'console']).default('none')),
  MIGRATIONS_DIR: z.preprocess(emptyToUndefined, z.string().min(1).default('database/opengauss')),
});

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new ConfigError(`Invalid environment configuration: ${problems}`);
  }

  const value = parsed.data;
  const envName = value.NODE_ENV;

  return {
    env: envName,
    isProduction: envName === 'production',
    server: {
      port: value.PORT,
      host: value.HOST,
      appUrl: value.APP_URL,
    },
    database: {
      url: value.DATABASE_URL ?? null,
      ssl: value.DATABASE_SSL ?? false,
      poolMax: value.DATABASE_POOL_MAX,
    },
    ai: {
      geminiApiKey: value.GEMINI_API_KEY ?? null,
      geminiModel: value.GEMINI_MODEL,
    },
    logging: {
      level: value.LOG_LEVEL ?? (envName === 'test' ? 'error' : 'info'),
    },
    rateLimit: {
      windowMs: value.RATE_LIMIT_WINDOW_MS,
      max: value.RATE_LIMIT_MAX,
    },
    auth: {
      sessionTtlHours: value.SESSION_TTL_HOURS,
      passwordResetTtlMinutes: value.PASSWORD_RESET_TTL_MINUTES,
      emailVerificationTtlHours: value.EMAIL_VERIFICATION_TTL_HOURS,
      cookieSecure: envName === 'production',
      emailProvider: value.EMAIL_PROVIDER,
      rateLimit: {
        windowMs: value.AUTH_RATE_LIMIT_WINDOW_MS,
        max: value.AUTH_RATE_LIMIT_MAX,
      },
    },
    migrations: {
      directory: value.MIGRATIONS_DIR,
    },
  };
}
