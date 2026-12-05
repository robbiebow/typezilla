/**
 * Static source checks that user-visible literals in apps/web/src/app pages
 * resolve through the translation function (Task 17, red).
 *
 * This follows the established static-source-check pattern of
 * `apps/server/test/unit/import/importGuard.test.ts`: the page components are
 * async Next.js server components that cannot be unit-rendered, so their
 * source is scanned directly.
 *
 * Contract being driven:
 * - Each spot-checked page obtains a locale-bound translate function from
 *   `apps/web/src/lib/i18n` (e.g. `const t = await getT()`).
 * - Every user-visible literal the page renders appears as a `t('...')` call,
 *   not as raw JSX/attribute text.
 * - `ErrorAlert` renders its message through the translator so server error
 *   codes localize.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/** Source root resolved test-file-relative so the scan works from any cwd. */
const here = dirname(fileURLToPath(import.meta.url));
const src = (rel: string) => readFileSync(join(here, '../../src', rel), 'utf8');

const pages: Record<string, string> = {
  'login page': 'app/login/page.tsx',
  'bug view page': 'app/bugs/[id]/page.tsx',
  'admin products page': 'app/admin/products/page.tsx',
};

describe('spot-checked pages use the web i18n module', () => {
  for (const [name, rel] of Object.entries(pages)) {
    it(`${name} imports the translator from lib/i18n`, () => {
      const source = src(rel);
      expect(source).toMatch(/from ['"][^'"]*lib\/i18n['"]/);
      expect(source).toMatch(/\bgetT\(/);
    });
  }

  it('ErrorAlert translates its message through t()', () => {
    const source = src('app/ErrorAlert.tsx');
    expect(source).toMatch(/from ['"][^'"]*i18n['"]/);
    expect(source).toMatch(/\bt\(/);
  });
});

describe('spot-checked pages have no raw user-visible literals', () => {
  it('login page renders headings, labels and messages via t()', () => {
    const source = src('app/login/page.tsx');
    for (const literal of [
      '>Log in<',
      '>Email <',
      '>Password <',
      'Account activated. You can log in now.',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('login\./);
  });

  it('bug view page renders field labels and section headings via t()', () => {
    const source = src('app/bugs/[id]/page.tsx');
    for (const literal of [
      '<dt>Status</dt>',
      '<dt>Votes</dt>',
      '<dt>Severity</dt>',
      '<dt>Priority</dt>',
      '<dt>Reporter</dt>',
      '>Comments<',
      '>Attachments<',
      '>Save changes<',
      '>Add comment<',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('bug\./);
  });

  it('admin products page renders table headers and buttons via t()', () => {
    const source = src('app/admin/products/page.tsx');
    for (const literal of [
      '>Products<',
      '<th>Name</th>',
      '<th>Controls</th>',
      '>Save vote policy<',
      '>Create product<',
      '>New product<',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('admin\./);
  });
});
