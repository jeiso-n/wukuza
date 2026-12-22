import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveTheme, THEME_STORAGE_KEY } from '../theme';

describe('Theme preference', () => {
  it('defaults to the dark theme', () => {
    assert.equal(resolveTheme(null), 'dark');
    assert.equal(resolveTheme(undefined), 'dark');
    assert.equal(resolveTheme(''), 'dark');
    assert.equal(resolveTheme('dark'), 'dark');
  });

  it('honours an explicit light preference only', () => {
    assert.equal(resolveTheme('light'), 'light');
    assert.equal(resolveTheme('LIGHT'), 'dark');
    assert.equal(resolveTheme('blue'), 'dark');
  });

  it('uses a stable storage key', () => {
    assert.equal(THEME_STORAGE_KEY, 'wukuza_theme');
  });
});
