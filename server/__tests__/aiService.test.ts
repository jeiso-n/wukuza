import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHuaweiMaasRequestBody,
  buildSystemInstruction,
  generateKuzavaneAiReply,
  getAiConfigurationStatus,
  validateAiPayload,
} from '../aiService';

describe('WUKUZA Server-Side AI Service (Huawei ModelArts MaaS + Gemini)', () => {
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

      const maasBody = buildHuaweiMaasRequestBody('DeepSeek-V3', prompt, valid.payload);
      assert.equal(maasBody.model, 'DeepSeek-V3');
      assert.equal(maasBody.stream, false);
      assert.equal(maasBody.messages[0].role, 'system');
      assert.equal(maasBody.messages[maasBody.messages.length - 1].role, 'user');
      assert.ok(!JSON.stringify(maasBody).includes('user@example.com'));
      assert.ok(!JSON.stringify(maasBody).includes('Private Person'));
    }
  });

  it('prefers Huawei Cloud ModelArts Studio (MaaS) when configured and supports Gemini selection', () => {
    const prevMaas = process.env.HUAWEI_MAAS_API_KEY;
    const prevGemini = process.env.GEMINI_API_KEY;
    const prevProvider = process.env.AI_PROVIDER;
    try {
      process.env.AI_PROVIDER = 'auto';
      process.env.HUAWEI_MAAS_API_KEY = 'maas-test-key-123456789';
      process.env.GEMINI_API_KEY = 'gemini-test-key-123456789';

      const autoStatus = getAiConfigurationStatus();
      assert.equal(autoStatus.configured, true);
      assert.equal(autoStatus.activeProviderId, 'huawei_maas');
      assert.equal(autoStatus.huaweiMaasConfigured, true);
      assert.equal(autoStatus.geminiConfigured, true);
      assert.ok(autoStatus.provider.includes('Huawei Cloud ModelArts'));

      process.env.AI_PROVIDER = 'gemini';
      const geminiStatus = getAiConfigurationStatus();
      assert.equal(geminiStatus.configured, true);
      assert.equal(geminiStatus.activeProviderId, 'gemini');
      assert.ok(geminiStatus.provider.includes('Gemini'));
    } finally {
      if (prevMaas === undefined) delete process.env.HUAWEI_MAAS_API_KEY;
      else process.env.HUAWEI_MAAS_API_KEY = prevMaas;
      if (prevGemini === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevGemini;
      if (prevProvider === undefined) delete process.env.AI_PROVIDER;
      else process.env.AI_PROVIDER = prevProvider;
    }
  });

  it('reports unconfigured status and returns honest 503 error without faking AI responses when no key is set', async () => {
    const prevMaas = process.env.HUAWEI_MAAS_API_KEY;
    const prevKey = process.env.GEMINI_API_KEY;
    const prevProvider = process.env.AI_PROVIDER;
    try {
      process.env.HUAWEI_MAAS_API_KEY = '';
      process.env.GEMINI_API_KEY = '';
      process.env.AI_PROVIDER = 'auto';
      const status = getAiConfigurationStatus();
      assert.equal(status.configured, false);
      assert.equal(status.activeProviderId, 'none');

      const res = await generateKuzavaneAiReply({
        mode: 'coach',
        message: 'How does YouTube monetization work in Uganda?',
      });
      assert.equal(res.ok, false);
      if (!res.ok) {
        assert.equal(res.status, 503);
        assert.equal(res.code, 'AI_NOT_CONFIGURED');
        assert.ok(res.message.includes('HUAWEI_MAAS_API_KEY'));
        assert.ok(res.message.includes('GEMINI_API_KEY'));
      }
    } finally {
      if (prevMaas === undefined) delete process.env.HUAWEI_MAAS_API_KEY;
      else process.env.HUAWEI_MAAS_API_KEY = prevMaas;
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
      if (prevProvider === undefined) delete process.env.AI_PROVIDER;
      else process.env.AI_PROVIDER = prevProvider;
    }
  });
});
