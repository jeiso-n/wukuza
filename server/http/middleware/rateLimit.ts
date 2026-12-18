import type { Request, RequestHandler, Response } from 'express';

export interface RateLimitOptions {
  windowMs: number;
  max: number;
  now?: () => number;
  keyGenerator?: (req: Request) => string;
}

interface WindowEntry {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  middleware: RequestHandler;
  reset(): void;
}

export function createRateLimiter(options: RateLimitOptions): RateLimiter {
  const now = options.now ?? Date.now;
  const keyGenerator = options.keyGenerator ?? ((req: Request) => req.ip ?? 'unknown');
  const windows = new Map<string, WindowEntry>();

  const middleware: RequestHandler = (req, res, next) => {
    const current = now();
    if (windows.size > 10_000) {
      for (const [key, entry] of windows) {
        if (entry.resetAt <= current) windows.delete(key);
      }
    }

    const key = keyGenerator(req);
    const existing = windows.get(key);
    const entry = !existing || existing.resetAt <= current
      ? { count: 0, resetAt: current + options.windowMs }
      : existing;

    entry.count += 1;
    windows.set(key, entry);

    if (entry.count > options.max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - current) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      sendRateLimited(res, req, retryAfterSeconds);
      return;
    }

    next();
  };

  return {
    middleware,
    reset: () => windows.clear(),
  };
}

function sendRateLimited(res: Response, req: Request, retryAfterSeconds: number): void {
  res.status(429).json({
    error: {
      code: 'RATE_LIMITED',
      message: `Too many requests. Try again in ${retryAfterSeconds} second(s).`,
      requestId: req.requestId,
    },
  });
}
