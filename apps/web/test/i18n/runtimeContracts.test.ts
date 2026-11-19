/**
 * Runtime localization follow-up contracts (RED).
 *
 * Contracts being driven:
 * 1. No `errorMessage(res)` call in apps/web src omits the locale argument —
 *    every call site, including every failure path in lib/actions.ts, must pass
 *    the active locale so built-in errors localize. Pure behavior: with locale
 *    'no', a 403 resolves to the `no` catalog's `error.forbidden` string and
 *    the generic fallback preserves the HTTP status.
 * 2. `currentUser()` in lib/api.ts is wrapped in React `cache()` so that
 *    `getLocale`/`getT` and page layouts share a single `/auth/me` fetch per
 *    render (static source contract).
 * 3. Every literal `error.*` key used in lib/actions.ts exists in both the
 *    `en` and `no` catalogs, and the existing catalogReferences test resolves
 *    source roots from `import.meta.url` (test-file relative) rather than
 *    `process.cwd`, so it cannot silently pass from the wrong working
 *    directory.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { catalog } from '@typezilla/shared';
import { errorMessage } from '../../src/lib/api';

const here = dirname(fileURLToPath(import.meta.url));
const webSrc = (rel: string) => readFileSync(join(here, '../../src', rel), 'utf8');

/** All `errorMessage(...)` call sites in a source file with their raw argument text. */
const errorMessageCalls = (source: string): string[] =>
  [...source.matchAll(/errorMessage\(([^)]*)\)/g)].map((m) => m[1]!);

describe('contract 1: every errorMessage(res) call passes the locale', () => {
  const actionsSource = webSrc('lib/actions.ts');
  const calls = errorMessageCalls(actionsSource);

  it('errorMessage is called in lib/actions.ts (sanity: calls are detected)', () => {
    expect(calls.length).toBeGreaterThan(10);
  });

  it('no errorMessage call in lib/actions.ts omits the locale argument', () => {
    const offenders = calls.filter((args) => !/,\s*locale\b/.test(args));
    expect(offenders).toEqual([]);
  });

  it('no errorMessage call in the app tree omits the locale argument', () => {
    const offenders: string[] = [];
    for (const file of tsFilesUnderApp()) {
      const source = readFileSync(file, 'utf8');
      for (const args of errorMessageCalls(source)) {
        if (!/,\s*locale\b/.test(args)) offenders.push(`${file}: errorMessage(${args})`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe('contract 1: errorMessage pure behavior with locale', () => {
  it("returns the 'no' catalog string for a 403 with locale 'no'", () => {
    const res = { status: 403, ok: false, body: {}, headers: new Headers() };
    expect(errorMessage(res, 'no')).toBe((catalog.no as Record<string, string>)['error.forbidden']);
    expect(errorMessage(res, 'no')).toBe('Ingen tilgang');
  });

  it('preserves the HTTP status in the localized requestFailed fallback', () => {
    const res = { status: 503, ok: false, body: {}, headers: new Headers() };
    expect(errorMessage(res, 'no')).toBe('Forespørsel mislyktes (503)');
  });
});

describe('contract 2: currentUser is wrapped in React cache()', () => {
  const source = webSrc('lib/api.ts');

  it('lib/api.ts imports cache from react', () => {
    expect(source).toMatch(/import\s*\{[^}]*\bcache\b[^}]*\}\s*from\s*['"]react['"]/);
  });

  it('currentUser is a cache()-wrapped function', () => {
    expect(source).toMatch(/export const currentUser(?::|\s*=).*\bcache\s*\(/);
  });
});

describe('contract 3: error.* keys in lib/actions.ts exist in both catalogs', () => {
  const source = webSrc('lib/actions.ts');
  const errorKeys = [...new Set([...source.matchAll(/'error\.[a-zA-Z0-9_.]+'/g)].map((m) => m[0].slice(1, -1)))];

  it('literal error.* keys are detected (sanity)', () => {
    expect(errorKeys.length).toBeGreaterThan(10);
  });

  it('every literal error.* key exists in the en catalog', () => {
    expect(errorKeys.filter((key) => !(key in catalog.en))).toEqual([]);
  });

  it('every literal error.* key exists in the no catalog', () => {
    expect(errorKeys.filter((key) => !(key in catalog.no))).toEqual([]);
  });
});

describe('contract 3: catalogReferences.test.ts resolves sources from import.meta.url', () => {
  const source = readFileSync(join(here, 'catalogReferences.test.ts'), 'utf8');

  it('does not depend on process.cwd for source resolution', () => {
    expect(source).not.toContain('process.cwd');
  });

  it('resolves source roots relative to import.meta.url', () => {
    expect(source).toMatch(/import\.meta\.url/);
  });
});

/** Recursively collect TS/TSX files under src/app for the app-tree scan. */
function tsFilesUnderApp(dir: string = join(here, '../../src/app')): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return tsFilesUnderApp(full);
    return /\.(tsx?|ts)$/.test(entry) ? [full] : [];
  });
}
