import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGrowthIndex,
  computeCollaborationProgress,
  computeProgression,
  DEFAULT_GROWTH_WEIGHTS,
  filterCollaborators,
  filterOpportunities,
  normalizeWeights,
} from '../carbonEngine';
import { createInitialCarbonState, SEED_LESSONS } from '../../data/seedData';

describe('CARBON Domain Engine', () => {
  it('computes transparent CARBON Growth Index with default 35/25/20/20 weights', () => {
    const state = createInitialCarbonState();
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
  });

  it('returns "Not enough data yet" when insufficient-data mode is active or no channels are connected', () => {
    const state = createInitialCarbonState();

    const simulated = calculateGrowthIndex(
      state.channels,
      state.collaborations,
      DEFAULT_GROWTH_WEIGHTS,
      true
    );
    assert.equal(simulated.hasEnoughData, false);
    assert.equal(simulated.totalScore, null);
    assert.equal(simulated.statusLabel, 'Not enough data yet');

    const disconnectedChannels = state.channels.map((ch) => ({
      ...ch,
      connectionState: 'Not connected' as const,
    }));
    const noChannels = calculateGrowthIndex(
      disconnectedChannels,
      state.collaborations,
      DEFAULT_GROWTH_WEIGHTS,
      false
    );
    assert.equal(noChannels.hasEnoughData, false);
    assert.equal(noChannels.totalScore, null);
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

  it('computes progression level without using raw follower counts', () => {
    const baseState = createInitialCarbonState();
    const baseProgress = computeProgression(baseState, SEED_LESSONS.length);

    // Artificially inflate raw followers 100x without changing lessons, deliverables, or business conversions
    const inflatedFollowersState = {
      ...baseState,
      channels: baseState.channels.map((ch) => ({
        ...ch,
        attention: {
          ...ch.attention,
          followers: ch.attention.followers * 100,
        },
      })),
    };
    const inflatedProgress = computeProgression(inflatedFollowersState, SEED_LESSONS.length);

    assert.equal(
      inflatedProgress.points,
      baseProgress.points,
      'Raw follower inflation alone must never increase progression points'
    );
    assert.equal(inflatedProgress.currentTier.name, baseProgress.currentTier.name);

    // Completing additional practical lessons SHOULD increase progression points
    const moreLessonsState = {
      ...baseState,
      completedLessonIds: SEED_LESSONS.map((l) => l.id),
    };
    const moreLessonsProgress = computeProgression(moreLessonsState, SEED_LESSONS.length);
    assert.ok(moreLessonsProgress.points > baseProgress.points);
  });

  it('filters collaborators accurately by role, experience level, platform, and search query', () => {
    const state = createInitialCarbonState();
    const beginnerCreators = filterCollaborators(state.profiles, {
      query: 'kampala',
      roleType: 'content_creator',
      experienceLevel: 'Beginner',
      platform: 'TikTok',
      interest: 'Learning partnership',
    });

    assert.equal(beginnerCreators.length, 1);
    assert.equal(beginnerCreators[0].name, 'Amina Namono');
  });

  it('filters opportunities accurately by transparent compensation model', () => {
    const state = createInitialCarbonState();
    const skillExchanges = filterOpportunities(state.opportunities, {
      query: '',
      compensation: 'Skill exchange',
      platform: 'all',
      experienceLevel: 'all',
    });

    assert.equal(skillExchanges.length, 1);
    assert.equal(skillExchanges[0].compensationType, 'Skill exchange');
  });

  it('calculates collaboration deliverable progress accurately', () => {
    const state = createInitialCarbonState();
    const duka = state.collaborations[0];
    const progress = computeCollaborationProgress(duka);
    assert.equal(progress.completedDeliverables, 3);
    assert.equal(progress.totalDeliverables, 5);
    assert.equal(progress.deliverablePct, 60);
    assert.equal(progress.totalSteps, 8);
  });
});
