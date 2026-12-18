import { Router } from 'express';
import { z } from 'zod';
import { generateKuzavaneAiReply, getAiConfigurationStatus } from '../../aiService';
import { asyncHandler } from '../middleware/notFound';
import { validate } from '../middleware/validate';

/**
 * Legacy `/api/ai` router.
 *
 * The current frontend (`src/lib/aiClient.ts`) depends on these exact paths and
 * response shapes, including `{ error: string, message: string }` for failures.
 * Do not change this contract without updating the frontend.
 */
export function createLegacyAiRouter(): Router {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json(getAiConfigurationStatus());
  });

  router.post(
    '/chat',
    asyncHandler(async (req, res) => {
      const result = await generateKuzavaneAiReply(req.body);
      if (!result.ok) {
        res.status(result.status).json({
          error: result.code,
          message: result.message,
        });
        return;
      }
      res.json(result);
    })
  );

  return router;
}

const learnerContextSchema = z
  .object({
    countryName: z.string().max(60).optional(),
    platform: z.string().max(40).optional(),
    directMonetizationStatus: z.string().max(60).optional(),
    fieldLabel: z.string().max(80).optional(),
    subfield: z.string().max(80).optional(),
    skills: z.string().max(200).optional(),
    interests: z.string().max(200).optional(),
    objective: z.string().max(120).optional(),
    participationPathway: z.string().max(40).optional(),
    contentPreference: z.string().max(40).optional(),
    hasComputer: z.boolean().optional(),
    hasSmartphone: z.boolean().optional(),
    lessonTitle: z.string().max(140).optional(),
    lessonSummary: z.string().max(300).optional(),
    stageTitle: z.string().max(120).optional(),
  })
  .strict();

export const aiChatSchema = z
  .object({
    mode: z.enum(['coach', 'niche_guidance', 'lesson_help']),
    message: z.string().trim().min(2).max(1200),
    history: z
      .array(
        z
          .object({
            role: z.enum(['user', 'assistant']),
            content: z.string().max(600),
          })
          .strict()
      )
      .max(6)
      .optional(),
    context: learnerContextSchema.optional(),
  })
  .strict();

/**
 * Versioned `/api/v1/ai` router. Same AI service as the legacy routes, with
 * schema-based request validation and the standard v1 error envelope.
 */
export function createV1AiRouter(): Router {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json(getAiConfigurationStatus());
  });

  router.post(
    '/chat',
    validate({ body: aiChatSchema }),
    asyncHandler(async (req, res) => {
      const result = await generateKuzavaneAiReply(req.body);
      if (!result.ok) {
        res.status(result.status).json({
          error: {
            code: result.code,
            message: result.message,
            requestId: req.requestId,
          },
        });
        return;
      }
      res.json(result);
    })
  );

  return router;
}
