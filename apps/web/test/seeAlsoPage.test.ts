/**
 * Rendering safety for the bug-detail See Also section (M3): the
 * `SeeAlso` client component (apps/web/src/app/bugs/[id]/SeeAlso.tsx) renders
 * only safe HTTP(S) stored URLs as anchors. The visible add/remove,
 * validation, permission and page-wiring behavior is covered by
 * apps/web/e2e/seeAlso.spec.ts.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SeeAlso } from '../src/app/bugs/[id]/SeeAlso';

vi.mock('../src/lib/actions', () => ({
  addSeeAlsoAction: vi.fn(),
  removeSeeAlsoAction: vi.fn(),
}));

describe('See Also stored link rendering', () => {
  it('renders only safe HTTP(S) stored URLs as anchors and unsafe imported values as plain text', () => {
    const safeUrl = 'https://example.com/bugs/42';
    const javascriptUrl = 'javascript:alert(1)';
    const dataUrl = 'data:text/plain,imported';

    const html = renderToStaticMarkup(
      createElement(SeeAlso, {
        bugId: 42,
        links: [safeUrl, javascriptUrl, dataUrl],
        enabled: false,
        locale: 'en',
      }),
    );

    expect(html).toContain(`<a href="${safeUrl}">${safeUrl}</a>`);
    expect(html).toContain(javascriptUrl);
    expect(html).toContain(dataUrl);
    expect(html).not.toMatch(/href="(?:javascript:|data:)/);
  });
});
