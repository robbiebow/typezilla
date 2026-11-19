/**
 * Locale resolution contract for the web UI (Task 17, red).
 *
 * Expected API: `apps/web/src/lib/i18n.ts` exports
 *
 *   resolveLocale(opts: {
 *     user?: { locale?: unknown } | null;
 *     acceptLanguage?: string | null;
 *   }): Locale
 *
 * Resolution order (from the Wave-2 plan):
 *   1. stored User.locale when it is a supported locale,
 *   2. otherwise the best match from the Accept-Language header,
 *   3. otherwise 'en'.
 *
 * The stored User.locale is NOT yet persisted server-side; these tests drive
 * the consuming contract so Wave 4 adds the storage/migration behind it.
 */
import { describe, expect, it } from 'vitest';
import { SUPPORTED_LOCALES, type Locale } from '@typezilla/shared';
import { resolveLocale } from '../../src/lib/i18n';

const isLocale = (value: unknown): value is Locale =>
  (SUPPORTED_LOCALES as readonly string[]).includes(value as string);

describe('resolveLocale: stored User.locale wins', () => {
  it('prefers a supported stored User.locale', () => {
    expect(resolveLocale({ user: { locale: 'no' } })).toBe('no');
    expect(resolveLocale({ user: { locale: 'en' } })).toBe('en');
  });

  it('prefers the stored User.locale over the Accept-Language header', () => {
    expect(resolveLocale({ user: { locale: 'no' }, acceptLanguage: 'en-GB,en;q=0.9' })).toBe('no');
    expect(resolveLocale({ user: { locale: 'en' }, acceptLanguage: 'nb-NO,no;q=0.8' })).toBe('en');
  });

  it('ignores an unsupported stored locale and falls through to Accept-Language', () => {
    expect(resolveLocale({ user: { locale: 'fr' }, acceptLanguage: 'nb-NO,no;q=0.8' })).toBe('no');
  });

  it('ignores a missing stored locale', () => {
    expect(resolveLocale({ user: { locale: undefined }, acceptLanguage: 'no' })).toBe('no');
    expect(resolveLocale({ user: null, acceptLanguage: 'no' })).toBe('no');
  });
});

describe('resolveLocale: Accept-Language matching', () => {
  it('matches a supported primary tag from the header', () => {
    expect(resolveLocale({ acceptLanguage: 'nb-NO,no;q=0.8,en;q=0.5' })).toBe('no');
    expect(resolveLocale({ acceptLanguage: 'no' })).toBe('no');
  });

  it('matches a supported regional variant to its language', () => {
    expect(resolveLocale({ acceptLanguage: 'en-GB,en;q=0.9' })).toBe('en');
  });

  it('picks the highest-q supported match', () => {
    expect(resolveLocale({ acceptLanguage: 'fr, no;q=0.9, en;q=0.1' })).toBe('no');
  });

  it('falls back to en when no supported language matches', () => {
    expect(resolveLocale({ acceptLanguage: 'fr-FR,de;q=0.8' })).toBe('en');
  });

  it('treats a missing or malformed header as en', () => {
    expect(resolveLocale({ acceptLanguage: null })).toBe('en');
    expect(resolveLocale({ acceptLanguage: '' })).toBe('en');
    expect(resolveLocale({})).toBe('en');
  });
});

describe('resolveLocale: return type', () => {
  it('always returns a supported locale', () => {
    const cases: Array<Parameters<typeof resolveLocale>[0]> = [
      { user: { locale: 'no' }, acceptLanguage: 'fr' },
      { acceptLanguage: 'xx' },
      {},
    ];
    for (const opts of cases) expect(isLocale(resolveLocale(opts))).toBe(true);
  });
});
