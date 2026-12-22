export function buildOpenApiSpec(baseUrl = 'http://localhost:3000') {
  return {
    openapi: '3.1.0',
    info: {
      title: 'WUKUZA API — Huawei ICT Competition Verified Backend',
      version: '3.0.0',
      description:
        'Country-aware social media education, Viany AI coaching (Huawei Cloud ModelArts Studio MaaS & Google Gemini), Huawei MindSpore adaptive recommendations, Huawei openGauss relational persistence (DBCOMPATIBILITY = PG), and Huawei Cloud OBS SHA-256 artifact verification.',
      contact: {
        name: 'WUKUZA — Team ArkOn',
      },
    },
    servers: [
      {
        url: baseUrl,
        description: 'Active WUKUZA API Server (ready for Huawei Cloud APIG backend import)',
      },
    ],
    'x-huawei-apig-backend': {
      type: 'HTTP',
      vpcChannelEnabled: true,
      targetRuntime: 'Huawei Cloud CCE / CCI (openEuler Node.js)',
      databaseEngine: 'Huawei openGauss (DBCOMPATIBILITY = PG)',
      aiInference: 'Huawei Cloud ModelArts Studio (MaaS) + Huawei MindSpore MLP v1',
      objectStorage: 'Huawei Cloud OBS (SHA-256 verified artifacts)',
    },
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Session-verified HMAC-SHA256 JWT stored hashed in user_sessions.',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
          },
          required: ['error', 'message'],
        },
        MindSporeRecommendationRequest: {
          type: 'object',
          properties: {
            countryCode: { type: 'string', example: 'UG' },
            platform: { type: 'string', example: 'YouTube' },
            selectedField: { type: 'string', example: 'technology' },
            participationPathway: {
              type: 'string',
              enum: ['create', 'commission', 'coordinate'],
            },
            contentPreference: {
              type: 'string',
              enum: ['face', 'faceless', 'both', 'unsure'],
            },
            equipment: { type: 'object' },
            completedLessonsCount: { type: 'integer', minimum: 0 },
            totalLessonsCount: { type: 'integer', minimum: 1 },
            totalXp: { type: 'integer', minimum: 0 },
            hasSavedNiche: { type: 'boolean' },
            manualOutcomesCount: { type: 'integer', minimum: 0 },
            collaborationsCount: { type: 'integer', minimum: 0 },
          },
        },
        GrowthWeights: {
          type: 'object',
          properties: {
            businessOutcomes: { type: 'integer', minimum: 0, maximum: 100 },
            meaningfulEngagement: { type: 'integer', minimum: 0, maximum: 100 },
            collaborationReliability: { type: 'integer', minimum: 0, maximum: 100 },
            consistentAudienceGrowth: { type: 'integer', minimum: 0, maximum: 100 },
          },
          required: [
            'businessOutcomes',
            'meaningfulEngagement',
            'collaborationReliability',
            'consistentAudienceGrowth',
          ],
          description: 'Weights MUST sum to exactly 100 (enforced in both API and SQL CHECK constraint).',
        },
      },
    },
    paths: {
      '/api/health': {
        get: {
          tags: ['Diagnostics'],
          summary: 'Health check and active relational DB engine report',
          responses: { '200': { description: 'Healthy backend status' } },
        },
      },
      '/api/openapi.json': {
        get: {
          tags: ['Diagnostics'],
          summary: 'OpenAPI 3.1.0 specification for Huawei Cloud APIG import',
          responses: { '200': { description: 'OpenAPI JSON specification' } },
        },
      },
      '/api/huawei/architecture': {
        get: {
          tags: ['Huawei Stack'],
          summary: 'Live status of Huawei openGauss, ModelArts MaaS, MindSpore, OBS, and APIG',
          responses: { '200': { description: 'Huawei architecture readiness report' } },
        },
      },
      '/api/huawei/verify': {
        post: {
          tags: ['Huawei Stack'],
          summary: 'Runs 5 live backend verification checks (DB integrity, SQL CHECKs, MindSpore, PII guardrail, OBS SHA-256)',
          responses: { '200': { description: 'Live self-verification diagnostics report' } },
        },
      },
      '/api/huawei/recommendations': {
        post: {
          tags: ['Huawei MindSpore'],
          summary: 'Runs 18->24->6 Huawei MindSpore MLP inference for adaptive pathway & collaborator matching',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MindSporeRecommendationRequest' },
              },
            },
          },
          responses: { '200': { description: 'MindSpore recommendation payload' } },
        },
      },
      '/api/bootstrap': {
        get: {
          tags: ['Registry'],
          summary: 'Single-call hydration payload (countries, platforms, stories, opportunities, collaborations)',
          responses: { '200': { description: 'Bootstrap registry data' } },
        },
      },
      '/api/registry/countries': {
        get: {
          tags: ['Registry'],
          summary: 'List all supported countries with verification status',
          responses: { '200': { description: 'Country list' } },
        },
      },
      '/api/registry/platforms': {
        get: {
          tags: ['Registry'],
          summary: 'List all 7 supported social platforms',
          responses: { '200': { description: 'Platform list' } },
        },
      },
      '/api/registry/monetization': {
        get: {
          tags: ['Registry'],
          summary: 'Query country x platform direct and indirect monetization rules',
          parameters: [
            { name: 'country', in: 'query', required: true, schema: { type: 'string' } },
            { name: 'platform', in: 'query', required: false, schema: { type: 'string' } },
          ],
          responses: { '200': { description: 'Monetization eligibility records' } },
        },
      },
      '/api/stories': {
        get: {
          tags: ['Registry'],
          summary: 'List verified public and illustrative success stories',
          parameters: [
            { name: 'country', in: 'query', schema: { type: 'string' } },
            { name: 'platform', in: 'query', schema: { type: 'string' } },
            { name: 'field', in: 'query', schema: { type: 'string' } },
          ],
          responses: { '200': { description: 'Filtered success stories' } },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new WUKUZA learner account',
          responses: { '201': { description: 'Account created with bearer token' } },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Sign in with email & password (supports judge@wukuza.africa demo)',
          responses: { '200': { description: 'Authenticated session token' } },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          security: [{ BearerAuth: [] }],
          summary: 'Validate active bearer session and return user profile',
          responses: { '200': { description: 'Current user' }, '401': { description: 'Unauthorized' } },
        },
      },
      '/api/auth/logout': {
        post: {
          tags: ['Auth'],
          security: [{ BearerAuth: [] }],
          summary: 'Revoke current session token in user_sessions',
          responses: { '200': { description: 'Signed out' } },
        },
      },
      '/api/state': {
        get: {
          tags: ['State Sync'],
          security: [{ BearerAuth: [] }],
          summary: 'Fetch persisted onboarding, roadmap XP, assignments, and Growth Index weights',
          responses: { '200': { description: 'Learner state' } },
        },
        put: {
          tags: ['State Sync'],
          security: [{ BearerAuth: [] }],
          summary: 'Save learner state and validate Growth Index weights sum to 100',
          responses: { '200': { description: 'Persisted' }, '400': { description: 'Constraint violation' } },
        },
      },
      '/api/outcomes': {
        get: {
          tags: ['Outcomes'],
          summary: 'List logged manual business outcomes',
          responses: { '200': { description: 'Outcome logs' } },
        },
        post: {
          tags: ['Outcomes'],
          security: [{ BearerAuth: [] }],
          summary: 'Log a real-world click, inquiry, lead, or sale outcome',
          responses: { '201': { description: 'Outcome recorded' } },
        },
      },
      '/api/opportunities': {
        get: {
          tags: ['Collaboration'],
          summary: 'List structured collaboration briefs with transparent compensation',
          responses: { '200': { description: 'Opportunity list' } },
        },
        post: {
          tags: ['Collaboration'],
          security: [{ BearerAuth: [] }],
          summary: 'Publish a collaboration brief (requires explicit compensation terms)',
          responses: { '201': { description: 'Published' }, '400': { description: 'Invalid compensation terms' } },
        },
      },
      '/api/opportunities/{id}/apply': {
        post: {
          tags: ['Collaboration'],
          security: [{ BearerAuth: [] }],
          summary: 'Submit an application to an open collaboration brief',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '201': { description: 'Application submitted' } },
        },
      },
      '/api/collaborations': {
        get: {
          tags: ['Collaboration'],
          summary: 'List active 8-stage collaboration workspaces',
          responses: { '200': { description: 'Collaborations list' } },
        },
      },
      '/api/collaborations/{id}/deliverables/{deliverableId}/toggle': {
        post: {
          tags: ['Collaboration'],
          security: [{ BearerAuth: [] }],
          summary: 'Toggle deliverable completion in workspace',
          responses: { '200': { description: 'Updated collaboration' } },
        },
      },
      '/api/collaborations/{id}/workflow': {
        post: {
          tags: ['Collaboration'],
          security: [{ BearerAuth: [] }],
          summary: 'Advance collaboration 8-stage workflow step',
          responses: { '200': { description: 'Updated collaboration' } },
        },
      },
      '/api/collaborations/{id}/results': {
        post: {
          tags: ['Collaboration'],
          security: [{ BearerAuth: [] }],
          summary: 'Record campaign performance result',
          responses: { '201': { description: 'Result recorded' } },
        },
      },
      '/api/obs/artifacts': {
        get: {
          tags: ['Huawei OBS'],
          security: [{ BearerAuth: [] }],
          summary: 'List SHA-256 verified progress & portfolio snapshots',
          responses: { '200': { description: 'OBS artifact metadata list' } },
        },
        post: {
          tags: ['Huawei OBS'],
          security: [{ BearerAuth: [] }],
          summary: 'Generate and store a SHA-256 verified snapshot in Huawei OBS (or local mirror)',
          responses: { '201': { description: 'Artifact created and checksummed' } },
        },
      },
      '/api/obs/artifacts/{id}/verify': {
        get: {
          tags: ['Huawei OBS'],
          security: [{ BearerAuth: [] }],
          summary: 'Re-read stored bytes and verify exact SHA-256 checksum match',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Integrity verification result' } },
        },
      },
      '/api/ai/status': {
        get: {
          tags: ['Viany AI Coach'],
          summary: 'Check Huawei Cloud ModelArts Studio (MaaS) and Google Gemini configuration status',
          responses: { '200': { description: 'AI provider configuration status' } },
        },
      },
      '/api/ai/chat': {
        post: {
          tags: ['Viany AI Coach'],
          summary: 'Send non-PII learner context to Viany AI Coach (ModelArts MaaS or Gemini)',
          responses: {
            '200': { description: 'AI reply' },
            '503': { description: 'AI_NOT_CONFIGURED when no live LLM key is configured' },
          },
        },
      },
    },
  };
}
