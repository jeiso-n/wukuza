import { Router, type Request } from 'express';
import type { AppConfig } from '../../config/env';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME, parseCookieHeader } from '../../http/cookies';
import { asyncHandler } from '../../http/middleware/notFound';
import { createRateLimiter } from '../../http/middleware/rateLimit';
import { validate } from '../../http/middleware/validate';
import type { Logger } from '../../logging/logger';
import type { AuthRepository } from './auth.repository';
import { appendCsrfCookie, appendSessionCookie, clearAuthCookies } from './auth.cookies';
import { authenticate, requireCsrf } from './auth.middleware';
import {
  emailVerifySchema,
  loginSchema,
  passwordChangeSchema,
  passwordResetConfirmSchema,
  passwordResetRequestSchema,
  registerSchema,
} from './auth.schemas';
import type { AuthService, RequestMetadata } from './auth.service';
import { generateOpaqueToken, hashToken } from './tokens';

const requestMetadata = (req: Request): RequestMetadata => ({
  ipAddress: req.ip ?? null,
  userAgent: req.get('user-agent') ?? null,
});

export interface AuthRouterDependencies {
  authService: AuthService;
  authRepository: AuthRepository;
  config: AppConfig;
  logger: Logger;
}

export function createAuthRouter(deps: AuthRouterDependencies): Router {
  const router = Router();
  const { config, authRepository, authService, logger } = deps;
  const cookieSettings = { secure: config.auth.cookieSecure };
  const sessionMaxAgeSeconds = config.auth.sessionTtlHours * 3600;
  const authenticateMw = authenticate({ repository: authRepository, logger });
  const sensitiveLimiter = createRateLimiter({
    windowMs: config.auth.rateLimit.windowMs,
    max: config.auth.rateLimit.max,
  });

  router.get('/csrf', (req, res) => {
    const cookies = parseCookieHeader(req.headers.cookie);
    const existing = cookies[CSRF_COOKIE_NAME];
    const token = existing ?? generateOpaqueToken();
    if (!existing) {
      appendCsrfCookie(res, token, sessionMaxAgeSeconds, cookieSettings);
    }
    res.json({ csrfToken: token });
  });

  router.post(
    '/register',
    sensitiveLimiter.middleware,
    requireCsrf(),
    validate({ body: registerSchema }),
    asyncHandler(async (req, res) => {
      const user = await authService.register(req.body, requestMetadata(req));
      res.status(201).json({ user });
    })
  );

  router.post(
    '/login',
    sensitiveLimiter.middleware,
    requireCsrf(),
    validate({ body: loginSchema }),
    asyncHandler(async (req, res) => {
      const cookies = parseCookieHeader(req.headers.cookie);
      const previousToken = cookies[SESSION_COOKIE_NAME];
      if (previousToken) {
        // Rotate any session presented at login (session fixation protection).
        await authRepository.revokeSessionByTokenHash(hashToken(previousToken));
      }

      const csrfToken = generateOpaqueToken();
      const result = await authService.login(req.body, csrfToken, requestMetadata(req));

      appendSessionCookie(res, result.session.token, sessionMaxAgeSeconds, cookieSettings);
      appendCsrfCookie(res, csrfToken, sessionMaxAgeSeconds, cookieSettings);

      res.json({
        user: result.account,
        expiresAt: result.session.expiresAt.toISOString(),
      });
    })
  );

  router.post(
    '/logout',
    authenticateMw,
    requireCsrf(),
    asyncHandler(async (req, res) => {
      const auth = req.auth;
      if (auth) {
        await authService.logout(auth.sessionId, auth.userId, requestMetadata(req));
      }
      clearAuthCookies(res, cookieSettings);
      res.json({ message: 'Signed out.' });
    })
  );

  router.get(
    '/me',
    authenticateMw,
    asyncHandler(async (req, res) => {
      const user = await authService.getCurrentAccount(req.auth?.userId ?? '');
      res.json({ authenticated: true, user });
    })
  );

  router.post(
    '/password/change',
    authenticateMw,
    requireCsrf(),
    validate({ body: passwordChangeSchema }),
    asyncHandler(async (req, res) => {
      const auth = req.auth;
      if (!auth) return;
      await authService.changePassword(
        auth.userId,
        auth.sessionId,
        req.body,
        requestMetadata(req)
      );
      res.json({ message: 'Password updated. Other sessions have been signed out.' });
    })
  );

  router.post(
    '/password/reset-request',
    sensitiveLimiter.middleware,
    requireCsrf(),
    validate({ body: passwordResetRequestSchema }),
    asyncHandler(async (req, res) => {
      await authService.requestPasswordReset(req.body.email, requestMetadata(req));
      res.status(202).json({
        message:
          'If an account exists for that email, password reset instructions have been sent.',
      });
    })
  );

  router.post(
    '/password/reset-confirm',
    sensitiveLimiter.middleware,
    requireCsrf(),
    validate({ body: passwordResetConfirmSchema }),
    asyncHandler(async (req, res) => {
      await authService.confirmPasswordReset(
        req.body.token,
        req.body.newPassword,
        requestMetadata(req)
      );
      res.json({ message: 'Password has been reset. Sign in with your new password.' });
    })
  );

  router.post(
    '/email/verify',
    sensitiveLimiter.middleware,
    requireCsrf(),
    validate({ body: emailVerifySchema }),
    asyncHandler(async (req, res) => {
      await authService.verifyEmail(req.body.token, requestMetadata(req));
      res.json({ message: 'Email address verified.' });
    })
  );

  return router;
}
