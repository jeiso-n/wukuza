import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigError, loadConfig } from '../config/env';

describe('Environment configuration', () => {
  it('applies safe defaults for an empty environment', () => {
    const config = loadConfig({});
    assert.equal(config.env, 'development');
    assert.equal(config.isProduction, false);
    assert.equal(config.server.port, 3000);
    assert.equal(config.server.host, '0.0.0.0');
    assert.equal(config.database.url, null);
    assert.equal(config.database.ssl, false);
    assert.equal(config.database.poolMax, 10);
    assert.equal(config.ai.geminiModel, 'gemini-2.5-flash');
    assert.equal(config.logging.level, 'info');
    assert.equal(config.rateLimit.max, 60);
    assert.equal(config.migrations.directory, 'database/opengauss');
  });

  it('uses error logging by default in test environment', () => {
    const config = loadConfig({ NODE_ENV: 'test' });
    assert.equal(config.logging.level, 'error');
  });

  it('parses valid overrides and treats empty strings as unset', () => {
    const config = loadConfig({
      NODE_ENV: 'production',
      PORT: '8080',
      HOST: '127.0.0.1',
      DATABASE_URL: 'postgresql://user:pass@db.example.com:5432/wukuza',
      DATABASE_SSL: 'true',
      DATABASE_POOL_MAX: '5',
      GEMINI_API_KEY: 'test-key-value',
      GEMINI_MODEL: 'gemini-2.5-pro',
      LOG_LEVEL: 'debug',
      RATE_LIMIT_WINDOW_MS: '30000',
      RATE_LIMIT_MAX: '10',
      MIGRATIONS_DIR: 'db/migrations',
    });
    assert.equal(config.isProduction, true);
    assert.equal(config.server.port, 8080);
    assert.equal(config.database.url, 'postgresql://user:pass@db.example.com:5432/wukuza');
    assert.equal(config.database.ssl, true);
    assert.equal(config.database.poolMax, 5);
    assert.equal(config.ai.geminiApiKey, 'test-key-value');
    assert.equal(config.ai.geminiModel, 'gemini-2.5-pro');
    assert.equal(config.logging.level, 'debug');
    assert.equal(config.rateLimit.windowMs, 30000);
    assert.equal(config.rateLimit.max, 10);
    assert.equal(config.migrations.directory, 'db/migrations');

    const withEmptyStrings = loadConfig({ DATABASE_URL: '', GEMINI_API_KEY: '', LOG_LEVEL: '' });
    assert.equal(withEmptyStrings.database.url, null);
    assert.equal(withEmptyStrings.ai.geminiApiKey, null);
  });

  it('rejects invalid values with a clear ConfigError', () => {
    assert.throws(() => loadConfig({ PORT: 'not-a-port' }), ConfigError);
    assert.throws(() => loadConfig({ PORT: '70000' }), ConfigError);
    assert.throws(() => loadConfig({ NODE_ENV: 'staging' }), ConfigError);
    assert.throws(() => loadConfig({ DATABASE_URL: 'mysql://localhost/wukuza' }), ConfigError);
    assert.throws(() => loadConfig({ DATABASE_SSL: 'yes' }), ConfigError);
    assert.throws(() => loadConfig({ LOG_LEVEL: 'verbose' }), ConfigError);
    assert.throws(() => loadConfig({ RATE_LIMIT_MAX: '0' }), ConfigError);
  });

  it('names the offending variable without echoing its value', () => {
    try {
      loadConfig({ DATABASE_URL: 'mysql://secret-host/db' });
      assert.fail('expected ConfigError');
    } catch (error) {
      assert.ok(error instanceof ConfigError);
      assert.match(error.message, /DATABASE_URL/);
      assert.ok(!error.message.includes('secret-host'));
    }
  });
});
