import { z } from 'zod';

export const SUPPORTED_PLATFORMS = [
  'YouTube',
  'TikTok',
  'Instagram',
  'Facebook',
  'LinkedIn',
  'X',
  'Pinterest',
] as const;

export const SUPPORTED_FIELDS = [
  'technology',
  'business',
  'education',
  'entertainment',
  'creative_media',
  'agriculture',
  'professional',
  'trades_crafts',
] as const;

export const SUPPORTED_OBJECTIVES = [
  'Earn directly from content',
  'Attract customers to an existing business',
  'Find clients for my skills or services',
  'Build a professional reputation',
  'Teach people what I know',
  'Showcase my products',
  'Build an audience around an interest or passion',
  'Explore opportunities before deciding',
] as const;

export const EXPERIENCE_LEVELS = ['Beginner', 'Developing', 'Intermediate', 'Advanced'] as const;

export const PARTICIPATION_PATHWAYS = ['create', 'commission', 'coordinate'] as const;
export const CONTENT_PREFERENCES = ['face', 'faceless', 'both', 'unsure'] as const;

const emailSchema = z.string().trim().toLowerCase().max(255).pipe(z.email());
const passwordSchema = z.string().min(1).max(128);

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    displayName: z.string().trim().min(1).max(120).optional(),
    countryCode: z.string().trim().toUpperCase().pipe(z.string().regex(/^[A-Z]{2}$/)).optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict();

export const passwordResetRequestSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

export const passwordResetConfirmSchema = z
  .object({
    token: z.string().min(20).max(200),
    newPassword: passwordSchema,
  })
  .strict();

export const passwordChangeSchema = z
  .object({
    currentPassword: passwordSchema,
    newPassword: passwordSchema,
  })
  .strict();

export const emailVerifySchema = z
  .object({
    token: z.string().min(20).max(200),
  })
  .strict();

export const accountPatchSchema = z
  .object({
    preferredLanguage: z.string().trim().min(2).max(8),
  })
  .strict();

export const profilePatchSchema = z
  .object({
    displayName: z.string().trim().min(1).max(120),
    headline: z.string().trim().min(1).max(200),
    bio: z.string().max(2000),
    location: z.string().trim().max(120),
    avatarUrl: z.string().trim().max(500).pipe(z.url()),
    lookingFor: z.string().max(2000),
    portfolioHighlight: z.string().max(2000),
    experienceLevel: z.enum(EXPERIENCE_LEVELS),
    countryCode: z.string().trim().toUpperCase().pipe(z.string().regex(/^[A-Z]{2}$/)),
    preferredLanguage: z.string().trim().min(2).max(8),
  })
  .partial()
  .strict();

const equipmentSchema = z
  .object({
    smartphone: z.boolean(),
    camera: z.boolean(),
    microphone: z.boolean(),
    lighting: z.boolean(),
    canEditVideos: z.boolean(),
    canDesignGraphics: z.boolean(),
    computer: z.boolean(),
    uploadInternet: z.boolean(),
  })
  .partial()
  .strict();

const onboardingFieldsSchema = z
  .object({
    countryCode: z.string().trim().toUpperCase().pipe(z.string().regex(/^[A-Z]{2}$/)),
    primaryPlatform: z.enum(SUPPORTED_PLATFORMS),
    completed: z.boolean(),
    hasUsedPlatform: z.boolean(),
    hasExistingAccount: z.boolean(),
    hasExistingAudience: z.boolean(),
    platformInterestNote: z.string().max(2000),
    selectedField: z.enum(SUPPORTED_FIELDS),
    selectedSubfield: z.string().max(120),
    skills: z.string().max(2000),
    passions: z.string().max(2000),
    askedForHelpWith: z.string().max(2000),
    canTeach: z.string().max(2000),
    mainObjective: z.enum(SUPPORTED_OBJECTIVES),
    linkedinGoals: z.array(z.string().max(200)).max(10),
    participationPathway: z.enum(PARTICIPATION_PATHWAYS),
    contentPreference: z.enum(CONTENT_PREFERENCES),
    equipment: equipmentSchema,
    addedPlatforms: z.array(z.enum(SUPPORTED_PLATFORMS)).max(7),
    selectedNiche: z
      .object({
        title: z.string().max(160),
        angle: z.string().max(500),
        audience: z.string().max(200),
      })
      .strict()
      .nullable(),
  })
  .strict();

export const createOnboardingSchema = onboardingFieldsSchema.partial().extend({
  countryCode: onboardingFieldsSchema.shape.countryCode,
});

export const updateOnboardingSchema = onboardingFieldsSchema.partial();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type OnboardingInput = z.infer<typeof createOnboardingSchema>;
export type OnboardingPatch = z.infer<typeof updateOnboardingSchema>;
export type ProfilePatch = z.infer<typeof profilePatchSchema>;
