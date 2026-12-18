import type { Response } from 'express';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME, serializeCookie } from '../../http/cookies';

export interface CookieSettings {
  secure: boolean;
}

export function appendSessionCookie(
  res: Response,
  token: string,
  maxAgeSeconds: number,
  settings: CookieSettings
): void {
  res.append(
    'Set-Cookie',
    serializeCookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: settings.secure,
      sameSite: 'Lax',
      path: '/',
      maxAgeSeconds,
    })
  );
}

export function appendCsrfCookie(
  res: Response,
  token: string,
  maxAgeSeconds: number,
  settings: CookieSettings
): void {
  // Deliberately readable by the frontend so it can echo it in a header.
  res.append(
    'Set-Cookie',
    serializeCookie(CSRF_COOKIE_NAME, token, {
      httpOnly: false,
      secure: settings.secure,
      sameSite: 'Lax',
      path: '/',
      maxAgeSeconds,
    })
  );
}

export function clearAuthCookies(res: Response, settings: CookieSettings): void {
  for (const name of [SESSION_COOKIE_NAME, CSRF_COOKIE_NAME]) {
    res.append(
      'Set-Cookie',
      serializeCookie(name, '', {
        httpOnly: name === SESSION_COOKIE_NAME,
        secure: settings.secure,
        sameSite: 'Lax',
        path: '/',
        maxAgeSeconds: 0,
      })
    );
  }
}
