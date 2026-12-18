import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hashToken } from '../modules/auth/tokens';
import {
  startAuthTestServer,
  STRONG_PASSWORD,
  TestApiClient,
  uniqueEmail,
  type AuthTestServer,
} from './helpers/authTestServer';
import { hasTestDatabase } from './helpers/testDatabase';

let testServer: AuthTestServer | undefined;

function server(): AuthTestServer {
  assert.ok(testServer, 'test server must be started');
  return testServer;
}

function newClient(): TestApiClient {
  return new TestApiClient(server().baseUrl);
}

async function register(
  client: TestApiClient,
  email = uniqueEmail(),
  password = STRONG_PASSWORD
): Promise<{ email: string; userId: string }> {
  await client.ensureCsrf();
  const response = await client.post('/api/v1/auth/register', { email, password });
  assert.equal(response.status, 201);
  const body = (await response.json()) as { user: { id: string } };
  return { email: email.toLowerCase(), userId: body.user.id };
}

async function registerAndLogin(
  client: TestApiClient
): Promise<{ email: string; userId: string }> {
  const account = await register(client);
  const login = await client.post('/api/v1/auth/login', {
    email: account.email,
    password: STRONG_PASSWORD,
  });
  assert.equal(login.status, 200);
  return account;
}

function extractToken(logs: string[], parameter: string): string {
  const match = logs.join('\n').match(new RegExp(`${parameter}=([A-Za-z0-9_-]+)`));
  if (!match?.[1]) throw new Error(`Token ${parameter} was not found in captured email logs`);
  return match[1];
}

const describeDb = hasTestDatabase
  ? describe
  : (name: string, _fn: () => void) =>
      describe(name, { skip: 'TEST_DATABASE_URL is not set' }, () => undefined);

describeDb('Authentication and sessions (integration)', () => {
  before(async () => {
    testServer = await startAuthTestServer();
  });

  after(async () => {
    await testServer?.close();
  });

  it('registers an account, hashes the password, and never returns secrets', async () => {
    const client = newClient();
    await client.ensureCsrf();
    const email = uniqueEmail('Register');
    const response = await client.post('/api/v1/auth/register', {
      email,
      password: STRONG_PASSWORD,
      displayName: 'Amina Test',
    });
    assert.equal(response.status, 201);

    const raw = JSON.stringify((await response.json()) as Record<string, unknown>);
    assert.ok(!raw.includes('passwordHash'));
    assert.ok(!raw.includes('scrypt$'));
    assert.ok(!raw.includes(STRONG_PASSWORD));

    const stored = await server().database.query<{ password_hash: string; email: string }>(
      'SELECT password_hash, email FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    assert.equal(stored.rows[0]?.email, email.toLowerCase());
    assert.match(stored.rows[0]?.password_hash ?? '', /^scrypt\$/);
    assert.ok(!(stored.rows[0]?.password_hash ?? '').includes(STRONG_PASSWORD));

    const profile = await server().database.query<{ display_name: string }>(
      'SELECT display_name FROM profiles WHERE user_id = (SELECT id FROM users WHERE email = $1)',
      [email.toLowerCase()]
    );
    assert.equal(profile.rows[0]?.display_name, 'Amina Test');
  });

  it('rejects duplicate emails regardless of case', async () => {
    const email = uniqueEmail('Duplicate');
    const first = newClient();
    await register(first, email);

    const second = newClient();
    await second.ensureCsrf();
    const response = await second.post('/api/v1/auth/register', {
      email: email.toUpperCase(),
      password: STRONG_PASSWORD,
    });
    assert.equal(response.status, 409);
    const body = (await response.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'CONFLICT');
  });

  it('rejects invalid registration input', async () => {
    const client = newClient();
    await client.ensureCsrf();

    assert.equal(
      (await client.post('/api/v1/auth/register', { email: 'not-an-email', password: STRONG_PASSWORD }))
        .status,
      422
    );
    assert.equal(
      (await client.post('/api/v1/auth/register', { email: uniqueEmail(), password: 'short' }))
        .status,
      422
    );
    assert.equal(
      (
        await client.post('/api/v1/auth/register', {
          email: uniqueEmail(),
          password: STRONG_PASSWORD,
          roles: ['admin'],
        })
      ).status,
      422
    );
  });

  it('returns identical errors for unknown email and wrong password', async () => {
    const client = newClient();
    await register(client);

    const wrongPasswordClient = newClient();
    await wrongPasswordClient.ensureCsrf();
    const wrongPassword = await wrongPasswordClient.post('/api/v1/auth/login', {
      email: uniqueEmail('KnownChallenge'),
      password: STRONG_PASSWORD,
    });
    assert.equal(wrongPassword.status, 401);

    const known = newClient();
    await register(known);
    const badPassword = await known.post('/api/v1/auth/login', {
      email: uniqueEmail('UnknownChallenge'),
      password: 'WrongPassword123',
    });
    assert.equal(badPassword.status, 401);

    const firstBody = (await wrongPassword.json()) as { error: { code: string; message: string } };
    const secondBody = (await badPassword.json()) as { error: { code: string; message: string } };
    assert.equal(firstBody.error.code, secondBody.error.code);
    assert.equal(firstBody.error.message, secondBody.error.message);
  });

  it('creates an HTTP-only session cookie on login and restores the user', async () => {
    const client = newClient();
    const account = await register(client);
    const login = await client.post('/api/v1/auth/login', {
      email: account.email,
      password: STRONG_PASSWORD,
    });
    assert.equal(login.status, 200);

    const setCookie = login.headers.getSetCookie().join('; ');
    assert.match(setCookie, /wukuza_session=/);
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /SameSite=Lax/);

    const me = await client.get('/api/v1/auth/me');
    assert.equal(me.status, 200);
    const body = (await me.json()) as { authenticated: boolean; user: { email: string; roles: string[] } };
    assert.equal(body.authenticated, true);
    assert.equal(body.user.email, account.email);
    assert.deepEqual(body.user.roles, ['user']);

    const anonymous = await newClient().get('/api/v1/auth/me');
    assert.equal(anonymous.status, 401);
  });

  it('revokes the session on logout and rejects reuse of the old cookie', async () => {
    const client = newClient();
    await registerAndLogin(client);
    const token = client.sessionToken;

    const logout = await client.post('/api/v1/auth/logout');
    assert.equal(logout.status, 200);
    assert.equal(client.sessionToken, '', 'session cookie must be cleared');

    const reuse = newClient();
    reuse.setCookie('wukuza_session', token);
    assert.equal((await reuse.get('/api/v1/auth/me')).status, 401);

    const session = await server().database.query<{ revoked_at: Date | null }>(
      'SELECT revoked_at FROM auth_sessions WHERE token_hash = $1',
      [hashToken(token)]
    );
    assert.ok(session.rows[0]?.revoked_at instanceof Date);
  });

  it('rejects expired sessions', async () => {
    const client = newClient();
    await registerAndLogin(client);
    await server().database.query(
      `UPDATE auth_sessions SET expires_at = CURRENT_TIMESTAMP - INTERVAL '1 minute' WHERE token_hash = $1`,
      [hashToken(client.sessionToken)]
    );
    assert.equal((await client.get('/api/v1/auth/me')).status, 401);
  });

  it('requires a matching CSRF token for state-changing requests', async () => {
    const client = newClient();
    const account = await register(client);

    const missing = await client.post(
      '/api/v1/auth/login',
      { email: account.email, password: STRONG_PASSWORD },
      { 'X-CSRF-Token': '' }
    );
    assert.equal(missing.status, 403);

    const mismatched = await client.post(
      '/api/v1/auth/login',
      { email: account.email, password: STRONG_PASSWORD },
      { 'X-CSRF-Token': 'wrong-token' }
    );
    assert.equal(mismatched.status, 403);
  });

  it('rotates the session on re-login (session fixation protection)', async () => {
    const client = newClient();
    const account = await register(client);
    await client.post('/api/v1/auth/login', { email: account.email, password: STRONG_PASSWORD });
    const firstToken = client.sessionToken;

    await client.post('/api/v1/auth/login', { email: account.email, password: STRONG_PASSWORD });
    const secondToken = client.sessionToken;
    assert.notEqual(firstToken, secondToken);

    const oldSession = await server().database.query<{ revoked_at: Date | null }>(
      'SELECT revoked_at FROM auth_sessions WHERE token_hash = $1',
      [hashToken(firstToken)]
    );
    assert.ok(oldSession.rows[0]?.revoked_at instanceof Date);
  });

  it('changes the password and signs out other sessions', async () => {
    const account = await registerAndLogin(newClient());
    const firstDevice = newClient();
    const secondDevice = newClient();
    for (const device of [firstDevice, secondDevice]) {
      await device.ensureCsrf();
      await device.post('/api/v1/auth/login', {
        email: account.email,
        password: STRONG_PASSWORD,
      });
    }

    const weakAttempt = await firstDevice.post('/api/v1/auth/password/change', {
      currentPassword: 'DefinitelyWrong123',
      newPassword: 'NewStrongPass456',
    });
    assert.equal(weakAttempt.status, 422);

    const changed = await firstDevice.post('/api/v1/auth/password/change', {
      currentPassword: STRONG_PASSWORD,
      newPassword: 'NewStrongPass456',
    });
    assert.equal(changed.status, 200);

    assert.equal((await firstDevice.get('/api/v1/auth/me')).status, 200);
    assert.equal((await secondDevice.get('/api/v1/auth/me')).status, 401);

    const oldLoginClient = newClient();
    await oldLoginClient.ensureCsrf();
    const oldLogin = await oldLoginClient.post('/api/v1/auth/login', {
      email: account.email,
      password: STRONG_PASSWORD,
    });
    assert.equal(oldLogin.status, 401);

    const freshLogin = newClient();
    await freshLogin.ensureCsrf();
    const newLogin = await freshLogin.post('/api/v1/auth/login', {
      email: account.email,
      password: 'NewStrongPass456',
    });
    assert.equal(newLogin.status, 200);
  });

  it('completes the single-use password reset workflow', async () => {
    const mailServer = await startAuthTestServer({ emailProvider: 'console' });
    try {
      const client = new TestApiClient(mailServer.baseUrl);
      const account = await register(client);

      const request = await client.post('/api/v1/auth/password/reset-request', {
        email: account.email,
      });
      assert.equal(request.status, 202);
      const token = extractToken(mailServer.logs, 'reset_token');

      const confirm = await client.post('/api/v1/auth/password/reset-confirm', {
        token,
        newPassword: 'ResetPassword789',
      });
      assert.equal(confirm.status, 200);

      const reused = await client.post('/api/v1/auth/password/reset-confirm', {
        token,
        newPassword: 'AnotherPassword789',
      });
      assert.equal(reused.status, 422);

      const oldLoginClient = new TestApiClient(mailServer.baseUrl);
      await oldLoginClient.ensureCsrf();
      const oldLogin = await oldLoginClient.post('/api/v1/auth/login', {
        email: account.email,
        password: STRONG_PASSWORD,
      });
      assert.equal(oldLogin.status, 401);

      const newClientInstance = new TestApiClient(mailServer.baseUrl);
      await newClientInstance.ensureCsrf();
      const newLogin = await newClientInstance.post('/api/v1/auth/login', {
        email: account.email,
        password: 'ResetPassword789',
      });
      assert.equal(newLogin.status, 200);
    } finally {
      await mailServer.close();
    }
  });

  it('rejects expired password reset tokens', async () => {
    const mailServer = await startAuthTestServer({ emailProvider: 'console' });
    try {
      const client = new TestApiClient(mailServer.baseUrl);
      const account = await register(client);
      await client.post('/api/v1/auth/password/reset-request', { email: account.email });
      const token = extractToken(mailServer.logs, 'reset_token');

      await mailServer.database.query(
        `UPDATE auth_password_reset_tokens SET expires_at = CURRENT_TIMESTAMP - INTERVAL '1 minute' WHERE token_hash = $1`,
        [hashToken(token)]
      );

      const confirm = await client.post('/api/v1/auth/password/reset-confirm', {
        token,
        newPassword: 'ResetPassword789',
      });
      assert.equal(confirm.status, 422);
    } finally {
      await mailServer.close();
    }
  });

  it('reports unavailable email delivery honestly instead of pretending to send', async () => {
    const client = newClient();
    const account = await register(client);
    const response = await client.post('/api/v1/auth/password/reset-request', {
      email: account.email,
    });
    assert.equal(response.status, 503);
    const body = (await response.json()) as { error: { code: string } };
    assert.equal(body.error.code, 'SERVICE_UNAVAILABLE');
  });

  it('verifies an email address once with a valid token', async () => {
    const mailServer = await startAuthTestServer({ emailProvider: 'console' });
    try {
      const client = new TestApiClient(mailServer.baseUrl);
      const account = await register(client);
      const token = extractToken(mailServer.logs, 'verify_token');

      const verify = await client.post('/api/v1/auth/email/verify', { token });
      assert.equal(verify.status, 200);

      const login = await client.post('/api/v1/auth/login', {
        email: account.email,
        password: STRONG_PASSWORD,
      });
      assert.equal(login.status, 200);
      const me = (await (await client.get('/api/v1/auth/me')).json()) as {
        user: { emailVerified: boolean };
      };
      assert.equal(me.user.emailVerified, true);

      const reuse = await client.post('/api/v1/auth/email/verify', { token });
      assert.equal(reuse.status, 422);
      const invalid = await client.post('/api/v1/auth/email/verify', {
        token: 'x'.repeat(43),
      });
      assert.equal(invalid.status, 422);
    } finally {
      await mailServer.close();
    }
  });

  it('denies cross-user access and allows it after a role is granted', async () => {
    const userA = newClient();
    const userB = newClient();
    const accountA = await registerAndLogin(userA);
    const accountB = await register(userB);

    assert.equal((await userA.get(`/api/v1/users/${accountB.userId}`)).status, 403);
    assert.equal((await userA.get(`/api/v1/users/${accountA.userId}`)).status, 200);

    await server().database.query(
      `INSERT INTO auth_user_roles (user_id, role_code) VALUES ($1, 'mentor') ON CONFLICT DO NOTHING`,
      [accountA.userId]
    );
    assert.equal((await userA.get(`/api/v1/users/${accountB.userId}`)).status, 200);
  });

  it('rejects privilege-escalation attempts through profile updates', async () => {
    const client = newClient();
    const account = await registerAndLogin(client);

    assert.equal((await client.patch('/api/v1/users/me', { roles: ['admin'] })).status, 422);
    assert.equal(
      (await client.patch('/api/v1/users/me/profile', { accountStatus: 'suspended' })).status,
      422
    );
    assert.equal(
      (await client.patch('/api/v1/users/me/profile', { emailVerified: true })).status,
      422
    );

    const roles = await server().database.query<{ role_code: string }>(
      'SELECT role_code FROM auth_user_roles WHERE user_id = $1 ORDER BY role_code',
      [account.userId]
    );
    assert.deepEqual(
      roles.rows.map((row) => row.role_code),
      ['user']
    );
  });

  it('records authentication audit events', async () => {
    const client = newClient();
    const account = await registerAndLogin(client);
    await client.post('/api/v1/auth/logout');

    const events = await server().database.query<{ event_type: string }>(
      'SELECT event_type FROM auth_audit_events WHERE user_id = $1',
      [account.userId]
    );
    const types = events.rows.map((row) => row.event_type);
    assert.ok(types.includes('register'));
    assert.ok(types.includes('login'));
    assert.ok(types.includes('logout'));
  });

  it('enforces database foreign keys and unique constraints', async () => {
    const database = server().database;
    await assert.rejects(
      database.query(
        `INSERT INTO auth_sessions (id, user_id, token_hash, csrf_token_hash, expires_at)
         VALUES ('sess-x', 'missing-user', $1, $2, CURRENT_TIMESTAMP + INTERVAL '1 hour')`,
        ['a'.repeat(64), 'b'.repeat(64)]
      ),
      (error: unknown) => (error as { databaseCode?: string }).databaseCode === '23503'
    );

    const email = uniqueEmail('Constraint');
    await database.query(
      `INSERT INTO users (id, email, password_hash, role_type) VALUES ('db-user-1', $1, 'x', 'dual_role')`,
      [email]
    );
    await assert.rejects(
      database.query(
        `INSERT INTO users (id, email, password_hash, role_type) VALUES ('db-user-2', $1, 'x', 'dual_role')`,
        [email]
      ),
      (error: unknown) => (error as { databaseCode?: string }).databaseCode === '23505'
    );
  });

  it('rate limits sensitive authentication endpoints', async () => {
    const limitedServer = await startAuthTestServer({ authRateLimitMax: 2 });
    try {
      const client = new TestApiClient(limitedServer.baseUrl);
      await client.ensureCsrf();
      const attempt = () =>
        client.post('/api/v1/auth/login', {
          email: 'nobody@example.com',
          password: 'SomePassword123',
        });
      assert.equal((await attempt()).status, 401);
      assert.equal((await attempt()).status, 401);
      const limited = await attempt();
      assert.equal(limited.status, 429);
      assert.ok(Number(limited.headers.get('retry-after')) >= 1);
    } finally {
      await limitedServer.close();
    }
  });
});
