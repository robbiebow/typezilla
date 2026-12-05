/**
 * Static source checks that the root layout and the client components
 * localize their user-visible strings (layout + client-component i18n, red).
 *
 * Follows the static-source-check pattern of
 * `apps/web/test/i18n/localizedPages.test.ts`: layout and page components are
 * async Next.js server components that cannot be unit-rendered, and the
 * `'use client'` components cannot import the server-only `lib/i18n` (it pulls
 * in `next/headers`). Their source is scanned directly.
 *
 * Contract being driven:
 * - The root layout obtains `t` and `locale` from `apps/web/src/lib/i18n`
 *   (`getT()` plus the new `getLocale()` helper) and renders
 *   `<html lang={locale}>`.
 * - Every layout string (nav links, log in/out, register, admin links,
 *   impersonation banner) goes through `t(...)`, keyed `nav.*`, `admin.*` or
 *   `impersonation.*`.
 * - `'use client'` components (BugForm, VoteControls) and the shared plain
 *   CustomFieldInputs never import the server-only `lib/i18n`; they take a
 *   `locale` prop and translate with the client-safe shared `t` from
 *   `@typezilla/shared`, passing the locale to it.
 * - The bugs/new and bugs/[id] pages resolve the locale via `lib/i18n` and
 *   thread it into the client components they render.
 * - No current raw user-visible literals remain in those components.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/** Source root resolved test-file-relative so the scan works from any cwd. */
const here = dirname(fileURLToPath(import.meta.url));
const src = (rel: string) => readFileSync(join(here, '../../src', rel), 'utf8');

/** Raw argument text of every `t(...)` call in a source file. */
const tCalls = (source: string): string[] =>
  [...source.matchAll(/\bt\(([^)]*)\)/g)].map((m) => m[1]!);

describe('root layout resolves locale/t from lib/i18n', () => {
  it('imports getT and getLocale from lib/i18n', () => {
    const source = src('app/layout.tsx');
    expect(source).toMatch(/from ['"][^'"]*lib\/i18n['"]/);
    expect(source).toMatch(/\bgetT\(/);
    expect(source).toMatch(/\bgetLocale\(/);
  });

  it('renders <html lang={locale}> instead of a hard-coded lang', () => {
    const source = src('app/layout.tsx');
    expect(source).toMatch(/lang=\{locale\}/);
    expect(source).not.toMatch(/lang="en"/);
  });
});

describe('root layout has no raw user-visible literals', () => {
  /** Nav label strings live in `src/nav/items` (registry seam) — this is where
   * the previous inline layout checks moved to, with the same intent. */
  const navItemsSource = readFileSync(join(here, '../../src/nav/items/core.ts'), 'utf8');
  const labelKeys = [...navItemsSource.matchAll(/labelKey: '([a-zA-Z0-9_.]+)'/g)].map((m) => m[1]!);

  it('renders nav, log in/out and register strings via t()', () => {
    const source = src('app/layout.tsx');
    for (const literal of [
      '>Bugs<',
      '>New bug<',
      '>Profile<',
      '>Saved searches<',
      '>Log out<',
      '>Log in<',
      '>Register<',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\(item\.labelKey\)/);
    expect(labelKeys.length).toBeGreaterThan(0);
  });

  it('renders admin nav links via catalog keys from the nav registry', () => {
    const source = src('app/layout.tsx');
    for (const literal of [
      '>Products<',
      '>Flag types<',
      '>Keywords<',
      '>Custom fields<',
      '>Users<',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\(item\.labelKey\)/);
    expect(labelKeys).toEqual(
      expect.arrayContaining([
        'admin.products.heading',
        'admin.flagTypes.heading',
        'admin.keywords.heading',
        'admin.customFields.heading',
        'admin.users.heading',
      ]),
    );
  });

  it('renders the impersonation banner via t()', () => {
    const source = src('app/layout.tsx');
    for (const literal of ['Impersonating', '>Stop impersonating<']) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('impersonation\./);
  });
});

describe('BugForm (client) localizes via a client-safe t and locale prop', () => {
  it('takes a locale prop and translates with the shared t, never lib/i18n', () => {
    const source = src('app/bugs/new/BugForm.tsx');
    expect(source).toMatch(/import\s*\{[^}]*\bt\b[^}]*\}\s*from\s*['"]@typezilla\/shared['"]/);
    expect(source).toMatch(/locale\s*:\s*Locale\b/);
    const calls = tCalls(source);
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.filter((args) => !/\blocale\b/.test(args))).toEqual([]);
    expect(source).not.toMatch(/lib\/i18n/);
  });

  it('has no raw label, placeholder or button literals', () => {
    const source = src('app/bugs/new/BugForm.tsx');
    for (const literal of [
      'Product',
      'Component',
      'Version',
      'Summary',
      'Description',
      'Alias',
      'Keywords',
      'Create bug',
    ]) {
      expect(source).not.toMatch(new RegExp(`>\\s*${literal}\\s*<`));
    }
    expect(source).not.toContain('comma-separated');
  });
});

describe('VoteControls (client) localizes via a client-safe t and locale prop', () => {
  it('takes a locale prop and translates with the shared t, never lib/i18n', () => {
    const source = src('app/bugs/[id]/VoteControls.tsx');
    expect(source).toMatch(/import\s*\{[^}]*\bt\b[^}]*\}\s*from\s*['"]@typezilla\/shared['"]/);
    expect(source).toMatch(/locale\s*:\s*Locale\b/);
    const calls = tCalls(source);
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.filter((args) => !/\blocale\b/.test(args))).toEqual([]);
    expect(source).not.toMatch(/lib\/i18n/);
  });

  it('has no raw button, label or message literals', () => {
    const source = src('app/bugs/[id]/VoteControls.tsx');
    for (const literal of [
      'Remove my vote',
      'Voting is unavailable for this product.',
      'Voting is disabled for this product.',
      'Vote count',
      'Save vote',
    ]) {
      expect(source).not.toContain(literal);
    }
  });
});

describe('CustomFieldInputs localizes via translations or a locale prop', () => {
  it('accepts a locale (or translator) prop and uses it in t() calls', () => {
    const source = src('app/bugs/customFieldInputs.tsx');
    expect(source).toMatch(/import\s*\{[^}]*\bt\b[^}]*\}\s*from\s*['"]@typezilla\/shared['"]/);
    expect(source).toMatch(/locale\s*:\s*Locale\b/);
    const calls = tCalls(source);
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.filter((args) => !/\blocale\b/.test(args))).toEqual([]);
    expect(source).not.toMatch(/lib\/i18n/);
  });

  it('has no raw select-placeholder or list-placeholder literals', () => {
    const source = src('app/bugs/customFieldInputs.tsx');
    expect(source).not.toContain('(none)');
    expect(source).not.toContain('comma-separated');
  });
});

describe('bug pages thread the locale into the client components', () => {
  it('bugs/new page resolves the locale and passes it to BugForm', () => {
    const source = src('app/bugs/new/page.tsx');
    expect(source).toMatch(/from ['"][^'"]*lib\/i18n['"]/);
    expect(source).toMatch(/\bgetLocale\(/);
    expect(source).toMatch(/<BugForm[\s\S]*?locale=/);
  });

  it('bugs/[id] page resolves the locale and passes it to VoteControls and the edit form', () => {
    const source = src('app/bugs/[id]/page.tsx');
    expect(source).toMatch(/\bgetLocale\(/);
    expect(source).toMatch(/<VoteControls[\s\S]*?locale=/);
    expect(source).toMatch(/<EditForm[\s\S]*?locale=/);
  });

  it('bugs/[id] EditForm threads the locale into CustomFieldInputs', () => {
    const source = src('app/bugs/[id]/EditForm.tsx');
    expect(source).toMatch(/<CustomFieldInputs[\s\S]*?locale=/);
    expect(source).toMatch(/from ['"]@typezilla\/shared['"]/);
    expect(source).not.toMatch(/lib\/i18n/);
  });
});
