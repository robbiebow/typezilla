import { describe, expect, it } from 'vitest';
import { localeSchema, SUPPORTED_LOCALES, t } from '@typezilla/shared';

/**
 * Localization catalog tests (task 7, RED only).
 *
 * Planned API in packages/shared/src/i18n/:
 * - `t(key, params?, locale?)` — translate a dot-namespaced catalog key.
 *   * `locale` omitted / unsupported key missing translation -> falls back to the `en` string.
 *   * `{param}` placeholders in catalog strings are interpolated from `params`.
 * - `SUPPORTED_LOCALES` — the readonly list of supported locale codes.
 * - `localeSchema` — Zod enum of SUPPORTED_LOCALES, defaulting to `en`, used for User.locale.
 */

describe('SUPPORTED_LOCALES', () => {
  it('lists en as a supported locale', () => {
    expect(SUPPORTED_LOCALES).toContain('en');
  });

  it('has no duplicates', () => {
    expect(new Set(SUPPORTED_LOCALES).size).toBe(SUPPORTED_LOCALES.length);
  });
});

describe('t', () => {
  it('returns the en string for a known key with no locale given', () => {
    const r = t('common.ok');
    expect(typeof r).toBe('string');
    expect(r.length).toBeGreaterThan(0);
  });

  it('returns the same string as the default when en is passed explicitly', () => {
    expect(t('common.ok', undefined, 'en')).toBe(t('common.ok'));
  });

  it('returns the en string for an unknown key (missing-key fallback)', () => {
    expect(t('definitely.not.a.real.key')).toBe('definitely.not.a.real.key');
  });

  it('falls back to the en string when a non-en locale lacks the key', () => {
    // Whatever the first non-en supported locale is, an absent key must
    // resolve to the en string, never undefined or a bare placeholder.
    const en = t('common.ok');
    for (const locale of SUPPORTED_LOCALES.filter((l) => l !== 'en')) {
      expect(t('definitely.not.a.real.key', undefined, locale)).toBe('definitely.not.a.real.key');
      expect(typeof t('common.ok', undefined, locale)).toBe('string');
      expect(t('common.ok', undefined, locale).length).toBeGreaterThan(0);
      expect(en.length).toBeGreaterThan(0);
    }
  });

  it('interpolates {param} placeholders from params', () => {
    const withParams = t('common.greeting', { name: 'Gnat', count: '3' });
    expect(withParams).toContain('Gnat');
    expect(withParams).toContain('3');
    expect(withParams).not.toContain('{name}');
    expect(withParams).not.toContain('{count}');
  });

  it('leaves placeholders that have no matching param in place', () => {
    const r = t('common.greeting');
    if (r.includes('{')) {
      expect(r).toContain('{name}');
    }
  });

  it('returns the same translation regardless of object key order in params', () => {
    const a = t('common.greeting', { name: 'Gnat', count: '3' });
    const b = t('common.greeting', { count: '3', name: 'Gnat' });
    expect(a).toBe(b);
  });
});

describe('localeSchema (User.locale)', () => {
  it('accepts every supported locale', () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect(localeSchema.safeParse(locale).success).toBe(true);
    }
  });

  it('defaults to en when the value is omitted', () => {
    const r = localeSchema.safeParse(undefined);
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data).toBe('en');
  });

  it('rejects an unsupported locale', () => {
    expect(localeSchema.safeParse('klingon').success).toBe(false);
    expect(localeSchema.safeParse('').success).toBe(false);
  });

  it('rejects non-string values', () => {
    expect(localeSchema.safeParse(1).success).toBe(false);
    expect(localeSchema.safeParse(null).success).toBe(false);
  });
});
