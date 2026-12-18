export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogContext = Record<string, unknown>;

export interface Logger {
  debug(message: string, context?: LogContext): void;
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext): void;
  child(bindings: LogContext): Logger;
}

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const REDACTED = '[REDACTED]';
const SENSITIVE_KEY = /^(authorization|cookie|set-cookie|api[-_]?key|password|secret|token)$/i;
const MAX_DEPTH = 6;

export function redactValue(value: unknown, depth = 0, seen = new WeakSet<object>()): unknown {
  if (value === null || value === undefined) return value;
  if (depth > MAX_DEPTH) return '[Truncated]';

  if (value instanceof Error) {
    const mapped: Record<string, unknown> = {
      name: value.name,
      message: value.message,
    };
    const code = (value as Error & { code?: unknown }).code;
    if (code !== undefined) mapped.code = code;
    if (value.stack) mapped.stack = value.stack;
    for (const [key, nested] of Object.entries(value)) {
      if (key in mapped) continue;
      mapped[key] = SENSITIVE_KEY.test(key) ? REDACTED : redactValue(nested, depth + 1, seen);
    }
    return mapped;
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, depth + 1, seen));
  }

  if (typeof value === 'object') {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);
    const result: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      result[key] = SENSITIVE_KEY.test(key) ? REDACTED : redactValue(nested, depth + 1, seen);
    }
    return result;
  }

  return value;
}

export interface CreateLoggerOptions {
  level: LogLevel;
  base?: LogContext;
  sink?: (line: string) => void;
}

export function createLogger(options: CreateLoggerOptions): Logger {
  const sink = options.sink ?? ((line: string) => process.stdout.write(line));
  const threshold = LEVEL_ORDER[options.level];

  const emit = (level: LogLevel, message: string, context?: LogContext): void => {
    if (LEVEL_ORDER[level] < threshold) return;
    const entry = {
      time: new Date().toISOString(),
      level,
      msg: message,
      ...(redactValue({ ...options.base, ...context }) as Record<string, unknown>),
    };
    try {
      sink(`${JSON.stringify(entry)}\n`);
    } catch {
      // Logging must never crash the application.
    }
  };

  return {
    debug: (message, context) => emit('debug', message, context),
    info: (message, context) => emit('info', message, context),
    warn: (message, context) => emit('warn', message, context),
    error: (message, context) => emit('error', message, context),
    child: (bindings) =>
      createLogger({
        level: options.level,
        base: { ...options.base, ...bindings },
        sink,
      }),
  };
}

export function createSilentLogger(): Logger {
  return createLogger({ level: 'error', sink: () => undefined });
}
