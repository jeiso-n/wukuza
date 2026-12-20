import { z } from 'zod';
import { SUPPORTED_PLATFORMS } from '../auth/auth.schemas';

const recordIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[A-Za-z0-9_-]+$/, 'Only letters, numbers, dashes and underscores are allowed.');

export const idParamSchema = z.object({ id: recordIdSchema }).strict();

export const lessonStateSchema = z.object({ completed: z.boolean() }).strict();

export const checklistStateSchema = z.object({ completed: z.boolean() }).strict();

export const assignmentResponseSchema = z.object({ response: z.string().max(5000) }).strict();

const counterSchema = z.number().int().min(0).max(1_000_000_000);

export const outcomeLogSchema = z
  .object({
    platform: z.enum(SUPPORTED_PLATFORMS),
    note: z.string().trim().min(1).max(1000),
    linkClicks: counterSchema.default(0),
    inquiries: counterSchema.default(0),
    leads: counterSchema.default(0),
    sales: counterSchema.default(0),
  })
  .strict();

export const platformSelectionSchema = z.object({ platform: z.enum(SUPPORTED_PLATFORMS) }).strict();

export const importSnapshotSchema = z
  .object({
    completedLessonIds: z.array(recordIdSchema).max(500).default([]),
    completedChecklistIds: z.array(recordIdSchema).max(1000).default([]),
    completedActivityIds: z.array(recordIdSchema).max(500).default([]),
    assignmentResponses: z.record(recordIdSchema, z.string().max(5000)).default({}),
    addedPlatforms: z.array(z.enum(SUPPORTED_PLATFORMS)).max(7).default([]),
    activePlatform: z.enum(SUPPORTED_PLATFORMS).optional(),
  })
  .strict();

export type OutcomeLogPayload = z.infer<typeof outcomeLogSchema>;
export type ImportSnapshotPayload = z.infer<typeof importSnapshotSchema>;
