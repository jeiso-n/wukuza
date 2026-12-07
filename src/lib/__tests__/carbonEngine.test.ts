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
} from '../carbonEngine';
import { createInitialCarbonState } from '../../data/seedData';
import { getCountryPlatformMonetization } from '../../data/monetizationData';
import { YOUTUBE_8_LEVEL_CURRICULUM } from '../../data/curriculumData';
import { CARBON_FIELDS } from '../../data/fieldsData';
import { getInteractiveActivityForLevel } from '../../data/interactiveActivitiesData';
import { SUCCESS_STORIES } from '../../data/successStoriesData';

describe('CARBON Education-First & Growth Engine', () => {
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
      false,
      'Phone-only learner must not be recommended computer-only tools'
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
    assert.equal(
      desktopFacelessTools.some((t) => t.name === 'OBS Studio'),
      true
    );
    assert.equal(
      desktopFacelessTools.some((t) => t.name === 'Audacity'),
      true
    );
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

  it('matches Uganda + YouTube to Kasuku (with supplied photo) and Rico Animations (animation route)', () => {
    const matched = getMatchedSuccessStories('UG', 'Uganda', 'YouTube', 3);
    assert.equal(matched.matchScope, 'exact_verified_local');
    assert.equal(matched.stories.length, 3);

    const kasuku = matched.stories.find((s) => s.id === 'story-kasuku');
    const rico = matched.stories.find((s) => s.id === 'story-rico-animations');

    assert.ok(kasuku, 'Kasuku must appear for Uganda + YouTube');
    assert.equal(kasuku.imageUrl, '/assets/aistudio/kasuku_b1211a12.jpg');
    assert.equal(kasuku.verificationStatus, 'Verified Public Example');

    assert.ok(rico, 'Rico Animations must appear for Uganda + YouTube');
    assert.equal(rico.imageUrl, '/assets/aistudio/rico_animations_f3538ca9.jpg');
    assert.equal(rico.verificationStatus, 'Verified Public Example');
    assert.ok(rico.category.toLowerCase().includes('animation'));

    const omulimi = matched.stories.find((s) => s.id === 'story-omulimi');
    assert.ok(omulimi, 'Omulimi Nomulunzi must appear for Uganda + YouTube');
    assert.equal(omulimi.imageUrl, '/assets/aistudio/omulimi_74ae9243.jpg');

    const fireship = SUCCESS_STORIES.find((s) => s.id === 'story-fireship');
    assert.ok(fireship, 'Fireship must be present in verified global benchmarks');
    assert.equal(fireship.imageUrl, '/assets/aistudio/fireship_8f1a90b8.jpg');
  });

  it('matches Kenya + YouTube to verified Kenyan channels and handles other countries/platforms honestly', () => {
    const kenyaYt = getMatchedSuccessStories('KE', 'Kenya', 'YouTube', 3);
    assert.equal(kenyaYt.matchScope, 'exact_verified_local');
    assert.equal(kenyaYt.stories[0].countryCode, 'KE');
    assert.equal(kenyaYt.stories[0].verificationStatus, 'Verified Public Example');

    const ugTikTok = getMatchedSuccessStories('UG', 'Uganda', 'TikTok', 2);
    assert.equal(ugTikTok.matchScope, 'illustrative_local');
    assert.equal(ugTikTok.stories[0].platform, 'TikTok');
    assert.equal(ugTikTok.stories[0].verificationStatus, 'Illustrative Sample');

    const tzYouTube = getMatchedSuccessStories('TZ', 'Tanzania', 'YouTube', 2);
    assert.equal(tzYouTube.matchScope, 'regional_global_fallback');
    assert.ok(tzYouTube.contextNote.toLowerCase().includes('not yet cataloged'));
  });

  it('enforces complete educational and verification metadata on every success story record', () => {
    for (const story of SUCCESS_STORIES) {
      assert.ok(story.publicUrl.startsWith('https://'), `${story.id} must have a valid https URL`);
      assert.ok(story.skillsDemonstrated.length >= 2, `${story.id} must list demonstrated skills`);
      assert.ok(story.beginnerLesson.length > 20, `${story.id} must include a beginner lesson`);
      assert.ok(story.alternativeApproach.length > 20, `${story.id} must include an alternative approach`);
      assert.ok(story.sourceLabel.length > 5, `${story.id} must include a source label`);
      assert.ok(story.lastVerifiedDate.length >= 8, `${story.id} must include a verification date`);
    }

    const recommended = getRecommendedSuccessStories('UG', 'YouTube');
    assert.equal(recommended[0].countryCode, 'UG');
    assert.equal(recommended[0].platform, 'YouTube');
  });

  it('computes transparent CARBON Growth Index with default 35/25/20/20 weights and handles insufficient data', () => {
    const state = createInitialCarbonState({ onboardingCompleted: true });
    const result = calculateGrowthIndex(
      state.channels,
      state.collaborations,
      DEFAULT_GROWTH_WEIGHTS,
      false
    );

    assert.equal(result.hasEnoughData, true);
    assert.ok(result.totalScore !== null && result.totalScore > 0 && result.totalScore <= 100);
    assert.equal(result.components.length, 4);
    assert.equal(result.components[0].weight, 35);
    assert.equal(result.components[1].weight, 25);
    assert.equal(result.components[2].weight, 20);
    assert.equal(result.components[3].weight, 20);

    const simulated = calculateGrowthIndex(
      state.channels,
      state.collaborations,
      DEFAULT_GROWTH_WEIGHTS,
      true
    );
    assert.equal(simulated.hasEnoughData, false);
    assert.equal(simulated.totalScore, null);
    assert.equal(simulated.statusLabel, 'Not enough data yet');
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

  it('filters optional experts, briefs, and calculates collaboration deliverable progress', () => {
    const state = createInitialCarbonState({ onboardingCompleted: true });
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
    const entertainmentField = CARBON_FIELDS.find((f) => f.id === 'entertainment');
    assert.ok(entertainmentField, 'Entertainment must exist in unified CARBON_FIELDS');
    assert.ok(
      entertainmentField.subfields.some((s) => s.toLowerCase().includes('music')),
      'Entertainment must cover music'
    );
    assert.ok(
      entertainmentField.subfields.some((s) => s.toLowerCase().includes('comedy')),
      'Entertainment must cover comedy'
    );
    assert.ok(
      entertainmentField.subfields.some((s) => s.toLowerCase().includes('gaming')),
      'Entertainment must cover gaming'
    );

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

    const state = createInitialCarbonState({ onboardingCompleted: true });
    const entertainmentCollabs = filterCollaborators(state.profiles, {
      query: '',
      roleType: 'all',
      experienceLevel: 'all',
      platform: 'all',
      interest: 'all',
      field: 'entertainment',
    });
    assert.ok(entertainmentCollabs.length >= 2, 'Entertainment collaborators must be discoverable');
    assert.ok(entertainmentCollabs.some((p) => p.id === 'prof-juma'));

    const entertainmentStories = SUCCESS_STORIES.filter((s) => s.field === 'entertainment');
    assert.ok(entertainmentStories.length >= 3, 'Entertainment success stories must be tagged');
  });

  it('personalizes interactive roadmap activities by field and platform across all 8 stages', () => {
    const baseState = createInitialCarbonState({ onboardingCompleted: true });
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
    assert.ok(techStage2.scenario.toLowerCase().includes('software developer'));

    for (let i = 1; i <= 8; i++) {
      const act = getInteractiveActivityForLevel(`yt-lvl-${i}`, i, entProfile, 'YouTube');
      assert.ok(act.title.length > 5);
      assert.ok(act.takeaway.length > 10);
      assert.ok(act.xpReward > 0);
    }
  });
});
