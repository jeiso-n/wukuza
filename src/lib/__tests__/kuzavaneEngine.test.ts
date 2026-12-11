import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGrowthIndex,
  computeCollaborationProgress,
  computeLearningPathProgress,
  DEFAULT_GROWTH_WEIGHTS,
  filterCollaborators,
  filterOpportunities,
  generateNicheSuggestions,
  getMatchedSuccessStories,
  getRecommendedSuccessStories,
  normalizeWeights,
  recommendBeginnerTools,
} from '../kuzavaneEngine';
import { hydrateStateFromStorage } from '../../context/KuzavaneContext';
import { createInitialKuzavaneState } from '../../data/seedData';
import { getCountryPlatformMonetization } from '../../data/monetizationData';
import { YOUTUBE_8_LEVEL_CURRICULUM } from '../../data/curriculumData';
import { KUZAVANE_FIELDS } from '../../data/fieldsData';
import { getInteractiveActivityForLevel } from '../../data/interactiveActivitiesData';
import { SUCCESS_STORIES } from '../../data/successStoriesData';

describe('Kuzavane Education-First, Rebrand & Growth Engine', () => {
  it('returns verified country monetization reality for Uganda and honest fallback for unverified countries', () => {
    const ugYouTube = getCountryPlatformMonetization('UG', 'YouTube');
    assert.equal(ugYouTube.directAvailability, 'Officially available');
    assert.equal(ugYouTube.verificationStatus, 'Verified');
    assert.ok(ugYouTube.officialSources.length > 0);

    const ugTikTok = getCountryPlatformMonetization('UG', 'TikTok');
    assert.equal(ugTikTok.directAvailability, 'Not directly available');
    assert.equal(ugTikTok.verificationStatus, 'Verified');
    assert.ok(ugTikTok.indirectMethods.length >= 3);

    const tzTikTok = getCountryPlatformMonetization('TZ', 'TikTok');
    assert.equal(tzTikTok.directAvailability, 'Needs verification');
    assert.equal(tzTikTok.verificationStatus, 'Needs verification');
  });

  it('recommends equipment-appropriate beginner tools without requiring expensive gear or a computer', () => {
    const phoneOnlyTools = recommendBeginnerTools(
      {
        smartphone: true,
        camera: false,
        microphone: false,
        lighting: false,
        canEditVideos: false,
        canDesignGraphics: false,
        computer: false,
        uploadInternet: true,
      },
      'faceless'
    );
    assert.ok(phoneOnlyTools.length >= 2);
    assert.equal(
      phoneOnlyTools.some((t) => t.requiresComputer),
      false
    );

    const desktopFacelessTools = recommendBeginnerTools(
      {
        smartphone: true,
        camera: false,
        microphone: false,
        lighting: false,
        canEditVideos: false,
        canDesignGraphics: false,
        computer: true,
        uploadInternet: true,
      },
      'faceless'
    );
    assert.equal(desktopFacelessTools.some((t) => t.name === 'OBS Studio'), true);
    assert.equal(desktopFacelessTools.some((t) => t.name === 'Audacity'), true);
  });

  it('generates tailored niche suggestions from real user skills and format preferences', () => {
    const suggestions = generateNicheSuggestions({
      skills: 'software development and web apps',
      passions: 'teaching beginners',
      askedForHelpWith: 'building small business websites',
      canTeach: 'JavaScript basics',
      objective: 'Find clients for my skills or services',
      preference: 'faceless',
    });

    assert.ok(suggestions.length >= 3);
    assert.equal(suggestions[0].id, 'niche-tech-tutorials');
    assert.ok(suggestions[0].formatFit.toLowerCase().includes('faceless'));
  });

  it('tracks 8-level YouTube learning progress from lessons and practical assignments independently of followers', () => {
    assert.equal(YOUTUBE_8_LEVEL_CURRICULUM.length, 8);

    const initial = computeLearningPathProgress('YouTube', [], {});
    assert.equal(initial.completedLessons, 0);
    assert.equal(initial.completedAssignments, 0);
    assert.equal(initial.currentLevel.levelNumber, 1);

    const level1Lessons = YOUTUBE_8_LEVEL_CURRICULUM[0].lessons.map((l) => l.id);
    const level1AssignmentId = YOUTUBE_8_LEVEL_CURRICULUM[0].practicalAssignment.id;

    const afterLevel1 = computeLearningPathProgress('YouTube', level1Lessons, {
      [level1AssignmentId]: 'Teaching practical small-shop accounting tips in Uganda.',
    });

    assert.equal(afterLevel1.completedLessons, level1Lessons.length);
    assert.equal(afterLevel1.completedAssignments, 1);
    assert.equal(afterLevel1.currentLevel.levelNumber, 2);
    assert.ok(afterLevel1.completionPct > initial.completionPct);
  });

  it('matches Uganda + YouTube to Kasuku, Rico Animations, and Omulimi Nomulunzi with verified metadata', () => {
    const matched = getMatchedSuccessStories('UG', 'Uganda', 'YouTube', 3);
    assert.equal(matched.matchScope, 'exact_verified_local');
    assert.equal(matched.stories.length, 3);

    const kasuku = matched.stories.find((s) => s.id === 'story-kasuku');
    const rico = matched.stories.find((s) => s.id === 'story-rico-animations');
    const omulimi = matched.stories.find((s) => s.id === 'story-omulimi');

    assert.ok(kasuku);
    assert.equal(kasuku.imageUrl, '/assets/aistudio/kasuku_b1211a12.jpg');
    assert.ok(rico);
    assert.equal(rico.imageUrl, '/assets/aistudio/rico_animations_f3538ca9.jpg');
    assert.ok(omulimi);
    assert.equal(omulimi.imageUrl, '/assets/aistudio/omulimi_74ae9243.jpg');

    const fireship = SUCCESS_STORIES.find((s) => s.id === 'story-fireship');
    assert.ok(fireship);
    assert.equal(fireship.imageUrl, '/assets/aistudio/fireship_8f1a90b8.jpg');
  });

  it('matches Kenya + YouTube to verified Kenyan channels and handles other countries/platforms honestly', () => {
    const kenyaYt = getMatchedSuccessStories('KE', 'Kenya', 'YouTube', 3);
    assert.equal(kenyaYt.matchScope, 'exact_verified_local');
    assert.equal(kenyaYt.stories[0].countryCode, 'KE');

    const ugTikTok = getMatchedSuccessStories('UG', 'Uganda', 'TikTok', 2);
    assert.equal(ugTikTok.matchScope, 'illustrative_local');
    assert.equal(ugTikTok.stories[0].verificationStatus, 'Illustrative Sample');

    const tzYouTube = getMatchedSuccessStories('TZ', 'Tanzania', 'YouTube', 2);
    assert.equal(tzYouTube.matchScope, 'regional_global_fallback');
  });

  it('enforces complete educational and verification metadata on every success story record', () => {
    for (const story of SUCCESS_STORIES) {
      assert.ok(story.publicUrl.startsWith('https://'));
      assert.ok(story.skillsDemonstrated.length >= 2);
      assert.ok(story.beginnerLesson.length > 20);
      assert.ok(story.alternativeApproach.length > 20);
      assert.ok(story.sourceLabel.length > 5);
      assert.ok(!story.sourceLabel.includes('CARBON'));
    }

    const recommended = getRecommendedSuccessStories('UG', 'YouTube');
    assert.equal(recommended[0].countryCode, 'UG');
    assert.equal(recommended[0].platform, 'YouTube');
  });

  it('computes transparent Growth Index with default 35/25/20/20 weights and handles insufficient data', () => {
    const state = createInitialKuzavaneState({ onboardingCompleted: true });
    const result = calculateGrowthIndex(
      state.channels,
      state.collaborations,
      DEFAULT_GROWTH_WEIGHTS,
      false
    );

    assert.equal(result.hasEnoughData, true);
    assert.ok(result.totalScore !== null && result.totalScore > 0 && result.totalScore <= 100);
    assert.equal(result.components.length, 4);

    const simulated = calculateGrowthIndex(
      state.channels,
      state.collaborations,
      DEFAULT_GROWTH_WEIGHTS,
      true
    );
    assert.equal(simulated.hasEnoughData, false);
    assert.equal(simulated.totalScore, null);
  });

  it('normalizes adjusted Growth Index weights so total always equals 100%', () => {
    const updated = normalizeWeights(DEFAULT_GROWTH_WEIGHTS, 'businessOutcomes', 50);
    const sum =
      updated.businessOutcomes +
      updated.meaningfulEngagement +
      updated.collaborationReliability +
      updated.consistentAudienceGrowth;
    assert.equal(updated.businessOutcomes, 50);
    assert.equal(sum, 100);
  });

  it('filters collaborators, opportunities, and computes deliverable progress', () => {
    const state = createInitialKuzavaneState({ onboardingCompleted: true });
    const beginnerCreators = filterCollaborators(state.profiles, {
      query: 'kampala',
      roleType: 'content_creator',
      experienceLevel: 'Beginner',
      platform: 'TikTok',
      interest: 'Learning partnership',
    });
    assert.equal(beginnerCreators.length, 1);
    assert.equal(beginnerCreators[0].name, 'Amina Namono');

    const skillExchanges = filterOpportunities(state.opportunities, {
      query: '',
      compensation: 'Skill exchange',
      platform: 'all',
      experienceLevel: 'all',
    });
    assert.equal(skillExchanges.length, 1);

    const progress = computeCollaborationProgress(state.collaborations[0]);
    assert.equal(progress.completedDeliverables, 3);
    assert.equal(progress.totalDeliverables, 5);
    assert.equal(progress.deliverablePct, 60);
  });

  it('supports Entertainment across unified fields, niche generation, stories, and collaborators', () => {
    const entertainmentField = KUZAVANE_FIELDS.find((f) => f.id === 'entertainment');
    assert.ok(entertainmentField);
    assert.ok(entertainmentField.subfields.some((s) => s.toLowerCase().includes('music')));

    const niches = generateNicheSuggestions({
      selectedField: 'entertainment',
      selectedSubfield: 'Music & musicians',
      skills: 'singing and live acoustic sets',
      passions: 'afro-soul music',
      askedForHelpWith: 'performing at weddings and events',
      canTeach: 'vocal warmups',
      objective: 'Find clients for my skills or services',
      preference: 'face',
    });
    assert.equal(niches[0].id, 'niche-entertainment-showcase');

    const state = createInitialKuzavaneState({ onboardingCompleted: true });
    const entCollabs = filterCollaborators(state.profiles, {
      query: '',
      roleType: 'all',
      experienceLevel: 'all',
      platform: 'all',
      interest: 'all',
      field: 'entertainment',
    });
    assert.ok(entCollabs.some((p) => p.id === 'prof-juma'));
  });

  it('personalizes interactive roadmap activities by field and platform across all 8 stages', () => {
    const baseState = createInitialKuzavaneState({ onboardingCompleted: true });
    const techProfile = { ...baseState.onboarding, selectedField: 'technology' as const };
    const entProfile = {
      ...baseState.onboarding,
      selectedField: 'entertainment' as const,
      selectedSubfield: 'Music & musicians',
    };

    const techStage2 = getInteractiveActivityForLevel('yt-lvl-2', 2, techProfile, 'YouTube');
    const entStage2 = getInteractiveActivityForLevel('yt-lvl-2', 2, entProfile, 'YouTube');

    assert.notEqual(techStage2.scenario, entStage2.scenario);
    assert.ok(entStage2.scenario.toLowerCase().includes('musician'));
  });

  it('safely migrates legacy carbon_prototype_state_v2 payloads without losing learner progress', () => {
    const legacyPayload = JSON.stringify({
      onboarding: {
        completed: true,
        displayName: 'Sarah Namukasa',
        countryCode: 'UG',
        primaryPlatform: 'TikTok',
      },
      activePlatform: 'TikTok',
      completedLessonIds: ['yt-l1-1', 'tiktok-l1-1'],
      assignmentResponses: { 'tiktok-assign-1': 'My 45-second bakery process demo outline.' },
    });

    const migrated = hydrateStateFromStorage(legacyPayload);
    assert.equal(migrated.onboarding.completed, true);
    assert.equal(migrated.onboarding.displayName, 'Sarah Namukasa');
    assert.equal(migrated.onboarding.countryCode, 'UG');
    assert.equal(migrated.activePlatform, 'TikTok');
    assert.deepEqual(migrated.completedLessonIds, ['yt-l1-1', 'tiktok-l1-1']);
    assert.equal(migrated.theme, 'light');
    assert.ok(migrated.onboarding.selectedField);
    assert.equal(migrated.onboarding.participationPathway, 'create');
  });

  it('keeps fresh onboarding blank and separates demo state and participation pathways', () => {
    const fresh = createInitialKuzavaneState({ onboardingCompleted: false });
    assert.equal(fresh.onboarding.completed, false);
    assert.equal(fresh.onboarding.displayName, '');
    assert.equal(fresh.onboarding.countryCode, '');
    assert.equal(fresh.onboarding.participationPathway, 'create');

    const demo = createInitialKuzavaneState({ onboardingCompleted: true });
    assert.equal(demo.onboarding.completed, true);
    assert.equal(demo.onboarding.countryCode, 'UG');
    assert.ok(demo.onboarding.displayName.length > 0);

    const hydratedCommission = hydrateStateFromStorage(
      JSON.stringify({
        onboarding: {
          completed: true,
          displayName: '',
          countryCode: 'KE',
          primaryPlatform: 'YouTube',
          participationPathway: 'commission',
        },
      })
    );
    assert.equal(hydratedCommission.onboarding.displayName, '');
    assert.equal(hydratedCommission.onboarding.countryCode, 'KE');
    assert.equal(hydratedCommission.onboarding.participationPathway, 'commission');
  });
});
