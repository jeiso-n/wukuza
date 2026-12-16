import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSystemInstruction,
  generateKuzavaneAiReply,
  getAiConfigurationStatus,
  validateAiPayload,
} from '../aiService';

describe('WUKUZA Server-Side AI Service', () => {
  it('validates input payloads and strips non-whitelisted PII fields', () => {
    const invalidMode = validateAiPayload({ mode: 'unknown', message: 'Hello' });
    assert.equal(invalidMode.valid, false);

    const emptyMsg = validateAiPayload({ mode: 'coach', message: ' ' });
    assert.equal(emptyMsg.valid, false);

    const valid = validateAiPayload({
      mode: 'niche_guidance',
      message: 'Help me choose a YouTube angle for music in Uganda.',
      context: {
        countryName: 'Uganda',
        platform: 'YouTube',
        fieldLabel: 'Entertainment',
        participationPathway: 'commission',
        skills: 'Acoustic guitar and live vocals',
        // Attempting to sneak PII — must not survive sanitization
        email: 'user@example.com',
        displayName: 'Private Person',
      },
    });
    assert.equal(valid.valid, true);
    if (valid.valid) {
      assert.equal(valid.payload.context?.countryName, 'Uganda');
      assert.equal(valid.payload.context?.participationPathway, 'commission');
      assert.equal('email' in (valid.payload.context ?? {}), false);
      assert.equal('displayName' in (valid.payload.context ?? {}), false);

      const prompt = buildSystemInstruction(valid.payload);
      assert.ok(prompt.includes('Viany'));
      assert.ok(prompt.includes('WUKUZA'));
      assert.ok(prompt.includes('Work with a creator'));
      assert.ok(prompt.includes('NEVER promise guaranteed income'));
      assert.ok(prompt.includes('Uganda'));
      assert.ok(!prompt.includes('user@example.com'));
    }
  });

  it('reports unconfigured status and returns honest 503 error without faking AI responses when GEMINI_API_KEY is missing', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    try {
      process.env.GEMINI_API_KEY = '';
      const status = getAiConfigurationStatus();
      assert.equal(status.configured, false);

      const res = await generateKuzavaneAiReply({
        mode: 'coach',
        message: 'How does YouTube monetization work in Uganda?',
      });
      assert.equal(res.ok, false);
      if (!res.ok) {
        assert.equal(res.status, 503);
        assert.equal(res.code, 'AI_NOT_CONFIGURED');
        assert.ok(res.message.includes('GEMINI_API_KEY'));
      }
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }
  });
});
