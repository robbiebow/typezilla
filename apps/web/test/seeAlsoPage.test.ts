/**
 * Static integration checks for the bug-detail See Also section (M3).
 *
 * Follows the established static-source-check pattern of
 * apps/web/test/i18n/localizedPages.test.ts: the section is a server-rendered
 * wrapper (apps/web/src/app/bugs/[id]/page.tsx) around a client component
 * (apps/web/src/app/bugs/[id]/SeeAlso.tsx) whose add/remove behavior is driven
 * by server actions, so the wiring is verified by scanning the sources. The
 * visible add/remove, validation and permission behavior is covered by
 * apps/web/e2e/seeAlso.spec.ts.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { catalog } from '@typezilla/shared';
import { SeeAlso } from '../src/app/bugs/[id]/SeeAlso';

vi.mock('../src/lib/actions', () => ({
  addSeeAlsoAction: vi.fn(),
  removeSeeAlsoAction: vi.fn(),
}));

const src = (rel: string) => readFileSync(join(process.cwd(), 'apps/web/src', rel), 'utf8');

describe('See Also stored link rendering', () => {
  it('renders only safe HTTP(S) stored URLs as anchors and unsafe imported values as plain text', () => {
    const safeUrl = 'https://example.com/bugs/42';
    const javascriptUrl = 'javascript:alert(1)';
    const dataUrl = 'data:text/plain,imported';

    const html = renderToStaticMarkup(createElement(SeeAlso, {
      bugId: 42,
      links: [safeUrl, javascriptUrl, dataUrl],
      enabled: false,
      locale: 'en',
    }));

    expect(html).toContain(`<a href="${safeUrl}">${safeUrl}</a>`);
    expect(html).toContain(javascriptUrl);
    expect(html).toContain(dataUrl);
    expect(html).not.toMatch(/href="(?:javascript:|data:)/);
  });
});

describe('See Also is integrated in the bug detail page', () => {
  it('page.tsx reads the see_also route and renders the SeeAlso component', () => {
    const source = src('app/bugs/[id]/page.tsx');
    expect(source).toMatch(/\/rest\/bug\/\$\{id\}\/see_also/);
    expect(source).toMatch(/<SeeAlso\b/);
  });

  it('SeeAlso.tsx is a client component wired to both server actions', () => {
    const source = src('app/bugs/[id]/SeeAlso.tsx');
    expect(source).toMatch(/['"]use client['"]/);
    expect(source).toMatch(/addSeeAlsoAction/);
    expect(source).toMatch(/removeSeeAlsoAction/);
    expect(source).toMatch(/normalizeSeeAlsoUrl/);
  });

  it('the see also keys exist in both catalogs', () => {
    const keys = [
      'bug.seeAlsoHeading',
      'bug.seeAlsoEmpty',
      'bug.seeAlsoUrl',
      'bug.seeAlsoTracker',
      'bug.seeAlsoDisabled',
      'bug.addSeeAlso',
      'error.seeAlsoUrlRequired',
    ];
    for (const key of keys) {
      expect(catalog.en[key], `en: ${key}`).toBeTruthy();
      expect(catalog.no[key], `no: ${key}`).toBeTruthy();
    }
  });
});
