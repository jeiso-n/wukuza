import type { RequestHandler } from 'express';
import type { AppConfig } from '../../config/env';
import { forbidden, unauthorized } from '../../errors/AppError';
import {
  CSRF_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  parseCookieHeader,
} from '../../http/cookies';
import { asyncHandler } from '../../http/middleware/notFound';
import type { Logger } from '../../logging/logger';
import type { AuthRepository } from './auth.repository';
import { hasPermission, type Permission } from './rbac';
import { generateOpaqueToken, hashToken, timingSafeEqualStrings } from './tokens';

export interface AuthMiddlewareDependencies {
  repository: AuthRepository;
  logger: Logger;
}

export function authenticate(deps: AuthMiddlewareDependencies): RequestHandler {
  return asyncHandler(async (req, _res, next) => {
    const cookies = parseCookieHeader(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];
    if (!token) {
      next(unauthorized());
      return;
    }

    const session = await deps.repository.findActiveSessionByTokenHash(hashToken(token));
    if (!session) {
      next(unauthorized());
      return;
    }

    const [roles, permissions] = await Promise.all([
      deps.repository.getUserRoles(session.userId),
      deps.repository.getUserPermissions(session.userId),
    ]);

    req.auth = {
      sessionId: session.id,
      userId: session.userId,
      roles,
      permissions,
      csrfTokenHash: session.csrfTokenHash,
      expiresAt: session.expiresAt,
    };

    void deps.repository.touchSession(session.id).catch((error: unknown) => {
      deps.logger.warn('failed to update session activity', { error });
    });

    next();
  });
}

export function requirePermission(permission: Permission): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) {
      next(unauthorized());
      return;
    }
    if (!hasPermission(req.auth.permissions, permission)) {
      next(forbidden());
      return;
    }
    next();
  };
}

/**
 * Double-submit CSRF protection. The header must match the readable cookie, and
 * for authenticated requests it must also match the session-bound token hash.
 */
export function requireCsrf(): RequestHandler {
  return (req, _res, next) => {
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      next();
      return;
    }

    const cookies = parseCookieHeader(req.headers.cookie);
    const cookieToken = cookies[CSRF_COOKIE_NAME];
    const headerToken = req.get('x-csrf-token');

    if (!cookieToken || !headerToken || !timingSafeEqualStrings(cookieToken, headerToken)) {
      next(forbidden('CSRF token is missing or invalid.'));
      return;
    }

    if (req.auth && !timingSafeEqualStrings(hashToken(headerToken), req.auth.csrfTokenHash)) {
      next(forbidden('CSRF token does not match the active session.'));
      return;
    }

    next();
  };
}

export function ensureCsrfCookie(config: AppConfig): RequestHandler {
  return (req, res, next) => {
    const cookies = parseCookieHeader(req.headers.cookie);
    if (!cookies[CSRF_COOKIE_NAME]) {
      const token = generateOpaqueToken();
      res.append(
        'Set-Cookie',
        `wukuza_csrf=${token}; Path=/; Max-Age=${config.auth.sessionTtlHours * 3600}; SameSite=Lax${
          config.auth.cookieSecure ? '; Secure' : ''
        }`
      );
    }
    next();
  };
}
