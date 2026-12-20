import { validationError } from '../../errors/AppError';
import type {
  LearningRepository,
  LearningSnapshot,
  OutcomeLogInput,
  OutcomeLogRecord,
} from './learning.repository';

export interface LearningProgressView extends LearningSnapshot {
  totalXp: number;
}

export const XP_PER_ACTIVITY = 30;
export const XP_PER_LESSON = 15;
export const XP_PER_ASSIGNMENT = 25;
export const MIN_ASSIGNMENT_LENGTH_FOR_XP = 10;

export function computeTotalXp(snapshot: LearningSnapshot): number {
  const activityXp = snapshot.completedActivityIds.length * XP_PER_ACTIVITY;
  const lessonXp = snapshot.completedLessonIds.length * XP_PER_LESSON;
  const assignmentXp =
    Object.values(snapshot.assignmentResponses).filter(
      (response) => response.trim().length >= MIN_ASSIGNMENT_LENGTH_FOR_XP
    ).length * XP_PER_ASSIGNMENT;
  return activityXp + lessonXp + assignmentXp;
}

export interface LearningServiceDependencies {
  learningRepository: LearningRepository;
}

export class LearningService {
  constructor(private readonly deps: LearningServiceDependencies) {}

  private get repository(): LearningRepository {
    return this.deps.learningRepository;
  }

  private async view(userId: string): Promise<LearningProgressView> {
    const snapshot = await this.repository.getSnapshot(userId);
    return { ...snapshot, totalXp: computeTotalXp(snapshot) };
  }

  async getProgress(userId: string): Promise<LearningProgressView> {
    return this.view(userId);
  }

  async setLesson(userId: string, lessonId: string, completed: boolean): Promise<LearningProgressView> {
    await this.repository.setLessonCompleted(userId, lessonId, completed);
    return this.view(userId);
  }

  async setChecklist(
    userId: string,
    checklistId: string,
    completed: boolean
  ): Promise<LearningProgressView> {
    await this.repository.setChecklistCompleted(userId, checklistId, completed);
    return this.view(userId);
  }

  async completeActivity(userId: string, activityId: string): Promise<LearningProgressView> {
    await this.repository.completeActivity(userId, activityId);
    return this.view(userId);
  }

  async saveAssignment(
    userId: string,
    assignmentId: string,
    response: string
  ): Promise<LearningProgressView> {
    await this.repository.saveAssignment(userId, assignmentId, response);
    return this.view(userId);
  }

  async addOutcome(userId: string, input: OutcomeLogInput): Promise<OutcomeLogRecord> {
    if (!(await this.repository.platformExists(input.platform))) {
      throw validationError('Unsupported platform.', [
        { path: 'platform', message: 'Platform is not supported.' },
      ]);
    }
    return this.repository.addOutcomeLog(userId, input);
  }

  async setActivePlatform(userId: string, platform: string): Promise<LearningProgressView> {
    if (!(await this.repository.platformExists(platform))) {
      throw validationError('Unsupported platform.', [
        { path: 'platform', message: 'Platform is not supported.' },
      ]);
    }
    await this.repository.setActivePlatform(userId, platform);
    return this.view(userId);
  }

  async importSnapshot(
    userId: string,
    snapshot: {
      completedLessonIds: string[];
      completedChecklistIds: string[];
      completedActivityIds: string[];
      assignmentResponses: Record<string, string>;
      addedPlatforms: string[];
      activePlatform?: string;
    }
  ): Promise<LearningProgressView> {
    for (const platform of [
      ...snapshot.addedPlatforms,
      ...(snapshot.activePlatform ? [snapshot.activePlatform] : []),
    ]) {
      if (!(await this.repository.platformExists(platform))) {
        throw validationError('Unsupported platform.', [
          { path: 'addedPlatforms', message: `Platform ${platform} is not supported.` },
        ]);
      }
    }
    await this.repository.importSnapshot(userId, {
      ...snapshot,
      activePlatform: snapshot.activePlatform ?? null,
    });
    return this.view(userId);
  }

  async clearProgress(userId: string): Promise<LearningProgressView> {
    await this.repository.clearLearningProgress(userId);
    return this.view(userId);
  }
}
