import type { AddressInfo } from 'node:net';
import { once } from 'node:events';
import type { Server } from 'node:http';
import type { Express } from 'express';
import { createApp } from '../../app';
import type { AppConfig } from '../../config/env';
import type { Database } from '../../db/pool';
import { createSilentLogger } from '../../logging/logger';

export interface TestConfigOptions {
  rateLimitMax?: number;
  authRateLimitMax?: number;
  isProduction?: boolean;
  emailProvider?: 'none' | 'console';
}

export function createTestConfig(options: TestConfigOptions = {}): AppConfig {
  return {
    env: options.isProduction ? 'production' : 'test',
    isProduction: options.isProduction ?? false,
    server: { port: 0, host: '127.0.0.1', appUrl: 'http://localhost:3000' },
    database: { url: null, ssl: false, poolMax: 2 },
    ai: { geminiApiKey: null, geminiModel: 'gemini-2.5-flash' },
    logging: { level: 'error' },
    rateLimit: { windowMs: 60_000, max: options.rateLimitMax ?? 1000 },
    auth: {
      sessionTtlHours: 168,
      passwordResetTtlMinutes: 30,
      emailVerificationTtlHours: 24,
      cookieSecure: false,
      emailProvider: options.emailProvider ?? 'none',
      rateLimit: { windowMs: 900_000, max: options.authRateLimitMax ?? 10_000 },
    },
    migrations: { directory: 'database/opengauss' },
  };
}

export function createTestApp(options: TestConfigOptions & { db?: Database | null } = {}): Express {
  return createApp({
    config: createTestConfig(options),
    logger: createSilentLogger(),
    db: options.db ?? null,
    startedAt: Date.now(),
  });
}

export async function withTestServer(
  app: Express,
  fn: (baseUrl: string) => Promise<void>
): Promise<void> {
  const server: Server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address() as AddressInfo;
  try {
    await fn(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

export async function jsonRequest(
  url: string,
  init?: RequestInit
): Promise<{ status: number; headers: Headers; body: Record<string, unknown> }> {
  const response = await fetch(url, init);
  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  return { status: response.status, headers: response.headers, body };
}

export function postJson(url: string, payload: unknown): Promise<Response> {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
