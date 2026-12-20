import path from 'node:path';
import express, { type Express, type RequestHandler } from 'express';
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
import { createEmailSender } from './email/emailSender';
import { ensureCsrfCookie } from './modules/auth/auth.middleware';
import { AuthRepository } from './modules/auth/auth.repository';
import { createAuthRouter } from './modules/auth/auth.routes';
import { AuthService } from './modules/auth/auth.service';
import { LearningRepository } from './modules/learning/learning.repository';
import { createLearningRouter } from './modules/learning/learning.routes';
import { LearningService } from './modules/learning/learning.service';
import { OnboardingRepository } from './modules/onboarding/onboarding.repository';
import { createOnboardingRouter } from './modules/onboarding/onboarding.routes';
import { OnboardingService } from './modules/onboarding/onboarding.service';
import { UsersRepository } from './modules/users/users.repository';
import { createUsersRouter } from './modules/users/users.routes';

function databaseRequired(): RequestHandler {
  return (req, res) => {
    res.status(503).json({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Authentication and user data require a database connection.',
        requestId: req.requestId,
      },
    });
  };
}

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

  app.use('/api/v1', ensureCsrfCookie(deps.config));

  if (deps.db) {
    const authRepository = new AuthRepository(deps.db);
    const usersRepository = new UsersRepository(deps.db);
    const onboardingRepository = new OnboardingRepository(deps.db);
    const learningRepository = new LearningRepository(deps.db);
    const emailSender = createEmailSender({
      provider: deps.config.auth.emailProvider,
      logger: deps.logger,
    });
    const authService = new AuthService({
      authRepository,
      usersRepository,
      config: deps.config,
      emailSender,
      logger: deps.logger,
    });

    app.use(
      '/api/v1/auth',
      createAuthRouter({
        authService,
        authRepository,
        config: deps.config,
        logger: deps.logger,
      })
    );
    app.use(
      '/api/v1/users',
      createUsersRouter({
        authRepository,
        usersRepository,
        authService,
        config: deps.config,
        logger: deps.logger,
      })
    );
    app.use(
      '/api/v1/onboarding',
      createOnboardingRouter({
        authRepository,
        onboardingService: new OnboardingService({ onboardingRepository }),
        config: deps.config,
        logger: deps.logger,
      })
    );
    app.use(
      '/api/v1/learning',
      createLearningRouter({
        authRepository,
        learningService: new LearningService({ learningRepository }),
        config: deps.config,
        logger: deps.logger,
      })
    );
  } else {
    app.use(
      ['/api/v1/auth', '/api/v1/users', '/api/v1/onboarding', '/api/v1/learning'],
      databaseRequired()
    );
  }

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
