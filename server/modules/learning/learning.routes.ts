import { Router, type Request } from 'express';
import type { AppConfig } from '../../config/env';
import { asyncHandler } from '../../http/middleware/notFound';
import { validate } from '../../http/middleware/validate';
import type { Logger } from '../../logging/logger';
import type { AuthRepository } from '../auth/auth.repository';
import { authenticate, requireCsrf } from '../auth/auth.middleware';
import {
  assignmentResponseSchema,
  checklistStateSchema,
  idParamSchema,
  importSnapshotSchema,
  lessonStateSchema,
  outcomeLogSchema,
  platformSelectionSchema,
} from './learning.schemas';
import type { LearningService } from './learning.service';

export interface LearningRouterDependencies {
  authRepository: AuthRepository;
  learningService: LearningService;
  config: AppConfig;
  logger: Logger;
}

export function createLearningRouter(deps: LearningRouterDependencies): Router {
  const router = Router();
  const { learningService } = deps;
  const authenticateMw = authenticate({ repository: deps.authRepository, logger: deps.logger });
  const csrf = requireCsrf();

  router.use(authenticateMw);

  const userId = (req: Request): string => req.auth?.userId ?? '';

  router.get(
    '/progress',
    asyncHandler(async (req, res) => {
      res.json({ progress: await learningService.getProgress(userId(req)) });
    })
  );

  router.delete(
    '/progress',
    csrf,
    asyncHandler(async (req, res) => {
      res.json({ progress: await learningService.clearProgress(userId(req)) });
    })
  );

  router.put(
    '/lessons/:id',
    csrf,
    validate({ params: idParamSchema, body: lessonStateSchema }),
    asyncHandler(async (req, res) => {
      const progress = await learningService.setLesson(
        userId(req),
        req.params.id ?? '',
        req.body.completed
      );
      res.json({ progress });
    })
  );

  router.put(
    '/checklists/:id',
    csrf,
    validate({ params: idParamSchema, body: checklistStateSchema }),
    asyncHandler(async (req, res) => {
      const progress = await learningService.setChecklist(
        userId(req),
        req.params.id ?? '',
        req.body.completed
      );
      res.json({ progress });
    })
  );

  router.post(
    '/activities/:id',
    csrf,
    validate({ params: idParamSchema }),
    asyncHandler(async (req, res) => {
      const progress = await learningService.completeActivity(userId(req), req.params.id ?? '');
      res.json({ progress });
    })
  );

  router.put(
    '/assignments/:id',
    csrf,
    validate({ params: idParamSchema, body: assignmentResponseSchema }),
    asyncHandler(async (req, res) => {
      const progress = await learningService.saveAssignment(
        userId(req),
        req.params.id ?? '',
        req.body.response
      );
      res.json({ progress });
    })
  );

  router.get(
    '/outcomes',
    asyncHandler(async (req, res) => {
      const progress = await learningService.getProgress(userId(req));
      res.json({ outcomes: progress.outcomeLogs });
    })
  );

  router.post(
    '/outcomes',
    csrf,
    validate({ body: outcomeLogSchema }),
    asyncHandler(async (req, res) => {
      const outcome = await learningService.addOutcome(userId(req), req.body);
      res.status(201).json({ outcome });
    })
  );

  router.put(
    '/platform',
    csrf,
    validate({ body: platformSelectionSchema }),
    asyncHandler(async (req, res) => {
      const progress = await learningService.setActivePlatform(
        userId(req),
        req.body.platform
      );
      res.json({ progress });
    })
  );

  router.post(
    '/import',
    csrf,
    validate({ body: importSnapshotSchema }),
    asyncHandler(async (req, res) => {
      const progress = await learningService.importSnapshot(userId(req), req.body);
      res.json({ progress });
    })
  );

  return router;
}
