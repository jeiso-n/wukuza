import crypto from 'node:crypto';
import express, { type Application, type Request, type Response, type NextFunction } from 'express';
import {
  buildHuaweiMaasRequestBody,
  buildSystemInstruction,
  generateKuzavaneAiReply,
  getAiConfigurationStatus,
  validateAiPayload,
} from './aiService';
import {
  extractBearerToken,
  hashPassword,
  sha256Hex,
  signAccessToken,
  verifyAccessToken,
  verifyPassword,
} from './auth';
import {
  COMP_TO_DB,
  createWukuzaRepository,
  validateGrowthWeights,
  type DbUserRecord,
  type WukuzaRepository,
} from './db/database';
import { JUDGE_DEMO_EMAIL } from './db/seed';
import { getObsConfigurationStatus, HuaweiObsService } from './huaweiObsService';
import { createRateLimiter, securityHeaders } from './middleware/security';
import {
  computeHuaweiMindSporeRecommendations,
  loadMindSporeArtifact,
  type MindSporeRecommendationInput,
} from './mindsporeService';
import { buildOpenApiSpec } from './openapi';
import type {
  CampaignResultEntry,
  CompensationType,
  ExperienceLevel,
  GrowthIndexWeights,
  ManualOutcomeLog,
  Opportunity,
  SocialPlatform,
} from '../src/types/kuzavane';

export interface WukuzaServerContext {
  app: Application;
  repo: WukuzaRepository;
  obs: HuaweiObsService;
  ready: Promise<void>;
}

interface AuthenticatedRequest extends Request {
  authUser?: DbUserRecord;
  authTokenSha256?: string;
}

const ALLOWED_COMP_TYPES: CompensationType[] = [
  'Paid collaboration',
  'Revenue sharing',
  'Skill exchange',
  'Learning partnership',
];

export function createWukuzaApiApp(options?: { dbPath?: string }): WukuzaServerContext {
  const app = express();
  app.use(securityHeaders);
  app.use(express.json({ limit: '512kb' }));

  let repoInstance: WukuzaRepository | null = null;
  let obsInstance: HuaweiObsService | null = null;

  const ready = (async () => {
    repoInstance = await createWukuzaRepository(options);
    obsInstance = new HuaweiObsService(repoInstance);
  })();

  const getRepo = async (): Promise<{ repo: WukuzaRepository; obs: HuaweiObsService }> => {
    await ready;
    if (!repoInstance || !obsInstance) {
      throw new Error('WUKUZA backend repository failed to initialize.');
    }
    return { repo: repoInstance, obs: obsInstance };
  };

  const authRateLimit = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 40,
    message: 'Too many authentication attempts. Please try again in a minute.',
  });

  const aiRateLimit = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 30,
    message: 'AI rate limit reached. Please wait a moment before sending another prompt.',
  });

  const requireAuth = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const token = extractBearerToken(req.headers.authorization);
      if (!token) {
        res.status(401).json({ error: 'UNAUTHORIZED', message: 'Bearer token is required.' });
        return;
      }
      const payload = verifyAccessToken(token);
      if (!payload) {
        res.status(401).json({ error: 'INVALID_TOKEN', message: 'Token is invalid or expired.' });
        return;
      }
      const { repo } = await getRepo();
      const tokenHash = sha256Hex(token);
      const session = await repo.findActiveSession(tokenHash);
      if (!session) {
        res.status(401).json({
          error: 'SESSION_REVOKED',
          message: 'Session has been revoked or expired. Please sign in again.',
        });
        return;
      }
      const user = await repo.findUserById(session.userId);
      if (!user) {
        res.status(401).json({ error: 'USER_NOT_FOUND', message: 'Account not found.' });
        return;
      }
      req.authUser = user;
      req.authTokenSha256 = tokenHash;
      next();
    } catch {
      res.status(500).json({ error: 'AUTH_ERROR', message: 'Failed to verify authentication.' });
    }
  };

  const publicUserDto = (user: DbUserRecord) => ({
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    roleType: user.roleType,
    accountStatus: user.accountStatus,
  });

  // --------------------------------------------------------------------------
  // 1. Health, OpenAPI 3.1 (Huawei Cloud APIG) & Architecture Diagnostics
  // --------------------------------------------------------------------------
  app.get('/api/health', async (_req, res) => {
    try {
      const { repo } = await getRepo();
      const dbStatus = await repo.getStatus();
      const aiStatus = getAiConfigurationStatus();
      const obsStatus = getObsConfigurationStatus();
      res.json({
        ok: true,
        service: 'wukuza-huawei-backend',
        version: '3.0.0',
        timestamp: new Date().toISOString(),
        database: dbStatus,
        ai: aiStatus,
        obs: obsStatus,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: 'DB_ERROR',
        message: err instanceof Error ? err.message : 'Backend initialization failed.',
      });
    }
  });

  app.get('/api/openapi.json', (req, res) => {
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.headers.host || 'localhost:3000';
    res.json(buildOpenApiSpec(`${proto}://${host}`));
  });

  app.get('/api/huawei/architecture', async (_req, res) => {
    try {
      const { repo } = await getRepo();
      const dbStatus = await repo.getStatus();
      const aiStatus = getAiConfigurationStatus();
      const obsStatus = getObsConfigurationStatus();
      const msArtifact = loadMindSporeArtifact();

      res.json({
        ok: true,
        competition: 'Huawei ICT Competition — Innovation Track (Team ArkOn)',
        judgeDemoEmail: JUDGE_DEMO_EMAIL,
        components: [
          {
            id: 'opengauss',
            name: 'Huawei openGauss',
            category: 'Relational Database (DBCOMPATIBILITY = PG)',
            status:
              dbStatus.engine === 'huawei-opengauss' ? 'live_connected' : 'verified_mirror',
            summary:
              dbStatus.engine === 'huawei-opengauss'
                ? `Connected directly to Huawei openGauss (${dbStatus.schemaVersion}).`
                : `Running verified openGauss-compatible relational mirror (node:sqlite) enforcing identical FKs & CHECK constraints. Set OPENGAUSS_URL for live openGauss cluster.`,
            metrics: dbStatus.counts,
          },
          {
            id: 'modelarts_maas',
            name: 'Huawei Cloud ModelArts Studio (MaaS)',
            category: 'Generative AI Coach (Viany)',
            status: aiStatus.configured ? 'live_connected' : 'awaiting_credentials',
            summary: aiStatus.configured
              ? `Active provider: ${aiStatus.provider} (${aiStatus.model}).`
              : 'Multi-provider adapter ready for HUAWEI_MAAS_API_KEY (DeepSeek-V3 / Ascend MaaS) or GEMINI_API_KEY. Returns honest HTTP 503 when unconfigured.',
            activeProvider: aiStatus.provider,
          },
          {
            id: 'mindspore',
            name: 'Huawei MindSpore Recommender',
            category: 'Adaptive Pathway & Collaborator Matching',
            status: 'live_connected',
            summary: `${msArtifact.framework} (${msArtifact.architecture.input_dim}->${msArtifact.architecture.hidden_dim}->${msArtifact.architecture.output_dim}) running live deterministic inference (MSE ${msArtifact.training.final_mse}).`,
          },
          {
            id: 'obs',
            name: 'Huawei Cloud OBS',
            category: 'Object Storage & SHA-256 Artifact Verification',
            status: obsStatus.huaweiObsConfigured ? 'live_connected' : 'verified_mirror',
            summary: obsStatus.huaweiObsConfigured
              ? `Connected to Huawei Cloud OBS bucket "${obsStatus.bucketName}".`
              : `Running verified local OBS mirror ("${obsStatus.bucketName}") with exact SHA-256 byte integrity checks.`,
          },
          {
            id: 'apig_cce',
            name: 'Huawei Cloud APIG & CCE (openEuler)',
            category: 'API Gateway & Cloud Native Deployment',
            status: 'ready',
            summary: 'OpenAPI 3.1.0 spec exported at /api/openapi.json with Docker & openGauss compose stack ready for CCE/CCI.',
          },
        ],
      });
    } catch (err) {
      res.status(500).json({
        error: 'ARCHITECTURE_ERROR',
        message: err instanceof Error ? err.message : 'Unable to fetch architecture status.',
      });
    }
  });

  app.post('/api/huawei/verify', async (_req, res) => {
    const suiteStart = performance.now();
    try {
      const { repo, obs } = await getRepo();
      const checks: {
        id: string;
        name: string;
        component: string;
        passed: boolean;
        durationMs: number;
        detail: string;
      }[] = [];

      // 1. Relational integrity & seeded domain data
      let t0 = performance.now();
      const status = await repo.getStatus();
      const dbOk =
        status.connected &&
        status.counts.countries >= 20 &&
        status.counts.platforms >= 7 &&
        status.counts.monetizationRules >= 140 &&
        status.counts.stories >= 1;
      checks.push({
        id: 'opengauss_relational_integrity',
        name: 'openGauss Relational Data & Seeding',
        component: status.engine,
        passed: dbOk,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        detail: `${status.counts.countries} countries, ${status.counts.platforms} platforms, ${status.counts.monetizationRules} country×platform rules, ${status.counts.stories} stories, ${status.counts.opportunities} briefs.`,
      });

      // 2. SQL CHECK & Foreign Key constraint enforcement
      t0 = performance.now();
      const constraintRes = await repo.runConstraintSelfTest();
      checks.push({
        id: 'sql_constraint_enforcement',
        name: 'SQL CHECK & Foreign Key Enforcement',
        component: 'Huawei openGauss DDL (001–003)',
        passed: constraintRes.passed,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        detail: constraintRes.details,
      });

      // 3. MindSpore neural forward pass inference
      t0 = performance.now();
      const profiles = await repo.listProfiles();
      const msRes = computeHuaweiMindSporeRecommendations(
        {
          countryCode: 'UG',
          platform: 'YouTube',
          selectedField: 'technology',
          participationPathway: 'create',
          contentPreference: 'faceless',
          completedLessonsCount: 6,
          totalLessonsCount: 18,
          totalXp: 210,
          hasSavedNiche: true,
          manualOutcomesCount: 2,
          equipment: { smartphone: true, computer: true },
        },
        profiles
      );
      const msOk =
        msRes.readinessScore >= 0 &&
        msRes.readinessScore <= 100 &&
        msRes.monetizationMix.directPayoutWeightPct +
          msRes.monetizationMix.indirectBusinessWeightPct ===
          100 &&
        msRes.collaboratorMatches.length >= 1;
      checks.push({
        id: 'mindspore_neural_inference',
        name: 'MindSpore 18->24->6 Neural Inference',
        component: msRes.modelMeta.framework,
        passed: msOk,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        detail: `Readiness ${msRes.readinessScore}/100 (${msRes.readinessTier}), track=${msRes.recommendedTrack}, mix=${msRes.monetizationMix.directPayoutWeightPct}% direct / ${msRes.monetizationMix.indirectBusinessWeightPct}% indirect, ${msRes.collaboratorMatches.length} matched collaborators (${msRes.modelMeta.inferenceLatencyMs}ms forward pass).`,
      });

      // 4. AI Coach non-PII sanitization & Huawei MaaS payload builder
      t0 = performance.now();
      const validation = validateAiPayload({
        mode: 'coach',
        message: 'How should I grow on YouTube in Uganda?',
        context: {
          countryName: 'Uganda',
          platform: 'YouTube',
          fieldLabel: 'Tech & Software',
          email: 'leak-attempt@example.com',
          displayName: 'Hidden User',
        },
      });
      let piiOk = false;
      if (validation.valid) {
        const sysPrompt = buildSystemInstruction(validation.payload);
        const maasBody = buildHuaweiMaasRequestBody('DeepSeek-V3', sysPrompt, validation.payload);
        const serialized = JSON.stringify(maasBody);
        piiOk =
          !serialized.includes('leak-attempt@example.com') &&
          !serialized.includes('Hidden User') &&
          sysPrompt.includes('NEVER promise guaranteed income') &&
          maasBody.messages[0].role === 'system';
      }
      checks.push({
        id: 'ai_coach_pii_guardrail',
        name: 'Viany AI Coach PII & MaaS Payload Guardrail',
        component: 'Huawei ModelArts Studio (MaaS) Adapter',
        passed: piiOk,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        detail: piiOk
          ? 'Stripped injected email/name fields, enforced no-guaranteed-income guardrail, and built valid OpenAI-compatible MaaS payload.'
          : 'PII stripping or MaaS payload check failed.',
      });

      // 5. Huawei OBS SHA-256 artifact round-trip integrity check
      t0 = performance.now();
      const testArtifact = await obs.putArtifact({
        userId: null,
        artifactType: 'campaign_report',
        title: 'Self-Verification Diagnostic Snapshot',
        payload: {
          verifiedBy: 'wukuza-backend-verify',
          dbEngine: status.engine,
          mindSporeScore: msRes.readinessScore,
        },
      });
      const integrity = await obs.verifyArtifactIntegrity(testArtifact.id);
      checks.push({
        id: 'huawei_obs_sha256_integrity',
        name: 'Huawei OBS SHA-256 Integrity Check',
        component: testArtifact.storageBackend,
        passed: integrity.verified && testArtifact.sha256Checksum.length === 64,
        durationMs: Number((performance.now() - t0).toFixed(2)),
        detail: integrity.verified
          ? `Stored ${testArtifact.byteSize} bytes (${testArtifact.objectKey}) and verified SHA-256 ${testArtifact.sha256Checksum.slice(0, 16)}...`
          : 'SHA-256 verification failed.',
      });

      const allPassed = checks.every((c) => c.passed);
      const totalDurationMs = Number((performance.now() - suiteStart).toFixed(2));
      await repo.recordTelemetry({
        serviceComponent: 'verification_runner',
        eventType: 'self_verify',
        provider: status.engine,
        latencyMs: totalDurationMs,
        statusCode: allPassed ? 200 : 500,
        metadata: { passedCount: checks.filter((c) => c.passed).length, total: checks.length },
      });

      res.status(allPassed ? 200 : 500).json({
        ok: allPassed,
        allPassed,
        timestamp: new Date().toISOString(),
        engine: status.engine,
        totalDurationMs,
        checks,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        allPassed: false,
        error: 'VERIFY_FAILED',
        message: err instanceof Error ? err.message : 'Verification runner error.',
      });
    }
  });

  // --------------------------------------------------------------------------
  // 2. Huawei MindSpore Adaptive Recommendations
  // --------------------------------------------------------------------------
  app.post('/api/huawei/recommendations', async (req, res) => {
    try {
      const { repo } = await getRepo();
      const input = (req.body ?? {}) as MindSporeRecommendationInput;
      const profiles = await repo.listProfiles();
      const result = computeHuaweiMindSporeRecommendations(input, profiles);
      await repo.recordTelemetry({
        serviceComponent: 'mindspore',
        eventType: 'inference',
        provider: result.modelMeta.modelId,
        latencyMs: result.modelMeta.inferenceLatencyMs,
        statusCode: 200,
        metadata: {
          countryCode: input.countryCode ?? 'UG',
          platform: input.platform ?? 'YouTube',
          readinessScore: result.readinessScore,
        },
      });
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(500).json({
        error: 'MINDSPORE_ERROR',
        message: err instanceof Error ? err.message : 'MindSpore inference failed.',
      });
    }
  });

  // --------------------------------------------------------------------------
  // 3. Public Registry & Bootstrap
  // --------------------------------------------------------------------------
  app.get('/api/bootstrap', async (_req, res) => {
    try {
      const { repo } = await getRepo();
      const [status, countries, platforms, stories, profiles, opportunities, collaborations] =
        await Promise.all([
          repo.getStatus(),
          repo.listCountries(),
          repo.listPlatforms(),
          repo.listStories(),
          repo.listProfiles(),
          repo.listOpportunities(),
          repo.listCollaborations(),
        ]);
      res.json({
        ok: true,
        database: status,
        countries,
        platforms,
        stories,
        profiles,
        opportunities,
        collaborations,
      });
    } catch (err) {
      res.status(500).json({
        error: 'BOOTSTRAP_ERROR',
        message: err instanceof Error ? err.message : 'Failed to load bootstrap payload.',
      });
    }
  });

  app.get('/api/registry/countries', async (_req, res) => {
    const { repo } = await getRepo();
    res.json({ ok: true, countries: await repo.listCountries() });
  });

  app.get('/api/registry/platforms', async (_req, res) => {
    const { repo } = await getRepo();
    res.json({ ok: true, platforms: await repo.listPlatforms() });
  });

  app.get('/api/registry/monetization', async (req, res) => {
    const { repo } = await getRepo();
    const country = String(req.query.country ?? 'UG').toUpperCase();
    const platform = req.query.platform ? (String(req.query.platform) as SocialPlatform) : undefined;
    const records = await repo.getMonetization(country, platform);
    if (records.length === 0) {
      res.status(404).json({
        error: 'NOT_FOUND',
        message: `No monetization record found for country "${country}".`,
      });
      return;
    }
    res.json({ ok: true, records });
  });

  app.get('/api/stories', async (req, res) => {
    const { repo } = await getRepo();
    const stories = await repo.listStories({
      country: req.query.country ? String(req.query.country) : undefined,
      platform: req.query.platform ? String(req.query.platform) : undefined,
      field: req.query.field ? String(req.query.field) : undefined,
    });
    res.json({ ok: true, stories });
  });

  // --------------------------------------------------------------------------
  // 4. Authentication & Session-Backed JWT
  // --------------------------------------------------------------------------
  app.post('/api/auth/register', authRateLimit, async (req, res) => {
    try {
      const { email, password, displayName, roleType } = req.body ?? {};
      const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      const cleanName = typeof displayName === 'string' ? displayName.trim() : '';
      if (!cleanEmail || !cleanEmail.includes('@')) {
        res.status(400).json({ error: 'INVALID_EMAIL', message: 'A valid email is required.' });
        return;
      }
      if (typeof password !== 'string' || password.length < 8) {
        res.status(400).json({
          error: 'WEAK_PASSWORD',
          message: 'Password must be at least 8 characters long.',
        });
        return;
      }
      if (cleanName.length < 2) {
        res.status(400).json({
          error: 'INVALID_NAME',
          message: 'Please enter a display name (at least 2 characters).',
        });
        return;
      }

      const validRoles = ['product_owner', 'content_creator', 'dual_role'];
      const chosenRole = validRoles.includes(roleType) ? roleType : 'dual_role';

      const { repo } = await getRepo();
      const existing = await repo.findUserByEmail(cleanEmail);
      if (existing) {
        res.status(409).json({
          error: 'EMAIL_EXISTS',
          message: 'An account with this email already exists.',
        });
        return;
      }

      const user = await repo.createUser({
        id: `usr-${crypto.randomUUID()}`,
        email: cleanEmail,
        passwordHash: hashPassword(password),
        roleType: chosenRole,
        displayName: cleanName,
      });

      const signed = signAccessToken(user);
      await repo.createSession({
        id: `ses-${crypto.randomUUID()}`,
        userId: user.id,
        tokenSha256: signed.tokenSha256,
        userAgent: req.headers['user-agent'],
        expiresAt: new Date(signed.payload.exp * 1000).toISOString(),
      });

      const state = await repo.getUserFullState(user.id);
      res.status(201).json({
        ok: true,
        token: signed.token,
        user: publicUserDto(user),
        state,
      });
    } catch (err) {
      res.status(500).json({
        error: 'REGISTER_FAILED',
        message: err instanceof Error ? err.message : 'Unable to register account.',
      });
    }
  });

  app.post('/api/auth/login', authRateLimit, async (req, res) => {
    try {
      const { email, password } = req.body ?? {};
      if (typeof email !== 'string' || typeof password !== 'string') {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Email and password are required.' });
        return;
      }
      const { repo } = await getRepo();
      const user = await repo.findUserByEmail(email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' });
        return;
      }

      const signed = signAccessToken(user);
      await repo.createSession({
        id: `ses-${crypto.randomUUID()}`,
        userId: user.id,
        tokenSha256: signed.tokenSha256,
        userAgent: req.headers['user-agent'],
        expiresAt: new Date(signed.payload.exp * 1000).toISOString(),
      });

      const state = await repo.getUserFullState(user.id);
      res.json({
        ok: true,
        token: signed.token,
        user: publicUserDto(user),
        state,
      });
    } catch (err) {
      res.status(500).json({
        error: 'LOGIN_FAILED',
        message: err instanceof Error ? err.message : 'Sign-in failed.',
      });
    }
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    res.json({ ok: true, user: publicUserDto(user) });
  });

  app.post('/api/auth/logout', requireAuth, async (req: AuthenticatedRequest, res) => {
    const { repo } = await getRepo();
    if (req.authTokenSha256) {
      await repo.revokeSession(req.authTokenSha256);
    }
    res.json({ ok: true, message: 'Signed out and session revoked.' });
  });

  // --------------------------------------------------------------------------
  // 5. Authenticated Learner State Sync (with SQL CHECK enforcement)
  // --------------------------------------------------------------------------
  app.get('/api/state', requireAuth, async (req: AuthenticatedRequest, res) => {
    const { repo } = await getRepo();
    const state = await repo.getUserFullState(req.authUser!.id);
    const manualOutcomeLogs = await repo.listManualOutcomes(req.authUser!.id);
    res.json({ ok: true, state, manualOutcomeLogs });
  });

  app.put('/api/state', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      if (body.growthWeights) {
        const w = body.growthWeights as GrowthIndexWeights;
        if (!validateGrowthWeights(w)) {
          res.status(400).json({
            error: 'INVALID_GROWTH_WEIGHTS',
            message:
              'Growth Index weights must be integers between 0 and 100 that sum to exactly 100.',
          });
          return;
        }
      }
      const { repo } = await getRepo();
      const saved = await repo.saveUserFullState(req.authUser!.id, body);
      res.json({ ok: true, state: saved });
    } catch (err) {
      res.status(400).json({
        error: 'STATE_SAVE_FAILED',
        message: err instanceof Error ? err.message : 'Unable to save learner state.',
      });
    }
  });

  // --------------------------------------------------------------------------
  // 6. Manual Business Outcome Logs
  // --------------------------------------------------------------------------
  app.get('/api/outcomes', async (req, res) => {
    const { repo } = await getRepo();
    const token = extractBearerToken(req.headers.authorization);
    let userId: string | undefined;
    if (token) {
      const payload = verifyAccessToken(token);
      if (payload) userId = payload.sub;
    }
    const outcomes = await repo.listManualOutcomes(userId);
    res.json({ ok: true, outcomes });
  });

  app.post('/api/outcomes', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { platform, note, linkClicks, inquiries, leads, sales } = req.body ?? {};
      if (typeof note !== 'string' || note.trim().length < 2) {
        res.status(400).json({ error: 'INVALID_NOTE', message: 'Outcome note is required.' });
        return;
      }
      const counts = [linkClicks, inquiries, leads, sales].map((v) =>
        v === undefined ? 0 : Number(v)
      );
      if (counts.some((n) => !Number.isFinite(n) || n < 0)) {
        res.status(400).json({
          error: 'INVALID_COUNTS',
          message: 'Outcome counts must be non-negative numbers.',
        });
        return;
      }

      const log: ManualOutcomeLog = {
        id: `mo-${crypto.randomUUID()}`,
        date: new Date().toISOString().slice(0, 10),
        platform: (platform || 'YouTube') as SocialPlatform,
        note: note.trim(),
        linkClicks: Math.round(counts[0]),
        inquiries: Math.round(counts[1]),
        leads: Math.round(counts[2]),
        sales: Math.round(counts[3]),
      };
      const { repo } = await getRepo();
      const created = await repo.addManualOutcome(req.authUser!.id, log);
      res.status(201).json({ ok: true, outcome: created });
    } catch (err) {
      res.status(400).json({
        error: 'OUTCOME_FAILED',
        message: err instanceof Error ? err.message : 'Unable to record outcome.',
      });
    }
  });

  // --------------------------------------------------------------------------
  // 7. Collaboration Briefs & Active Workspaces
  // --------------------------------------------------------------------------
  app.get('/api/opportunities', async (_req, res) => {
    const { repo } = await getRepo();
    res.json({ ok: true, opportunities: await repo.listOpportunities() });
  });

  app.post('/api/opportunities', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const b = (req.body ?? {}) as Record<string, unknown>;
      const title = typeof b.title === 'string' ? b.title.trim() : '';
      const compType = b.compensationType as CompensationType;
      const compDetails =
        typeof b.compensationDetails === 'string' ? b.compensationDetails.trim() : '';

      if (!title || !ALLOWED_COMP_TYPES.includes(compType) || compDetails.length < 3) {
        res.status(400).json({
          error: 'INVALID_COMPENSATION',
          message:
            'Every collaboration brief requires a title, valid transparent compensationType, and explicit compensationDetails.',
        });
        return;
      }
      if (!COMP_TO_DB[compType]) {
        res.status(400).json({
          error: 'INVALID_COMPENSATION_ENUM',
          message: 'Unsupported compensation type.',
        });
        return;
      }

      const opp: Opportunity = {
        id: `opp-${crypto.randomUUID()}`,
        title,
        ownerId: req.authUser!.id,
        ownerName: req.authUser!.displayName,
        ownerLocation: typeof b.ownerLocation === 'string' ? b.ownerLocation : 'Uganda',
        productOrService: typeof b.productOrService === 'string' ? b.productOrService : title,
        problemSolved: typeof b.problemSolved === 'string' ? b.problemSolved : 'Needs clear showcase',
        targetAudience: typeof b.targetAudience === 'string' ? b.targetAudience : 'General audience',
        contentNeeded: typeof b.contentNeeded === 'string' ? b.contentNeeded : 'Short demo video',
        preferredPlatforms: Array.isArray(b.preferredPlatforms) && b.preferredPlatforms.length > 0
          ? (b.preferredPlatforms as SocialPlatform[])
          : ['YouTube'],
        experienceLevel: (b.experienceLevel || 'Beginner') as ExperienceLevel,
        expectedDeliverables:
          Array.isArray(b.expectedDeliverables) && b.expectedDeliverables.length > 0
            ? (b.expectedDeliverables as string[])
            : ['2 short-form demo videos'],
        campaignObjective:
          typeof b.campaignObjective === 'string'
            ? b.campaignObjective
            : 'Drive measurable product inquiries',
        compensationType: compType,
        compensationDetails: compDetails,
        timeline: typeof b.timeline === 'string' ? b.timeline : '3 weeks',
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
        applications: [],
      };

      const { repo } = await getRepo();
      const created = await repo.createOpportunity(opp, req.authUser!.id);
      res.status(201).json({ ok: true, opportunity: created });
    } catch (err) {
      res.status(400).json({
        error: 'OPPORTUNITY_FAILED',
        message: err instanceof Error ? err.message : 'Unable to publish opportunity.',
      });
    }
  });

  app.post('/api/opportunities/:id/apply', requireAuth, async (req: AuthenticatedRequest, res) => {
    const { applicantName, applicantRole, proposedFormat, note } = req.body ?? {};
    const { repo } = await getRepo();
    const updated = await repo.applyToOpportunity(
      String(req.params.id),
      {
        id: `app-${crypto.randomUUID()}`,
        applicantName:
          typeof applicantName === 'string' && applicantName.trim()
            ? applicantName.trim()
            : req.authUser!.displayName,
        applicantRole: typeof applicantRole === 'string' ? applicantRole.trim() : 'Creator',
        proposedFormat: typeof proposedFormat === 'string' ? proposedFormat.trim() : 'Short walkthrough',
        note: typeof note === 'string' ? note.trim() : '',
        submittedAt: new Date().toISOString().slice(0, 10),
      },
      req.authUser!.id
    );
    if (!updated) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Opportunity not found.' });
      return;
    }
    res.status(201).json({ ok: true, opportunity: updated });
  });

  app.get('/api/collaborations', async (_req, res) => {
    const { repo } = await getRepo();
    res.json({ ok: true, collaborations: await repo.listCollaborations() });
  });

  app.post(
    '/api/collaborations/:id/deliverables/:deliverableId/toggle',
    requireAuth,
    async (req, res) => {
      const { repo } = await getRepo();
      const updated = await repo.toggleCollaborationDeliverable(
        String(req.params.id),
        String(req.params.deliverableId)
      );
      if (!updated) {
        res.status(404).json({ error: 'NOT_FOUND', message: 'Collaboration not found.' });
        return;
      }
      res.json({ ok: true, collaboration: updated });
    }
  );

  app.post('/api/collaborations/:id/workflow', requireAuth, async (req, res) => {
    const stepNumber = Number(req.body?.stepNumber);
    if (!Number.isInteger(stepNumber) || stepNumber < 1 || stepNumber > 8) {
      res.status(400).json({ error: 'INVALID_STEP', message: 'stepNumber must be 1–8.' });
      return;
    }
    const { repo } = await getRepo();
    const updated = await repo.advanceCollaborationWorkflow(String(req.params.id), stepNumber);
    if (!updated) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Collaboration not found.' });
      return;
    }
    res.json({ ok: true, collaboration: updated });
  });

  app.post('/api/collaborations/:id/results', requireAuth, async (req, res) => {
    const b = (req.body ?? {}) as Partial<CampaignResultEntry>;
    const entry: CampaignResultEntry = {
      id: `res-${crypto.randomUUID()}`,
      date: new Date().toISOString().slice(0, 10),
      channel: (b.channel || 'YouTube') as SocialPlatform,
      deliverableTitle: String(b.deliverableTitle || 'Campaign update'),
      views: Math.max(0, Number(b.views) || 0),
      meaningfulEngagements: Math.max(0, Number(b.meaningfulEngagements) || 0),
      linkClicks: Math.max(0, Number(b.linkClicks) || 0),
      inquiries: Math.max(0, Number(b.inquiries) || 0),
      conversions: Math.max(0, Number(b.conversions) || 0),
      conversionLabel: String(b.conversionLabel || 'leads'),
    };
    const { repo } = await getRepo();
    const updated = await repo.addCollaborationResult(String(req.params.id), entry);
    if (!updated) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Collaboration not found.' });
      return;
    }
    res.status(201).json({ ok: true, collaboration: updated });
  });

  // --------------------------------------------------------------------------
  // 8. Huawei Cloud OBS Artifact Archiving & SHA-256 Verification
  // --------------------------------------------------------------------------
  app.get('/api/obs/artifacts', requireAuth, async (req: AuthenticatedRequest, res) => {
    const { repo } = await getRepo();
    const artifacts = await repo.listObsObjects(req.authUser!.id);
    res.json({ ok: true, config: getObsConfigurationStatus(), artifacts });
  });

  app.post('/api/obs/artifacts', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { repo, obs } = await getRepo();
      const user = req.authUser!;
      const allowedTypes = ['progress_certificate', 'assignment_portfolio', 'campaign_report'];
      const artifactType = allowedTypes.includes(req.body?.artifactType)
        ? req.body.artifactType
        : 'progress_certificate';
      const title =
        typeof req.body?.title === 'string' && req.body.title.trim()
          ? req.body.title.trim().slice(0, 180)
          : `WUKUZA Verified Snapshot — ${user.displayName}`;

      const state = await repo.getUserFullState(user.id);
      const outcomes = await repo.listManualOutcomes(user.id);

      const artifact = await obs.putArtifact({
        userId: user.id,
        artifactType,
        title,
        payload: {
          learnerId: user.id,
          countryCode: state.onboarding.countryCode,
          activePlatform: state.activePlatform,
          pathway: state.onboarding.participationPathway,
          completedLessonsCount: state.completedLessonIds.length,
          completedActivitiesCount: state.completedActivityIds.length,
          savedAssignmentsCount: Object.keys(state.assignmentResponses).length,
          growthWeights: state.growthWeights,
          manualOutcomesLogged: outcomes.length,
        },
      });
      res.status(201).json({ ok: true, artifact });
    } catch (err) {
      res.status(500).json({
        error: 'OBS_UPLOAD_FAILED',
        message: err instanceof Error ? err.message : 'Unable to archive artifact.',
      });
    }
  });

  app.get('/api/obs/artifacts/:id/verify', requireAuth, async (req, res) => {
    const { obs } = await getRepo();
    const result = await obs.verifyArtifactIntegrity(String(req.params.id));
    if (!result.found) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'OBS artifact not found.' });
      return;
    }
    res.json({ ok: true, ...result });
  });

  // --------------------------------------------------------------------------
  // 9. Viany AI Coach (Huawei Cloud ModelArts Studio MaaS + Google Gemini)
  // --------------------------------------------------------------------------
  app.get('/api/ai/status', (_req, res) => {
    res.json(getAiConfigurationStatus());
  });

  app.post('/api/ai/chat', aiRateLimit, async (req, res) => {
    const t0 = performance.now();
    const result = await generateKuzavaneAiReply(req.body);
    try {
      const { repo } = await getRepo();
      await repo.recordTelemetry({
        serviceComponent: 'viany_ai_coach',
        eventType: result.ok ? 'chat_reply' : result.code.toLowerCase(),
        provider: result.ok ? result.providerId : getAiConfigurationStatus().activeProviderId,
        latencyMs: performance.now() - t0,
        statusCode: result.ok ? 200 : result.status,
      });
    } catch {
      // telemetry best-effort
    }
    if (!result.ok) {
      res.status(result.status).json({
        error: result.code,
        message: result.message,
      });
      return;
    }
    res.json(result);
  });

  // 404 fallback for unknown /api/* paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API_NOT_FOUND', message: 'API endpoint not found.' });
  });

  return {
    app,
    get repo() {
      if (!repoInstance) throw new Error('Repository not initialized yet.');
      return repoInstance;
    },
    get obs() {
      if (!obsInstance) throw new Error('OBS service not initialized yet.');
      return obsInstance;
    },
    ready,
  };
}
