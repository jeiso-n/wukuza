import { once } from 'node:events';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { AppConfig } from '../../config/env';
import type { Database } from '../../db/pool';
import { applyPendingMigrations } from '../../migrations/runner';
import { createSilentLogger, type Logger } from '../../logging/logger';
import { createApp } from '../../app';
import { createTestConfig, type TestConfigOptions } from './testApp';
import { createIsolatedSchema } from './testDatabase';

const MIGRATIONS_DIR = 'database/opengauss';

/**
 * Minimal browser-like HTTP client: keeps cookies and echoes the CSRF cookie
 * in the X-CSRF-Token header, exactly as the frontend does.
 */
export class TestApiClient {
  private readonly cookies = new Map<string, string>();

  constructor(public readonly baseUrl: string) {}

  get csrfToken(): string {
    return this.cookies.get('wukuza_csrf') ?? '';
  }

  get sessionToken(): string {
    return this.cookies.get('wukuza_session') ?? '';
  }

  setCookie(name: string, value: string): void {
    this.cookies.set(name, value);
  }

  private cookieHeader(): string {
    return [...this.cookies.entries()].map(([name, value]) => `${name}=${value}`).join('; ');
  }

  private storeCookies(response: Response): void {
    for (const setCookie of response.headers.getSetCookie()) {
      const pair = setCookie.split(';')[0] ?? '';
      const separator = pair.indexOf('=');
      if (separator < 0) continue;
      const name = pair.slice(0, separator).trim();
      const value = pair.slice(separator + 1).trim();
      if (value === '') this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  async request(path: string, init: RequestInit = {}): Promise<Response> {
    const headers: Record<string, string> = {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(this.cookies.size > 0 ? { Cookie: this.cookieHeader() } : {}),
      ...(this.csrfToken ? { 'X-CSRF-Token': this.csrfToken } : {}),
      ...((init.headers as Record<string, string> | undefined) ?? {}),
    };
    const response = await fetch(`${this.baseUrl}${path}`, { ...init, headers });
    this.storeCookies(response);
    return response;
  }

  async ensureCsrf(): Promise<void> {
    if (!this.csrfToken) await this.get('/api/v1/auth/csrf');
  }

  get(path: string): Promise<Response> {
    return this.request(path);
  }

  post(path: string, body?: unknown, headers?: Record<string, string>): Promise<Response> {
    return this.request(path, {
      method: 'POST',
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...(headers ? { headers } : {}),
    });
  }

  patch(path: string, body: unknown): Promise<Response> {
    return this.request(path, { method: 'PATCH', body: JSON.stringify(body) });
  }
}

export interface AuthTestServer {
  baseUrl: string;
  client: TestApiClient;
  database: Database;
  config: AppConfig;
  logs: string[];
  close: () => Promise<void>;
}

export interface AuthTestServerOptions extends TestConfigOptions {
  logger?: Logger;
  logSink?: (line: string) => void;
}

/**
 * Starts an HTTP server backed by a freshly migrated throwaway schema.
 */
export async function startAuthTestServer(
  options: AuthTestServerOptions = {}
): Promise<AuthTestServer> {
  const isolated = await createIsolatedSchema();
  try {
    await applyPendingMigrations(isolated.database, {
      directory: MIGRATIONS_DIR,
      logger: createSilentLogger(),
    });
  } catch (error) {
    await isolated.drop();
    throw error;
  }

  const logs: string[] = [];
  const logSink = options.logSink ?? ((line: string) => logs.push(line));
  const logger =
    options.logger ??
    (await import('../../logging/logger')).createLogger({ level: 'warn', sink: logSink });

  const config = createTestConfig(options);
  const app = createApp({ config, logger, db: isolated.database, startedAt: Date.now() });
  const server: Server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address() as AddressInfo;

  const baseUrl = `http://127.0.0.1:${address.port}`;
  return {
    baseUrl,
    client: new TestApiClient(baseUrl),
    database: isolated.database,
    config,
    logs,
    close: async () => {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      await isolated.drop();
    },
  };
}

let emailCounter = 0;

export function uniqueEmail(prefix = 'learner'): string {
  emailCounter += 1;
  return `${prefix}.${Date.now()}.${emailCounter}@example.com`;
}

export const STRONG_PASSWORD = 'WukuzaStrong123';
