import path from 'node:path';
import express, { type Express } from 'express';
import type { AppConfig } from './config/env';
import type { Database } from './db/pool';
import { errorHandler } from './http/middleware/errorHandler';
import { notFoundHandler } from './http/middleware/notFound';
import { createRateLimiter } from './http/middleware/rateLimit';
import { requestId } from './http/middleware/requestId';
import { requestLogger } from './http/middleware/requestLogger';
import { securityHeaders } from './http/middleware/securityHeaders';
import { createLegacyAiRouter } from './http/routes/ai.routes';
import { createV1Router } from './http/routes/index';
import type { Logger } from './logging/logger';

export interface AppDependencies {
  config: AppConfig;
  logger: Logger;
  db: Database | null;
  startedAt?: number;
}

export interface AppOptions {
  staticDir?: string;
}

export function createApp(deps: AppDependencies, options: AppOptions = {}): Express {
  const app = express();
  const startedAt = deps.startedAt ?? Date.now();

  app.disable('x-powered-by');

  app.use(requestId());
  app.use(securityHeaders({ isProduction: deps.config.isProduction }));
  app.use(requestLogger(deps.logger));

  const limiter = createRateLimiter({
    windowMs: deps.config.rateLimit.windowMs,
    max: deps.config.rateLimit.max,
  });
  app.use('/api', limiter.middleware);

  const jsonParser = express.json({ limit: '64kb' });
  app.use('/api/ai', jsonParser, createLegacyAiRouter());
  app.use(
    '/api/v1',
    jsonParser,
    createV1Router({ config: deps.config, db: deps.db, startedAt })
  );

  if (options.staticDir) {
    const staticDir = options.staticDir;
    app.use(express.static(staticDir, { index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.use(notFoundHandler());
  app.use(errorHandler(deps.logger));

  return app;
}
