import { validationError } from '../../errors/AppError';
import type { OnboardingRecord } from '../auth/auth.types';
import type { OnboardingPatch } from '../auth/auth.schemas';
import type { OnboardingRepository } from './onboarding.repository';

export interface OnboardingServiceDependencies {
  onboardingRepository: OnboardingRepository;
}

export class OnboardingService {
  constructor(private readonly deps: OnboardingServiceDependencies) {}

  private async assertReferenceData(record: OnboardingRecord): Promise<void> {
    const repo = this.deps.onboardingRepository;
    if (!(await repo.countryExists(record.countryCode))) {
      throw validationError('Unsupported country code.', [
        { path: 'countryCode', message: 'Country is not supported yet.' },
      ]);
    }
    if (record.primaryPlatform && !(await repo.platformExists(record.primaryPlatform))) {
      throw validationError('Unsupported platform.', [
        { path: 'primaryPlatform', message: 'Platform is not supported.' },
      ]);
    }
    for (const platform of record.addedPlatforms) {
      if (!(await repo.platformExists(platform))) {
        throw validationError('Unsupported platform.', [
          { path: 'addedPlatforms', message: `Platform ${platform} is not supported.` },
        ]);
      }
    }
  }

  private buildRecord(
    userId: string,
    existing: OnboardingRecord | null,
    patch: OnboardingPatch
  ): OnboardingRecord {
    const countryCode = patch.countryCode ?? existing?.countryCode;
    if (!countryCode) {
      throw validationError('countryCode is required to start onboarding.', [
        { path: 'countryCode', message: 'Required' },
      ]);
    }

    return {
      userId,
      countryCode,
      primaryPlatform: patch.primaryPlatform ?? existing?.primaryPlatform ?? null,
      completed: patch.completed ?? existing?.completed ?? false,
      hasUsedPlatform: patch.hasUsedPlatform ?? existing?.hasUsedPlatform ?? false,
      hasExistingAccount: patch.hasExistingAccount ?? existing?.hasExistingAccount ?? false,
      hasExistingAudience: patch.hasExistingAudience ?? existing?.hasExistingAudience ?? false,
      platformInterestNote:
        patch.platformInterestNote ?? existing?.platformInterestNote ?? null,
      skills: patch.skills ?? existing?.skills ?? null,
      passions: patch.passions ?? existing?.passions ?? null,
      askedForHelpWith: patch.askedForHelpWith ?? existing?.askedForHelpWith ?? null,
      canTeach: patch.canTeach ?? existing?.canTeach ?? null,
      mainObjective: patch.mainObjective ?? existing?.mainObjective ?? null,
      linkedinGoals: patch.linkedinGoals ?? existing?.linkedinGoals ?? [],
      contentPreference: patch.contentPreference ?? existing?.contentPreference ?? 'unsure',
      equipment: patch.equipment
        ? { ...(existing?.equipment ?? {}), ...patch.equipment }
        : (existing?.equipment ?? {}),
      selectedNiche:
        patch.selectedNiche !== undefined
          ? patch.selectedNiche
          : (existing?.selectedNiche ?? null),
      selectedField: patch.selectedField ?? existing?.selectedField ?? null,
      selectedSubfield: patch.selectedSubfield ?? existing?.selectedSubfield ?? null,
      participationPathway:
        patch.participationPathway ?? existing?.participationPathway ?? null,
      addedPlatforms: patch.addedPlatforms ?? existing?.addedPlatforms ?? [],
      updatedAt: new Date(),
    };
  }

  async save(
    userId: string,
    patch: OnboardingPatch,
    mode: 'create' | 'update'
  ): Promise<OnboardingRecord> {
    const existing = await this.deps.onboardingRepository.getByUserId(userId);
    if (mode === 'update' && !existing && !patch.countryCode) {
      throw validationError('No onboarding record exists yet; provide countryCode to start.', [
        { path: 'countryCode', message: 'Required' },
      ]);
    }
    const record = this.buildRecord(userId, existing, patch);
    await this.assertReferenceData(record);
    return this.deps.onboardingRepository.upsert(record);
  }

  async get(userId: string): Promise<OnboardingRecord | null> {
    return this.deps.onboardingRepository.getByUserId(userId);
  }
}
