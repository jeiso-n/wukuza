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

async function registerAndLogin(client: TestApiClient): Promise<{ userId: string }> {
  const email = uniqueEmail('learning');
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
  return { userId: body.user.id };
}

interface ProgressBody {
  progress: {
    completedLessonIds: string[];
    completedChecklistIds: string[];
    completedActivityIds: string[];
    assignmentResponses: Record<string, string>;
    outcomeLogs: { id: string; platform: string; note: string }[];
    activePlatform: string | null;
    addedPlatforms: string[];
    totalXp: number;
  };
}

const readProgress = async (response: Response): Promise<ProgressBody['progress']> => {
  assert.equal(response.status, 200);
  return ((await response.json()) as ProgressBody).progress;
};

const describeDb = hasTestDatabase
  ? describe
  : (name: string, _fn: () => void) =>
      describe(name, { skip: 'TEST_DATABASE_URL is not set' }, () => undefined);

describeDb('Learning progress persistence (integration)', () => {
  before(async () => {
    testServer = await startAuthTestServer();
  });

  after(async () => {
    await testServer?.close();
  });

  it('requires authentication', async () => {
    assert.equal((await newClient().get('/api/v1/learning/progress')).status, 401);
  });

  it('tracks lesson completion in both directions', async () => {
    const client = newClient();
    await registerAndLogin(client);

    const completed = await readProgress(
      await client.request('/api/v1/learning/lessons/yt-l1-1', {
        method: 'PUT',
        body: JSON.stringify({ completed: true }),
      })
    );
    assert.deepEqual(completed.completedLessonIds, ['yt-l1-1']);
    assert.equal(completed.totalXp, 15);

    const repeated = await readProgress(
      await client.request('/api/v1/learning/lessons/yt-l1-1', {
        method: 'PUT',
        body: JSON.stringify({ completed: true }),
      })
    );
    assert.deepEqual(repeated.completedLessonIds, ['yt-l1-1']);

    const removed = await readProgress(
      await client.request('/api/v1/learning/lessons/yt-l1-1', {
        method: 'PUT',
        body: JSON.stringify({ completed: false }),
      })
    );
    assert.deepEqual(removed.completedLessonIds, []);
    assert.equal(removed.totalXp, 0);
  });

  it('records activity completions once and toggles checklist items', async () => {
    const client = newClient();
    await registerAndLogin(client);

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const progress = await readProgress(
        await client.post('/api/v1/learning/activities/act-yt-lvl-1')
      );
      assert.deepEqual(progress.completedActivityIds, ['act-yt-lvl-1']);
      assert.equal(progress.totalXp, 30);
    }

    const added = await readProgress(
      await client.request('/api/v1/learning/checklists/yt-c1-1', {
        method: 'PUT',
        body: JSON.stringify({ completed: true }),
      })
    );
    assert.deepEqual(added.completedChecklistIds, ['yt-c1-1']);

    const removed = await readProgress(
      await client.request('/api/v1/learning/checklists/yt-c1-1', {
        method: 'PUT',
        body: JSON.stringify({ completed: false }),
      })
    );
    assert.deepEqual(removed.completedChecklistIds, []);
  });

  it('awards assignment XP only for meaningful responses', async () => {
    const client = newClient();
    await registerAndLogin(client);

    const short = await readProgress(
      await client.request('/api/v1/learning/assignments/yt-assign-1', {
        method: 'PUT',
        body: JSON.stringify({ response: 'short' }),
      })
    );
    assert.equal(short.totalXp, 0);

    const meaningful = await readProgress(
      await client.request('/api/v1/learning/assignments/yt-assign-1', {
        method: 'PUT',
        body: JSON.stringify({ response: 'My 45-second bakery process demo outline.' }),
      })
    );
    assert.equal(meaningful.totalXp, 25);
    assert.equal(
      meaningful.assignmentResponses['yt-assign-1'],
      'My 45-second bakery process demo outline.'
    );

    const overwritten = await readProgress(
      await client.request('/api/v1/learning/assignments/yt-assign-1', {
        method: 'PUT',
        body: JSON.stringify({ response: 'A better, longer final response.' }),
      })
    );
    assert.equal(overwritten.assignmentResponses['yt-assign-1'], 'A better, longer final response.');
    assert.equal(overwritten.totalXp, 25);
  });

  it('logs validated business outcomes', async () => {
    const client = newClient();
    await registerAndLogin(client);

    const created = await client.post('/api/v1/learning/outcomes', {
      platform: 'YouTube',
      note: '4 booking inquiries from acoustic reel',
      inquiries: 4,
      linkClicks: 12,
    });
    assert.equal(created.status, 201);
    const body = (await created.json()) as {
      outcome: { id: string; platform: string; inquiries: number };
    };
    assert.equal(body.outcome.platform, 'YouTube');
    assert.equal(body.outcome.inquiries, 4);
    assert.ok(body.outcome.id.length > 0);

    const listed = (await (await client.get('/api/v1/learning/outcomes')).json()) as {
      outcomes: { note: string }[];
    };
    assert.equal(listed.outcomes.length, 1);

    assert.equal(
      (
        await client.post('/api/v1/learning/outcomes', {
          platform: 'Myspace',
          note: 'invalid platform',
        })
      ).status,
      422
    );
    assert.equal(
      (
        await client.post('/api/v1/learning/outcomes', {
          platform: 'YouTube',
          note: 'negative',
          inquiries: -3,
        })
      ).status,
      422
    );
  });

  it('sets exactly one active platform while keeping added platforms', async () => {
    const client = newClient();
    const account = await registerAndLogin(client);

    await client.request('/api/v1/learning/platform', {
      method: 'PUT',
      body: JSON.stringify({ platform: 'TikTok' }),
    });
    const progress = await readProgress(
      await client.request('/api/v1/learning/platform', {
        method: 'PUT',
        body: JSON.stringify({ platform: 'YouTube' }),
      })
    );
    assert.equal(progress.activePlatform, 'YouTube');
    assert.deepEqual([...progress.addedPlatforms].sort(), ['TikTok', 'YouTube']);

    const primaries = await server().database.query<{ count: number }>(
      'SELECT count(*)::int AS count FROM user_platforms WHERE user_id = $1 AND is_primary',
      [account.userId]
    );
    assert.equal(primaries.rows[0]?.count, 1);
  });

  it('imports an existing local snapshot idempotently', async () => {
    const client = newClient();
    await registerAndLogin(client);

    const snapshot = {
      completedLessonIds: ['yt-l1-1', 'yt-l1-2'],
      completedChecklistIds: ['yt-c1-1'],
      completedActivityIds: ['act-yt-lvl-1'],
      assignmentResponses: { 'yt-assign-1': 'A meaningful imported response.' },
      addedPlatforms: ['YouTube'],
      activePlatform: 'YouTube',
    };

    const first = await readProgress(
      await client.post('/api/v1/learning/import', snapshot)
    );
    assert.equal(first.completedLessonIds.length, 2);
    assert.equal(first.totalXp, 2 * 15 + 30 + 25);
    assert.equal(first.activePlatform, 'YouTube');

    const second = await readProgress(
      await client.post('/api/v1/learning/import', snapshot)
    );
    assert.equal(second.completedLessonIds.length, 2);
    assert.equal(second.completedActivityIds.length, 1);
    assert.equal(second.totalXp, first.totalXp);
  });

  it('isolates learning data between users', async () => {
    const clientA = newClient();
    const clientB = newClient();
    await registerAndLogin(clientA);
    await registerAndLogin(clientB);

    await clientA.post('/api/v1/learning/import', {
      completedLessonIds: ['yt-l1-1'],
      completedActivityIds: ['act-yt-lvl-1'],
    });

    const progressB = await readProgress(await clientB.get('/api/v1/learning/progress'));
    assert.deepEqual(progressB.completedLessonIds, []);
    assert.deepEqual(progressB.completedActivityIds, []);
    assert.equal(progressB.totalXp, 0);
  });

  it('clears learning artifacts on request while keeping business outcomes', async () => {
    const client = newClient();
    await registerAndLogin(client);

    await client.post('/api/v1/learning/import', {
      completedLessonIds: ['yt-l1-1'],
      assignmentResponses: { 'yt-assign-1': 'Some saved assignment text.' },
    });
    await client.post('/api/v1/learning/outcomes', {
      platform: 'YouTube',
      note: 'Kept after reset',
    });

    const cleared = await readProgress(
      await client.request('/api/v1/learning/progress', { method: 'DELETE' })
    );
    assert.deepEqual(cleared.completedLessonIds, []);
    assert.deepEqual(cleared.assignmentResponses, {});
    assert.equal(cleared.outcomeLogs.length, 1);
    assert.equal(cleared.totalXp, 0);
  });

  it('rejects invalid identifiers and payloads', async () => {
    const client = newClient();
    await registerAndLogin(client);

    assert.equal(
      (
        await client.request('/api/v1/learning/lessons/bad%24id', {
          method: 'PUT',
          body: JSON.stringify({ completed: true }),
        })
      ).status,
      422
    );
    assert.equal(
      (
        await client.request('/api/v1/learning/lessons/yt-l1-1', {
          method: 'PUT',
          body: JSON.stringify({ completed: 'yes' }),
        })
      ).status,
      422
    );
  });
});
