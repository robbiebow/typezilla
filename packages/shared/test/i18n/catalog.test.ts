/**
 * Localization catalog completeness (RED only).
 *
 * Contract being driven:
 * - Every key in the `en` source catalog has a `no` translation (full parity
 *   between locales — `t()` falls back per-key today, but the plan requires
 *   complete parity so the fallback is never exercised in practice).
 * - Every catalog string, in every locale, is non-empty.
 * - Representative keys for the newly localized surfaces exist:
 *   nav (navigation), register (registration page), whine (whine management),
 *   profile (profile page), and error (shared error/action messages).
 *
 * Key convention: dot-namespaced `section.name`, e.g. `nav.profile`,
 * `register.title`, `whine.heading`, `profile.heading`, `error.forbidden`,
 * `error.requestFailed` (with a `{status}` placeholder).
 */
import { describe, expect, it } from 'vitest';
import { catalog, en } from '@typezilla/shared';

const keysOf = (obj: Record<string, string>) => Object.keys(obj).sort();

describe('catalog: en/no full parity', () => {
  it('every en key has a no translation', () => {
    const no = catalog.no;
    const missing = keysOf(en).filter((key) => !(key in no));
    expect(missing).toEqual([]);
  });

  it('no has no keys absent from en', () => {
    const extra = keysOf(catalog.no).filter((key) => !(key in en));
    expect(extra).toEqual([]);
  });
});

describe('catalog: non-empty strings', () => {
  it('every en string is non-empty', () => {
    for (const [key, value] of Object.entries(en)) {
      expect(value, `en key ${key} must be non-empty`).toMatch(/\S/);
    }
  });

  it('every no string is non-empty', () => {
    for (const [key, value] of Object.entries(catalog.no)) {
      expect(value, `no key ${key} must be non-empty`).toMatch(/\S/);
    }
  });
});

describe('catalog: representative new nav/register/whine/profile/error keys', () => {
  const requiredKeys = [
    // navigation
    'nav.bugs',
    'nav.whines',
    'nav.profile',
    'nav.logout',
    // registration page
    'register.title',
    'register.email',
    'register.password',
    'register.submit',
    // whine management
    'whine.heading',
    'whine.create',
    // profile page
    'profile.heading',
    // shared error/action messages
    'error.forbidden',
    'error.requestFailed',
    'error.nameRequired',
  ];

  it('all representative keys exist in en', () => {
    const missing = requiredKeys.filter((key) => !(key in en));
    expect(missing).toEqual([]);
  });

  it('all representative keys exist in no (full parity)', () => {
    const missing = requiredKeys.filter((key) => !(key in catalog.no));
    expect(missing).toEqual([]);
  });

  it('error.requestFailed preserves the {status} interpolation placeholder', () => {
    expect(en['error.requestFailed']).toBe('Request failed ({status})');
    expect(catalog.no['error.requestFailed']).toContain('{status}');
  });
});
