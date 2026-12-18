import { Router } from 'express';
import type { AppConfig } from '../../config/env';
import { asyncHandler } from '../../http/middleware/notFound';
import { validate } from '../../http/middleware/validate';
import type { Logger } from '../../logging/logger';
import type { AuthRepository } from '../auth/auth.repository';
import { authenticate, requireCsrf } from '../auth/auth.middleware';
import { createOnboardingSchema, updateOnboardingSchema } from '../auth/auth.schemas';
import type { OnboardingService } from './onboarding.service';

export interface OnboardingRouterDependencies {
  authRepository: AuthRepository;
  onboardingService: OnboardingService;
  config: AppConfig;
  logger: Logger;
}

export function createOnboardingRouter(deps: OnboardingRouterDependencies): Router {
  const router = Router();
  const authenticateMw = authenticate({ repository: deps.authRepository, logger: deps.logger });
  const csrf = requireCsrf();

  router.use(authenticateMw);

  router.post(
    '/',
    csrf,
    validate({ body: createOnboardingSchema }),
    asyncHandler(async (req, res) => {
      const record = await deps.onboardingService.save(req.auth?.userId ?? '', req.body, 'create');
      res.status(201).json({ onboarding: record });
    })
  );

  router.get(
    '/me',
    asyncHandler(async (req, res) => {
      const record = await deps.onboardingService.get(req.auth?.userId ?? '');
      res.json({ onboarding: record });
    })
  );

  router.patch(
    '/me',
    csrf,
    validate({ body: updateOnboardingSchema }),
    asyncHandler(async (req, res) => {
      const record = await deps.onboardingService.save(req.auth?.userId ?? '', req.body, 'update');
      res.json({ onboarding: record });
    })
  );

  return router;
}
