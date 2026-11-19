/**
 * Static source checks that user-facing failure messages in
 * `apps/web/src/lib/actions.ts` and `apps/web/src/lib/api.ts` resolve through
 * translation/catalog keys rather than remaining raw English literals (RED only).
 *
 * This follows the established static-source-check pattern of
 * `apps/web/test/i18n/localizedPages.test.ts`: the actions are 'use server'
 * modules with Next.js imports that cannot be unit-invoked, so their source is
 * scanned directly.
 *
 * Contract being driven:
 * - Every `fail(path, message)` call in lib/actions.ts passes a
 *   dot-namespaced catalog key (e.g. `error.nameRequired`) — not an English
 *   sentence — and that key exists in the `en` catalog.
 * - `errorMessage()` in lib/api.ts returns translated values for the 403
 *   Forbidden case and the generic request-failed case, with the HTTP status
 *   still interpolated into `error.requestFailed` (en value:
 *   `Request failed ({status})`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { en, t } from '@typezilla/shared';

const webSrc = (rel: string) => readFileSync(join(process.cwd(), 'apps/web/src', rel), 'utf8');

const KEY_PATTERN = /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+$/;

/** All second arguments of `fail(path, message)` calls in a source file. */
const failMessages = (source: string): string[] =>
  [...source.matchAll(/fail\((?:[^,()]|\([^()]*\))+,\s*(['"`])([^'"`\\]*)\1\)/g)].map((m) => m[2]);

describe('lib/actions.ts fail messages are catalog keys', () => {
  const source = webSrc('lib/actions.ts');
  const messages = failMessages(source);

  it('fail() is called with message arguments (sanity: calls are detected)', () => {
    expect(messages.length).toBeGreaterThan(10);
  });

  it('no fail() message is a raw English sentence', () => {
    const raw = messages.filter((message) => !KEY_PATTERN.test(message));
    expect(raw).toEqual([]);
  });

  it('every fail() message key exists in the en catalog', () => {
    const unknown = messages.filter((message) => !(message in en));
    expect(unknown).toEqual([]);
  });

  it('representative raw English literals are gone from the source', () => {
    for (const literal of [
      'Enter a valid email and password',
      'Enter a valid email and a password of at least 8 characters',
      'Login failed',
      'Name is required',
      'Fill in product, component, version and summary',
      'Comment cannot be empty',
      'Enter a valid bug ID',
      'Enter an email address',
      'Invalid group control',
      'Enter a positive whole number of votes',
      'Vote counts must be non-negative integers',
    ]) {
      expect(source).not.toContain(literal);
    }
  });
});

describe('lib/api.ts errorMessage resolves through catalog keys', () => {
  const source = webSrc('lib/api.ts');

  it('no raw English error literals remain in lib/api.ts', () => {
    expect(source).not.toContain("'Forbidden'");
    expect(source).not.toContain('Request failed (');
  });

  it('errorMessage references the error.forbidden and error.requestFailed keys', () => {
    expect(source).toMatch(/error\.forbidden/);
    expect(source).toMatch(/error\.requestFailed/);
  });
});

describe('error message keys translate with status interpolation', () => {
  it("error.forbidden translates to 'Forbidden' in en", () => {
    expect(t('error.forbidden')).toBe('Forbidden');
  });

  it('error.requestFailed interpolates the HTTP status', () => {
    expect(t('error.requestFailed', { status: 503 })).toBe('Request failed (503)');
    expect(t('error.requestFailed', { status: 403 })).toBe('Request failed (403)');
  });
});
