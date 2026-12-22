import {
  ALL_PLATFORMS,
  COUNTRIES,
  getCountryPlatformMonetization,
} from '../../src/data/monetizationData';
import { PLATFORM_CURRICULA, PLATFORM_GUIDES } from '../../src/data/curriculumData';
import { SUCCESS_STORIES } from '../../src/data/successStoriesData';
import { createInitialKuzavaneState } from '../../src/data/seedData';
import { hashPassword } from '../auth';
import { COMP_TO_DB, type WukuzaRepository } from './database';

export const JUDGE_DEMO_EMAIL = 'judge@wukuza.africa';
export const JUDGE_DEMO_PASSWORD = 'WukuzaHuawei2026!';
export const JUDGE_DEMO_USER_ID = 'user-judge-demo';

export async function seedDatabaseIfNeeded(repo: WukuzaRepository): Promise<void> {
  const existingCountries = await repo.getTableCount('countries');
  if (existingCountries === 0) {
    for (const country of COUNTRIES) {
      await repo.executeSeedSql(
        `INSERT OR IGNORE INTO countries (code, name, region, has_verified_data) VALUES (?, ?, ?, ?)`,
        [
          country.code,
          country.name,
          country.region,
          repo.engine === 'huawei-opengauss' ? country.hasVerifiedData : country.hasVerifiedData ? 1 : 0,
        ]
      );
    }
  }

  const existingPlatforms = await repo.getTableCount('social_platforms');
  if (existingPlatforms === 0) {
    for (const platform of ALL_PLATFORMS) {
      const guide = PLATFORM_GUIDES[platform];
      await repo.executeSeedSql(
        `INSERT OR IGNORE INTO social_platforms (id, name, tagline, official_policy_url, oauth_status)
         VALUES (?, ?, ?, ?, 'planned')`,
        [platform, platform, guide.tagline, guide.policyUrl]
      );
    }
  }

  const existingMonetization = await repo.getTableCount('country_platform_monetization');
  if (existingMonetization === 0) {
    for (const country of COUNTRIES) {
      for (const platform of ALL_PLATFORMS) {
        const rec = getCountryPlatformMonetization(country.code, platform);
        await repo.executeSeedSql(
          `INSERT OR IGNORE INTO country_platform_monetization (
            id, country_code, platform_id, direct_availability, direct_summary,
            supported_features_json, eligibility_rules_json, ad_revenue_explanation,
            indirect_methods_json, official_sources_json, verification_status, last_verified_date
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            `mon-${country.code}-${platform}`.toLowerCase(),
            country.code,
            platform,
            rec.directAvailability,
            rec.directSummary,
            JSON.stringify(rec.supportedFeatures),
            JSON.stringify(rec.eligibilityRequirements),
            rec.adRevenueExplanation,
            JSON.stringify(rec.indirectMethods),
            JSON.stringify(rec.officialSources),
            rec.verificationStatus,
            rec.lastVerifiedDate,
          ]
        );
      }
    }
  }

  const existingStories = await repo.getTableCount('success_stories');
  if (existingStories === 0) {
    for (const story of SUCCESS_STORIES) {
      if (repo.engine === 'huawei-opengauss') {
        await repo.executeSeedSql(
          `INSERT OR IGNORE INTO success_stories (
            id, name, country_code, scope, platform_id, niche, known_for, content_type,
            professional_use, public_url, beginner_lesson, verification_status, source_label, last_verified_date
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            story.id,
            story.name,
            story.countryCode,
            story.scope,
            story.platform,
            story.niche,
            story.knownFor,
            story.contentType,
            story.professionalUse,
            story.publicUrl,
            story.beginnerLesson,
            story.verificationStatus,
            story.sourceLabel,
            story.lastVerifiedDate,
          ]
        );
      } else {
        await repo.executeSeedSql(
          `INSERT OR IGNORE INTO success_stories (
            id, name, country_code, scope, platform_id, field_id, niche,
            public_url, verification_status, source_label, last_verified_date, payload_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            story.id,
            story.name,
            story.countryCode,
            story.scope,
            story.platform,
            story.field,
            story.niche,
            story.publicUrl,
            story.verificationStatus,
            story.sourceLabel,
            story.lastVerifiedDate,
            JSON.stringify(story),
          ]
        );
      }
    }
  }

  // Seed learning paths, levels, and practical assignments on SQLite mirror
  if (repo.engine !== 'huawei-opengauss') {
    for (const platform of ALL_PLATFORMS) {
      const levels = PLATFORM_CURRICULA[platform] ?? [];
      const pathId = `path-${platform.toLowerCase()}`;
      await repo.executeSeedSql(
        `INSERT OR IGNORE INTO learning_paths (id, platform_id, title, overview_json, is_published)
         VALUES (?, ?, ?, ?, 1)`,
        [pathId, platform, `${platform} Growth Path`, JSON.stringify({ tagline: PLATFORM_GUIDES[platform].tagline })]
      );
      for (const level of levels) {
        await repo.executeSeedSql(
          `INSERT OR IGNORE INTO learning_levels (id, learning_path_id, level_number, title, subtitle, focus_summary)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [level.id, pathId, level.levelNumber, level.title, level.subtitle, level.focusSummary]
        );
        await repo.executeSeedSql(
          `INSERT OR IGNORE INTO practical_assignments (id, learning_level_id, title, prompt, example_placeholder)
           VALUES (?, ?, ?, ?, ?)`,
          [
            level.practicalAssignment.id,
            level.id,
            level.practicalAssignment.title,
            level.practicalAssignment.prompt,
            level.practicalAssignment.placeholder,
          ]
        );
      }
    }
  }

  // Seed collaborator profiles, opportunities, collaborations & Judge Demo user
  const seedState = createInitialKuzavaneState({ onboardingCompleted: true });

  const existingJudge = await repo.findUserByEmail(JUDGE_DEMO_EMAIL);
  if (!existingJudge) {
    const judge = await repo.createUser({
      id: JUDGE_DEMO_USER_ID,
      email: JUDGE_DEMO_EMAIL,
      passwordHash: hashPassword(JUDGE_DEMO_PASSWORD),
      roleType: 'dual_role',
      displayName: 'Kato Ssemwogerere (Judge Demo)',
      headline: 'Huawei ICT Competition Evaluator · DukaLedger Demo',
      location: 'Kampala, Uganda',
    });

    await repo.saveUserFullState(judge.id, {
      onboarding: {
        ...seedState.onboarding,
        completed: true,
        displayName: 'Kato Ssemwogerere',
        countryCode: 'UG',
        primaryPlatform: 'YouTube',
        addedPlatforms: ['YouTube', 'LinkedIn', 'TikTok'],
        selectedField: 'technology',
        selectedSubfield: 'Software Development & Apps',
        participationPathway: 'create',
        contentPreference: 'faceless',
        selectedNiche: {
          title: 'Practical Software & Tech Tutorials',
          angle: 'Show East African small shops how offline-first mobile tools save time and money.',
          audience: 'Small retail shop owners and junior developers in Uganda',
        },
      },
      activePlatform: 'YouTube',
      completedLessonIds: seedState.completedLessonIds.slice(0, 4),
      completedActivityIds: ['act-yt-l1', 'act-yt-l2'],
      assignmentResponses: {
        'assign-yt-l1': 'Practical 5-minute mobile tutorials helping shopkeepers track daily sales cleanly.',
      },
      connectedProfileIds: seedState.profiles.filter((p) => p.connected).map((p) => p.id),
      growthWeights: seedState.growthWeights,
    });

    for (const log of seedState.manualOutcomeLogs.slice(0, 3)) {
      await repo.addManualOutcome(judge.id, {
        ...log,
        id: `seed-${log.id}`,
      });
    }
  }

  if (repo.engine !== 'huawei-opengauss') {
    const existingProfiles = await repo.getTableCount('profiles');
    if (existingProfiles <= 1) {
      for (const profile of seedState.profiles) {
        await repo.executeSeedSql(
          `INSERT OR IGNORE INTO profiles (id, user_id, display_name, headline, bio, experience_level, location, avatar_url, looking_for, portfolio_highlight, payload_json)
           VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            profile.id,
            profile.name,
            profile.headline,
            profile.bio,
            profile.experienceLevel,
            profile.location,
            profile.avatarUrl ?? null,
            profile.lookingFor,
            profile.portfolioHighlight,
            JSON.stringify(profile),
          ]
        );
      }
    }

    const existingOpps = await repo.getTableCount('opportunities');
    if (existingOpps === 0) {
      for (const opp of seedState.opportunities) {
        await repo.executeSeedSql(
          `INSERT OR IGNORE INTO opportunities (id, owner_user_id, title, compensation_type, compensation_details, status, payload_json, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            opp.id,
            JUDGE_DEMO_USER_ID,
            opp.title,
            COMP_TO_DB[opp.compensationType] ?? 'paid_collaboration',
            opp.compensationDetails,
            opp.status,
            JSON.stringify(opp),
            new Date().toISOString(),
          ]
        );
      }
    }

    const existingCollabs = await repo.getTableCount('collaborations');
    if (existingCollabs === 0) {
      for (const collab of seedState.collaborations) {
        await repo.executeSeedSql(
          `INSERT OR IGNORE INTO collaborations (id, title, product_name, payload_json)
           VALUES (?, ?, ?, ?)`,
          [collab.id, collab.title, collab.productName, JSON.stringify(collab)]
        );
      }
    }
  }
}
