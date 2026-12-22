import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createWukuzaApiApp, type WukuzaServerContext } from '../app';
import { JUDGE_DEMO_EMAIL, JUDGE_DEMO_PASSWORD } from '../db/seed';

let serverCtx: WukuzaServerContext;
let server: http.Server;
let baseUrl = '';

async function requestJson(
  route: string,
  options: RequestInit = {}
): Promise<{ status: number; body: Record<string, unknown> }> {
  const res = await fetch(`${baseUrl}${route}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    },
  });
  const body = (await res.json()) as Record<string, unknown>;
  return { status: res.status, body };
}

describe('WUKUZA Huawei Technologies Verified Backend Integration Suite', () => {
  before(async () => {
    serverCtx = createWukuzaApiApp({ dbPath: ':memory:' });
    await serverCtx.ready;
    server = serverCtx.app.listen(0, '127.0.0.1');
    await new Promise<void>((resolve) => server.once('listening', () => resolve()));
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
    await serverCtx.repo.close();
  });

  it('serves /api/health, /api/huawei/architecture, and valid OpenAPI 3.1.0 spec', async () => {
    const health = await requestJson('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.ok, true);
    const db = health.body.database as { engine: string; counts: Record<string, number> };
    assert.equal(db.engine, 'embedded-sqlite-opengauss-mirror');
    assert.equal(db.counts.countries, 20);
    assert.equal(db.counts.platforms, 7);
    assert.equal(db.counts.monetizationRules, 140);

    const arch = await requestJson('/api/huawei/architecture');
    assert.equal(arch.status, 200);
    assert.equal(arch.body.ok, true);
    const comps = arch.body.components as { id: string }[];
    assert.ok(comps.some((c) => c.id === 'opengauss'));
    assert.ok(comps.some((c) => c.id === 'modelarts_maas'));
    assert.ok(comps.some((c) => c.id === 'mindspore'));
    assert.ok(comps.some((c) => c.id === 'obs'));
    assert.ok(comps.some((c) => c.id === 'apig_cce'));

    const spec = await requestJson('/api/openapi.json');
    assert.equal(spec.status, 200);
    assert.equal(spec.body.openapi, '3.1.0');
    assert.ok(spec.body['x-huawei-apig-backend']);
  });

  it('passes all 5 live backend self-verification checks via POST /api/huawei/verify', async () => {
    const verify = await requestJson('/api/huawei/verify', { method: 'POST' });
    assert.equal(verify.status, 200);
    assert.equal(verify.body.allPassed, true);
    const checks = verify.body.checks as { id: string; passed: boolean }[];
    assert.equal(checks.length, 5);
    assert.ok(checks.every((c) => c.passed));
  });

  it('returns verified UG monetization rules and honest Needs verification fallback for TZ', async () => {
    const ug = await requestJson('/api/registry/monetization?country=UG&platform=YouTube');
    assert.equal(ug.status, 200);
    const ugRecs = ug.body.records as { directAvailability: string; verificationStatus: string }[];
    assert.equal(ugRecs[0].directAvailability, 'Officially available');
    assert.equal(ugRecs[0].verificationStatus, 'Verified');

    const tz = await requestJson('/api/registry/monetization?country=TZ&platform=TikTok');
    assert.equal(tz.status, 200);
    const tzRecs = tz.body.records as { directAvailability: string; verificationStatus: string }[];
    assert.equal(tzRecs[0].directAvailability, 'Needs verification');
    assert.equal(tzRecs[0].verificationStatus, 'Needs verification');
  });

  it('supports Judge demo login, new learner registration, /api/auth/me, and session revocation on logout', async () => {
    const judgeLogin = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: JUDGE_DEMO_EMAIL, password: JUDGE_DEMO_PASSWORD }),
    });
    assert.equal(judgeLogin.status, 200);
    assert.ok(typeof judgeLogin.body.token === 'string');

    const reg = await requestJson('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: 'pilot.learner@wukuza.africa',
        password: 'StrongPassword2026!',
        displayName: 'Pilot Learner',
      }),
    });
    assert.equal(reg.status, 201);
    const token = String(reg.body.token);

    const me = await requestJson('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(me.status, 200);
    assert.equal((me.body.user as { email: string }).email, 'pilot.learner@wukuza.africa');

    const logout = await requestJson('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(logout.status, 200);

    const meAfterLogout = await requestJson('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meAfterLogout.status, 401);
  });

  it('persists learner state round-trip and rejects invalid Growth Index weights not summing to 100', async () => {
    const login = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: JUDGE_DEMO_EMAIL, password: JUDGE_DEMO_PASSWORD }),
    });
    const authHeaders = { Authorization: `Bearer ${String(login.body.token)}` };

    const invalid = await requestJson('/api/state', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        growthWeights: {
          businessOutcomes: 40,
          meaningfulEngagement: 40,
          collaborationReliability: 40,
          consistentAudienceGrowth: 20,
        },
      }),
    });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error, 'INVALID_GROWTH_WEIGHTS');

    const saveOk = await requestJson('/api/state', {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        completedLessonIds: ['yt-l1-1', 'yt-l1-2', 'yt-l2-1'],
        growthWeights: {
          businessOutcomes: 40,
          meaningfulEngagement: 25,
          collaborationReliability: 20,
          consistentAudienceGrowth: 15,
        },
      }),
    });
    assert.equal(saveOk.status, 200);

    const fetched = await requestJson('/api/state', { headers: authHeaders });
    assert.equal(fetched.status, 200);
    const st = fetched.body.state as {
      completedLessonIds: string[];
      growthWeights: { businessOutcomes: number };
    };
    assert.deepEqual(st.completedLessonIds, ['yt-l1-1', 'yt-l1-2', 'yt-l2-1']);
    assert.equal(st.growthWeights.businessOutcomes, 40);
  });

  it('logs manual outcomes, enforces transparent compensation on opportunities, and supports applications', async () => {
    const login = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: JUDGE_DEMO_EMAIL, password: JUDGE_DEMO_PASSWORD }),
    });
    const authHeaders = { Authorization: `Bearer ${String(login.body.token)}` };

    const outcome = await requestJson('/api/outcomes', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        platform: 'YouTube',
        note: '5 WhatsApp shop inquiries from tutorial link',
        linkClicks: 42,
        inquiries: 5,
        leads: 3,
        sales: 1,
      }),
    });
    assert.equal(outcome.status, 201);

    const badOpp = await requestJson('/api/opportunities', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Free Exposure Only',
        compensationType: 'unpaid_exposure',
        compensationDetails: '',
      }),
    });
    assert.equal(badOpp.status, 400);

    const goodOpp = await requestJson('/api/opportunities', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Produce 2 Tutorial Clips for DukaLedger',
        productOrService: 'DukaLedger App',
        compensationType: 'Paid collaboration',
        compensationDetails: 'UGX 180,000 per approved walkthrough clip',
        preferredPlatforms: ['YouTube', 'TikTok'],
      }),
    });
    assert.equal(goodOpp.status, 201);
    const oppId = String((goodOpp.body.opportunity as { id: string }).id);

    const apply = await requestJson(`/api/opportunities/${oppId}/apply`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        applicantName: 'Amina Namono',
        applicantRole: 'Videographer',
        proposedFormat: '2 vertical smartphone walkthroughs',
        note: 'Available this week in Kampala.',
      }),
    });
    assert.equal(apply.status, 201);
    const apps = (apply.body.opportunity as { applications: unknown[] }).applications;
    assert.equal(apps.length, 1);
  });

  it('runs Huawei MindSpore 18-feature neural inference and ranks collaborators', async () => {
    const res = await requestJson('/api/huawei/recommendations', {
      method: 'POST',
      body: JSON.stringify({
        countryCode: 'UG',
        platform: 'TikTok',
        selectedField: 'business',
        participationPathway: 'commission',
        contentPreference: 'faceless',
        equipment: { smartphone: true, computer: false },
        completedLessonsCount: 4,
        totalLessonsCount: 16,
        totalXp: 160,
        hasSavedNiche: true,
        manualOutcomesCount: 3,
      }),
    });
    assert.equal(res.status, 200);
    const score = Number(res.body.readinessScore);
    assert.ok(score >= 0 && score <= 100);
    const mix = res.body.monetizationMix as {
      directPayoutWeightPct: number;
      indirectBusinessWeightPct: number;
    };
    assert.equal(mix.directPayoutWeightPct + mix.indirectBusinessWeightPct, 100);
    assert.ok(mix.indirectBusinessWeightPct > mix.directPayoutWeightPct);
    const matches = res.body.collaboratorMatches as { matchScorePct: number }[];
    assert.ok(matches.length >= 2);
    assert.ok(matches[0].matchScorePct >= matches[1].matchScorePct);
  });

  it('archives and verifies SHA-256 integrity of Huawei OBS artifacts', async () => {
    const login = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: JUDGE_DEMO_EMAIL, password: JUDGE_DEMO_PASSWORD }),
    });
    const authHeaders = { Authorization: `Bearer ${String(login.body.token)}` };

    const created = await requestJson('/api/obs/artifacts', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        artifactType: 'progress_certificate',
        title: 'Judge Verification Progress Certificate',
      }),
    });
    assert.equal(created.status, 201);
    const artifact = created.body.artifact as { id: string; sha256Checksum: string };
    assert.equal(artifact.sha256Checksum.length, 64);

    const verified = await requestJson(`/api/obs/artifacts/${artifact.id}/verify`, {
      headers: authHeaders,
    });
    assert.equal(verified.status, 200);
    assert.equal(verified.body.verified, true);
    assert.equal(verified.body.byteSizeMatch, true);
    assert.equal(verified.body.computedSha256, artifact.sha256Checksum);
  });
});
