import { Router } from 'express';
import type { AppConfig } from '../../config/env';
import type { Database } from '../../db/pool';
import { asyncHandler } from '../middleware/notFound';

const SERVICE_NAME = 'wukuza-api';
const SERVICE_VERSION = process.env.npm_package_version ?? '1.0.0';

export interface HealthRouterDependencies {
  config: AppConfig;
  db: Database | null;
  startedAt: number;
}

export function createHealthRouter(deps: HealthRouterDependencies): Router {
  const router = Router();

  router.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      service: SERVICE_NAME,
      version: SERVICE_VERSION,
      environment: deps.config.env,
      uptimeSeconds: Math.round((Date.now() - deps.startedAt) / 1000),
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
    });
  });

  router.get(
    '/ready',
    asyncHandler(async (req, res) => {
      const base = {
        service: SERVICE_NAME,
        timestamp: new Date().toISOString(),
        requestId: req.requestId,
      };

      if (!deps.db) {
        res.status(200).json({
          ...base,
          status: 'ready',
          degraded: true,
          checks: { database: 'not_configured' },
        });
        return;
      }

      const health = await deps.db.checkHealth();
      if (health.status === 'up') {
        res.status(200).json({
          ...base,
          status: 'ready',
          degraded: false,
          checks: { database: 'up', latencyMs: health.latencyMs },
        });
        return;
      }

      res.status(503).json({
        ...base,
        status: 'not_ready',
        degraded: true,
        checks: { database: 'down', latencyMs: health.latencyMs },
      });
    })
  );

  return router;
}
