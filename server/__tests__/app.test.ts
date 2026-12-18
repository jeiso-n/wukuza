import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app';
import type { Database } from '../db/pool';
import { createSilentLogger } from '../logging/logger';
import {
  createTestApp,
  createTestConfig,
  jsonRequest,
  postJson,
  withTestServer,
} from './helpers/testApp';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function withoutGeminiKey(): () => void {
  const previousKey = process.env.GEMINI_API_KEY;
  const previousModel = process.env.GEMINI_MODEL;
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_MODEL;
  return () => {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
    if (previousModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = previousModel;
  };
}

describe('API application foundation', () => {
  it('serves /api/v1/health with request metadata', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const { status, headers, body } = await jsonRequest(`${baseUrl}/api/v1/health`);
      assert.equal(status, 200);
      assert.equal(body.status, 'ok');
      assert.equal(body.service, 'wukuza-api');
      assert.equal(body.environment, 'test');
      assert.equal(typeof body.uptimeSeconds, 'number');
      const requestId = headers.get('x-request-id');
      assert.ok(requestId && UUID_PATTERN.test(requestId));
      assert.equal(body.requestId, requestId);
    });
  });

  it('assigns a unique request id per request', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const first = await jsonRequest(`${baseUrl}/api/v1/health`);
      const second = await jsonRequest(`${baseUrl}/api/v1/health`);
      assert.notEqual(first.headers.get('x-request-id'), second.headers.get('x-request-id'));
    });
  });

  it('reports readiness honestly when no database is configured', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const { status, body } = await jsonRequest(`${baseUrl}/api/v1/ready`);
      assert.equal(status, 200);
      assert.equal(body.status, 'ready');
      assert.equal(body.degraded, true);
      assert.deepEqual(body.checks, { database: 'not_configured' });
    });
  });

  it('returns 503 readiness when the configured database is down', async () => {
    const downDatabase: Database = {
      query: async () => {
        throw new Error('not implemented in stub');
      },
      withTransaction: async () => {
        throw new Error('not implemented in stub');
      },
      checkHealth: async () => ({ status: 'down', latencyMs: 3, error: 'connection refused' }),
      close: async () => undefined,
    };

    await withTestServer(createTestApp({ db: downDatabase }), async (baseUrl) => {
      const { status, body } = await jsonRequest(`${baseUrl}/api/v1/ready`);
      assert.equal(status, 503);
      assert.equal(body.status, 'not_ready');
      assert.deepEqual(body.checks, { database: 'down', latencyMs: 3 });
    });
  });

  it('sets security headers, with a strict production CSP', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const dev = await jsonRequest(`${baseUrl}/api/v1/health`);
      assert.equal(dev.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(dev.headers.get('x-frame-options'), 'DENY');
      assert.match(dev.headers.get('content-security-policy') ?? '', /script-src 'self' 'unsafe-inline'/);
      assert.equal(dev.headers.get('strict-transport-security'), null);
    });

    const productionApp = createApp({
      config: createTestConfig({ isProduction: true }),
      logger: createSilentLogger(),
      db: null,
    });
    await withTestServer(productionApp, async (baseUrl) => {
      const prod = await jsonRequest(`${baseUrl}/api/v1/health`);
      const csp = prod.headers.get('content-security-policy') ?? '';
      assert.match(csp, /script-src 'self'(;|$)/);
      assert.ok(!csp.includes("'unsafe-eval'"));
      assert.match(prod.headers.get('strict-transport-security') ?? '', /max-age=/);
    });
  });

  it('returns a structured 404 envelope for unknown routes', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const { status, body } = await jsonRequest(`${baseUrl}/api/v1/does-not-exist`);
      assert.equal(status, 404);
      const error = body.error as Record<string, unknown>;
      assert.equal(error.code, 'NOT_FOUND');
      assert.match(String(error.message), /GET \/api\/v1\/does-not-exist/);
      assert.ok(UUID_PATTERN.test(String(error.requestId)));
    });
  });

  it('rate limits API traffic with 429 and Retry-After', async () => {
    await withTestServer(createTestApp({ rateLimitMax: 2 }), async (baseUrl) => {
      assert.equal((await fetch(`${baseUrl}/api/v1/health`)).status, 200);
      assert.equal((await fetch(`${baseUrl}/api/v1/health`)).status, 200);
      const limited = await fetch(`${baseUrl}/api/v1/health`);
      assert.equal(limited.status, 429);
      assert.ok(Number(limited.headers.get('retry-after')) >= 1);
      const body = (await limited.json()) as { error: { code: string } };
      assert.equal(body.error.code, 'RATE_LIMITED');
    });
  });

  it('preserves the legacy /api/ai contract, including string error codes', async () => {
    const restore = withoutGeminiKey();
    try {
      await withTestServer(createTestApp(), async (baseUrl) => {
        const status = await jsonRequest(`${baseUrl}/api/ai/status`);
        assert.equal(status.status, 200);
        assert.equal(status.body.configured, false);

        const response = await postJson(`${baseUrl}/api/ai/chat`, {
          mode: 'coach',
          message: 'How does YouTube monetization work in Uganda?',
        });
        assert.equal(response.status, 503);
        const body = (await response.json()) as Record<string, unknown>;
        assert.equal(body.error, 'AI_NOT_CONFIGURED');
        assert.equal(typeof body.message, 'string');
      });
    } finally {
      restore();
    }
  });

  it('returns 400 for malformed JSON on the legacy AI route', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{ not json',
      });
      assert.equal(response.status, 400);
      const body = (await response.json()) as Record<string, unknown>;
      assert.equal(body.error, 'INVALID_JSON');
    });
  });

  it('rejects oversized request bodies with 413', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'coach', message: 'x'.repeat(70_000) }),
      });
      assert.equal(response.status, 413);
      const body = (await response.json()) as Record<string, unknown>;
      assert.equal(body.error, 'PAYLOAD_TOO_LARGE');
    });
  });

  it('validates v1 AI requests with field-level details', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const invalidMode = await postJson(`${baseUrl}/api/v1/ai/chat`, {
        mode: 'unknown',
        message: 'Hello there',
      });
      assert.equal(invalidMode.status, 422);
      const body = (await invalidMode.json()) as {
        error: { code: string; requestId: string; details: { path: string }[] };
      };
      assert.equal(body.error.code, 'VALIDATION_ERROR');
      assert.ok(UUID_PATTERN.test(body.error.requestId));
      assert.ok(body.error.details.some((issue) => issue.path === 'mode'));
    });
  });

  it('rejects non-whitelisted context fields on the v1 AI route', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const response = await postJson(`${baseUrl}/api/v1/ai/chat`, {
        mode: 'coach',
        message: 'Help me with my niche',
        context: { countryName: 'Uganda', email: 'leak@example.com' },
      });
      assert.equal(response.status, 422);
      const body = (await response.json()) as { error: { code: string } };
      assert.equal(body.error.code, 'VALIDATION_ERROR');
    });
  });

  it('reports database-backed features as unavailable when no database is configured', async () => {
    await withTestServer(createTestApp(), async (baseUrl) => {
      const { status, body } = await jsonRequest(`${baseUrl}/api/v1/auth/me`);
      assert.equal(status, 503);
      assert.equal((body.error as Record<string, unknown>).code, 'DATABASE_UNAVAILABLE');
    });
  });

  it('v1 AI returns an honest 503 envelope when Gemini is not configured', async () => {
    const restore = withoutGeminiKey();
    try {
      await withTestServer(createTestApp(), async (baseUrl) => {
        const response = await postJson(`${baseUrl}/api/v1/ai/chat`, {
          mode: 'lesson_help',
          message: 'Explain the first lesson simply',
          context: { countryName: 'Uganda', platform: 'YouTube' },
        });
        assert.equal(response.status, 503);
        const body = (await response.json()) as {
          error: { code: string; message: string; requestId: string };
        };
        assert.equal(body.error.code, 'AI_NOT_CONFIGURED');
        assert.ok(UUID_PATTERN.test(body.error.requestId));
      });
    } finally {
      restore();
    }
  });
});
