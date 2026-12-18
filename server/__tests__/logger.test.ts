import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createLogger, redactValue } from '../logging/logger';

describe('Structured logger', () => {
  it('emits JSON lines with level, message and context', () => {
    const lines: string[] = [];
    const logger = createLogger({ level: 'info', sink: (line) => lines.push(line) });
    logger.info('server started', { port: 3000 });

    assert.equal(lines.length, 1);
    const entry = JSON.parse(lines[0] as string) as Record<string, unknown>;
    assert.equal(entry.level, 'info');
    assert.equal(entry.msg, 'server started');
    assert.equal(entry.port, 3000);
    assert.equal(typeof entry.time, 'string');
  });

  it('respects the configured level threshold', () => {
    const lines: string[] = [];
    const logger = createLogger({ level: 'warn', sink: (line) => lines.push(line) });
    logger.debug('hidden');
    logger.info('hidden too');
    logger.warn('visible');
    logger.error('visible too');
    assert.equal(lines.length, 2);
  });

  it('redacts sensitive keys at any depth', () => {
    const lines: string[] = [];
    const logger = createLogger({ level: 'info', sink: (line) => lines.push(line) });
    logger.info('request', {
      authorization: 'Bearer secret-token',
      nested: { apiKey: 'key-123', password: 'hunter2', safe: 'kept' },
      list: [{ token: 'abc' }],
    });

    const raw = lines[0] as string;
    assert.ok(!raw.includes('secret-token'));
    assert.ok(!raw.includes('key-123'));
    assert.ok(!raw.includes('hunter2'));
    assert.ok(!raw.includes('abc'));
    assert.ok(raw.includes('kept'));

    const entry = JSON.parse(raw) as Record<string, unknown>;
    assert.equal((entry.nested as Record<string, unknown>).apiKey, '[REDACTED]');
  });

  it('serialises errors without dropping the stack and hides sensitive fields inside them', () => {
    const error = new Error('boom') as Error & { code?: string; token?: string };
    error.code = 'E_TEST';
    error.token = 'super-secret';
    const redacted = redactValue({ error }) as { error: Record<string, unknown> };
    assert.equal(redacted.error.message, 'boom');
    assert.equal(redacted.error.code, 'E_TEST');
    assert.equal(redacted.error.token, '[REDACTED]');
    assert.equal(typeof redacted.error.stack, 'string');
  });

  it('handles circular structures and merges child bindings', () => {
    const lines: string[] = [];
    const logger = createLogger({ level: 'info', base: { service: 'test' }, sink: (l) => lines.push(l) });
    const circular: Record<string, unknown> = { name: 'loop' };
    circular.self = circular;

    logger.child({ component: 'db' }).info('circular', { circular });
    const entry = JSON.parse(lines[0] as string) as Record<string, unknown>;
    assert.equal(entry.service, 'test');
    assert.equal(entry.component, 'db');
    assert.equal((entry.circular as Record<string, unknown>).self, '[Circular]');
  });
});
