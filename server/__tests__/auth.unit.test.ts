import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  PASSWORD_MAX_LENGTH,
  validatePasswordPolicy,
  verifyAgainstDummyHash,
  verifyPassword,
} from '../modules/auth/password';
import { generateOpaqueToken, hashToken, timingSafeEqualStrings } from '../modules/auth/tokens';
import { parseCookieHeader, serializeCookie } from '../http/cookies';

describe('Password hashing and policy', () => {
  it('hashes with salted scrypt and verifies correctly', async () => {
    const hash = await hashPassword('WukuzaStrong123');
    assert.match(hash, /^scrypt\$/);
    assert.ok(!hash.includes('WukuzaStrong123'));
    assert.equal(await verifyPassword('WukuzaStrong123', hash), true);
    assert.equal(await verifyPassword('WrongPassword123', hash), false);

    const second = await hashPassword('WukuzaStrong123');
    assert.notEqual(hash, second, 'each hash must use a unique salt');
  });

  it('rejects malformed or foreign stored hashes', async () => {
    assert.equal(await verifyPassword('anything123', ''), false);
    assert.equal(await verifyPassword('anything123', 'plaintext-password'), false);
    assert.equal(await verifyPassword('anything123', 'bcrypt$10$abc$def'), false);
    assert.equal(await verifyPassword('anything123', 'scrypt$0$0$0$abc$def'), false);
  });

  it('enforces the password policy', () => {
    assert.equal(validatePasswordPolicy('WukuzaStrong123').valid, true);
    assert.equal(validatePasswordPolicy('allletters').valid, false);
    assert.equal(validatePasswordPolicy('1234567890').valid, false);
    assert.equal(validatePasswordPolicy('Ab1').valid, false);
    assert.equal(validatePasswordPolicy('a1'.repeat(PASSWORD_MAX_LENGTH)).valid, false);

    const result = validatePasswordPolicy('short');
    assert.equal(result.valid, false);
    assert.ok(result.errors.length >= 2);
  });

  it('performs dummy verification for unknown accounts without throwing', async () => {
    await verifyAgainstDummyHash('SomePassword123');
  });
});

describe('Opaque tokens', () => {
  it('generates unique tokens and stable sha-256 hashes', () => {
    const first = generateOpaqueToken();
    const second = generateOpaqueToken();
    assert.notEqual(first, second);
    assert.match(hashToken(first), /^[0-9a-f]{64}$/);
    assert.equal(hashToken(first), hashToken(first));
    assert.notEqual(hashToken(first), hashToken(second));
  });

  it('compares strings in constant time semantics', () => {
    assert.equal(timingSafeEqualStrings('same-value', 'same-value'), true);
    assert.equal(timingSafeEqualStrings('same-value', 'same-valuf'), false);
    assert.equal(timingSafeEqualStrings('short', 'longer-value'), false);
  });
});

describe('Cookie utilities', () => {
  it('parses cookie headers safely', () => {
    const parsed = parseCookieHeader('a=1; wukuza_session=abc%3D123; malformed; empty=');
    assert.equal(parsed.a, '1');
    assert.equal(parsed.wukuza_session, 'abc=123');
    assert.equal(parsed.empty, '');
    assert.deepEqual(parseCookieHeader(undefined), {});
  });

  it('serialises cookie attributes correctly', () => {
    const cookie = serializeCookie('wukuza_session', 'a b', {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      path: '/',
      maxAgeSeconds: 60,
    });
    assert.equal(cookie, 'wukuza_session=a%20b; Path=/; Max-Age=60; HttpOnly; Secure; SameSite=Lax');
  });
});
