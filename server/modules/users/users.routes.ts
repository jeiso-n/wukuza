import { Router } from 'express';
import type { AppConfig } from '../../config/env';
import { forbidden, notFound, validationError } from '../../errors/AppError';
import { asyncHandler } from '../../http/middleware/notFound';
import { validate } from '../../http/middleware/validate';
import type { Logger } from '../../logging/logger';
import type { AuthRepository } from '../auth/auth.repository';
import { authenticate, requireCsrf } from '../auth/auth.middleware';
import { accountPatchSchema, profilePatchSchema } from '../auth/auth.schemas';
import type { AuthService } from '../auth/auth.service';
import { hasPermission, PERMISSIONS } from '../auth/rbac';
import type { UsersRepository } from './users.repository';

export interface UsersRouterDependencies {
  authRepository: AuthRepository;
  usersRepository: UsersRepository;
  authService: AuthService;
  config: AppConfig;
  logger: Logger;
}

export function createUsersRouter(deps: UsersRouterDependencies): Router {
  const router = Router();
  const { authRepository, usersRepository, authService, config, logger } = deps;
  const authenticateMw = authenticate({ repository: authRepository, logger });
  const csrf = requireCsrf();

  router.use(authenticateMw);

  router.get(
    '/me',
    asyncHandler(async (req, res) => {
      const userId = req.auth?.userId ?? '';
      const [account, profile] = await Promise.all([
        authService.getCurrentAccount(userId),
        usersRepository.getProfileByUserId(userId),
      ]);
      res.json({ account, profile });
    })
  );

  router.patch(
    '/me',
    csrf,
    validate({ body: accountPatchSchema }),
    asyncHandler(async (req, res) => {
      const userId = req.auth?.userId ?? '';
      const profile = await usersRepository.updateProfile(userId, {
        preferredLanguage: req.body.preferredLanguage,
      });
      if (!profile) throw notFound('Profile not found.');
      res.json({ profile });
    })
  );

  router.get(
    '/me/profile',
    asyncHandler(async (req, res) => {
      const userId = req.auth?.userId ?? '';
      const profile = await usersRepository.getProfileByUserId(userId);
      if (!profile) throw notFound('Profile not found.');
      res.json({ profile });
    })
  );

  router.patch(
    '/me/profile',
    csrf,
    validate({ body: profilePatchSchema }),
    asyncHandler(async (req, res) => {
      const userId = req.auth?.userId ?? '';
      if (req.body.countryCode && !(await usersRepository.countryExists(req.body.countryCode))) {
        throw validationError('Unsupported country code.', [
          { path: 'countryCode', message: 'Country is not supported yet.' },
        ]);
      }
      const profile = await usersRepository.updateProfile(userId, req.body);
      if (!profile) throw notFound('Profile not found.');
      res.json({ profile });
    })
  );

  router.get(
    '/:userId',
    asyncHandler(async (req, res) => {
      const auth = req.auth;
      if (!auth) throw notFound('User not found.');
      const targetId = req.params.userId ?? '';
      if (targetId !== auth.userId && !hasPermission(auth.permissions, PERMISSIONS.USERS_READ)) {
        throw forbidden();
      }

      const account = await authRepository.findAccountById(targetId);
      if (!account) throw notFound('User not found.');
      const profile = await usersRepository.getProfileByUserId(targetId);

      res.json({
        id: account.id,
        displayName: profile?.displayName ?? 'WUKUZA member',
        headline: profile?.headline ?? '',
        countryCode: profile?.countryCode ?? null,
        experienceLevel: profile?.experienceLevel ?? 'Beginner',
        joinedAt: account.createdAt.toISOString(),
      });
    })
  );

  return router;
}
