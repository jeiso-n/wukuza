import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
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

async function registerAndLogin(client: TestApiClient): Promise<{ email: string; userId: string }> {
  const email = uniqueEmail();
  await client.ensureCsrf();
  const registered = await client.post('/api/v1/auth/register', {
    email,
    password: STRONG_PASSWORD,
  });
  assert.equal(registered.status, 201);
  const body = (await registered.json()) as { user: { id: string } };
  const login = await client.post('/api/v1/auth/login', {
    email,
    password: STRONG_PASSWORD,
  });
  assert.equal(login.status, 200);
  return { email: email.toLowerCase(), userId: body.user.id };
}

const describeDb = hasTestDatabase
  ? describe
  : (name: string, _fn: () => void) =>
      describe(name, { skip: 'TEST_DATABASE_URL is not set' }, () => undefined);

describeDb('User profiles and onboarding persistence (integration)', () => {
  before(async () => {
    testServer = await startAuthTestServer();
  });

  after(async () => {
    await testServer?.close();
  });

  it('returns and updates the authenticated profile', async () => {
    const client = newClient();
    const account = await registerAndLogin(client);

    const me = await client.get('/api/v1/users/me');
    assert.equal(me.status, 200);
    const meBody = (await me.json()) as {
      account: { email: string };
      profile: { displayName: string };
    };
    assert.equal(meBody.account.email, account.email);

    const patch = await client.patch('/api/v1/users/me/profile', {
      displayName: 'Updated Name',
      headline: 'Farmer and creator',
      countryCode: 'KE',
    });
    assert.equal(patch.status, 200);
    const patchBody = (await patch.json()) as {
      profile: { displayName: string; headline: string; countryCode: string };
    };
    assert.equal(patchBody.profile.displayName, 'Updated Name');
    assert.equal(patchBody.profile.headline, 'Farmer and creator');
    assert.equal(patchBody.profile.countryCode, 'KE');

    const refreshed = (await (await client.get('/api/v1/users/me')).json()) as {
      account: { displayName: string };
    };
    assert.equal(refreshed.account.displayName, 'Updated Name');
  });

  it('validates profile updates', async () => {
    const client = newClient();
    await registerAndLogin(client);

    assert.equal(
      (await client.patch('/api/v1/users/me/profile', { avatarUrl: 'not-a-url' })).status,
      422
    );
    assert.equal(
      (await client.patch('/api/v1/users/me/profile', { countryCode: 'ZZ' })).status,
      422
    );
    assert.equal(
      (await client.patch('/api/v1/users/me/profile', { accountStatus: 'active' })).status,
      422
    );
  });

  it('keeps profiles isolated between users', async () => {
    const clientA = newClient();
    const clientB = newClient();
    await registerAndLogin(clientA);
    await registerAndLogin(clientB);

    await clientA.patch('/api/v1/users/me/profile', { displayName: 'Only A' });
    const profileB = (await (await clientB.get('/api/v1/users/me/profile')).json()) as {
      profile: { displayName: string };
    };
    assert.notEqual(profileB.profile.displayName, 'Only A');
  });

  it('persists partial onboarding and updates it over time', async () => {
    const client = newClient();
    await registerAndLogin(client);

    const created = await client.post('/api/v1/onboarding', { countryCode: 'UG' });
    assert.equal(created.status, 201);
    const createdBody = (await created.json()) as {
      onboarding: { completed: boolean; primaryPlatform: string | null; countryCode: string };
    };
    assert.equal(createdBody.onboarding.completed, false);
    assert.equal(createdBody.onboarding.primaryPlatform, null);
    assert.equal(createdBody.onboarding.countryCode, 'UG');

    const updated = await client.patch('/api/v1/onboarding/me', {
      skills: 'acoustic guitar',
      mainObjective: 'Teach people what I know',
      participationPathway: 'create',
      equipment: { smartphone: true },
    });
    assert.equal(updated.status, 200);
    const updatedBody = (await updated.json()) as {
      onboarding: {
        skills: string;
        countryCode: string;
        equipment: Record<string, boolean>;
        mainObjective: string;
      };
    };
    assert.equal(updatedBody.onboarding.skills, 'acoustic guitar');
    assert.equal(updatedBody.onboarding.countryCode, 'UG');
    assert.equal(updatedBody.onboarding.equipment.smartphone, true);

    const completed = await client.patch('/api/v1/onboarding/me', { completed: true });
    assert.equal(completed.status, 200);

    const fetched = (await (await client.get('/api/v1/onboarding/me')).json()) as {
      onboarding: { completed: boolean; skills: string };
    };
    assert.equal(fetched.onboarding.completed, true);
    assert.equal(fetched.onboarding.skills, 'acoustic guitar');
  });

  it('isolates onboarding records between users', async () => {
    const clientA = newClient();
    const clientB = newClient();
    await registerAndLogin(clientA);
    await registerAndLogin(clientB);

    await clientA.post('/api/v1/onboarding', { countryCode: 'UG' });

    const bRecord = await clientB.get('/api/v1/onboarding/me');
    assert.equal(bRecord.status, 200);
    assert.equal(((await bRecord.json()) as { onboarding: unknown }).onboarding, null);

    const bPatchWithoutCountry = await clientB.patch('/api/v1/onboarding/me', { skills: 'tailoring' });
    assert.equal(bPatchWithoutCountry.status, 422);

    const bCreate = await clientB.post('/api/v1/onboarding', { countryCode: 'KE' });
    assert.equal(bCreate.status, 201);

    const aRecord = (await (await clientA.get('/api/v1/onboarding/me')).json()) as {
      onboarding: { countryCode: string };
    };
    assert.equal(aRecord.onboarding.countryCode, 'UG');
  });

  it('rejects unsupported countries and platforms', async () => {
    const client = newClient();
    await registerAndLogin(client);

    assert.equal((await client.post('/api/v1/onboarding', { countryCode: 'ZZ' })).status, 422);
    assert.equal(
      (
        await client.post('/api/v1/onboarding', {
          countryCode: 'UG',
          primaryPlatform: 'Myspace',
        })
      ).status,
      422
    );
  });

  it('requires authentication for profile and onboarding endpoints', async () => {
    const anonymous = newClient();
    assert.equal((await anonymous.get('/api/v1/users/me')).status, 401);
    assert.equal((await anonymous.get('/api/v1/onboarding/me')).status, 401);
    assert.equal(
      (await anonymous.post('/api/v1/onboarding', { countryCode: 'UG' })).status,
      401
    );
  });
});
