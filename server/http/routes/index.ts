import { Router } from 'express';
import type { AppConfig } from '../../config/env';
import type { Database } from '../../db/pool';
import { createV1AiRouter } from './ai.routes';
import { createHealthRouter } from './health.routes';

export interface V1RouterDependencies {
  config: AppConfig;
  db: Database | null;
  startedAt: number;
}

export function createV1Router(deps: V1RouterDependencies): Router {
  const router = Router();
  router.use(createHealthRouter(deps));
  router.use('/ai', createV1AiRouter());
  return router;
}
