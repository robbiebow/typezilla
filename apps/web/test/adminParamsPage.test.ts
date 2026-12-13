/**
 * Rendering safety for the /admin/params server component: it must consume
 * the documented GET /rest/param contract
 * (`200 { data: { params: [{ name, value }], total } }`, see
 * apps/server/test/integration/params.test-int.ts). Reading the rows off
 * `res.body.params` instead of `res.body.data.params` made the page 500.
 */
import { renderToReadableStream } from 'react-dom/server';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { apiAuthed } from '../src/lib/api';
import ParamsPage from '../src/app/admin/params/page';

vi.mock('../src/lib/api', () => ({
  apiAuthed: vi.fn(),
  errorMessage: (res: { status: number }) => `request failed (${res.status})`,
}));
vi.mock('../src/lib/i18n', () => ({
  getT: async () => (key: string) => key,
  getLocale: async () => 'en',
}));
vi.mock('../src/lib/actions', () => ({
  setParamAction: vi.fn(),
}));
vi.mock('../src/app/ErrorAlert', () => ({
  // Plain react-dom/server cannot render async function components.
  ErrorAlert: ({ message }: { message?: string }) =>
    message ? `<p role="alert">${message}</p>` : null,
}));

describe('admin params page', () => {
  it('renders stored values from the { data: { params } } REST contract', async () => {
    vi.mocked(apiAuthed).mockResolvedValue({
      status: 200,
      ok: true,
      body: {
        data: {
          params: [
            { name: 'urlbase', value: 'https://example.com/' },
            { name: 'ssl_redirect', value: '1' },
          ],
          total: 103,
        },
      },
      headers: new Headers(),
    });

    const stream = await renderToReadableStream(
      (await ParamsPage({ searchParams: Promise.resolve({}) })) as ReactNode,
      {
        onError: (error) => {
          throw error;
        },
      },
    );
    const html = await new Response(stream).text();

    expect(html).toContain('urlbase');
    expect(html).toContain('https://example.com/');
    expect(html).toContain('ssl_redirect');
  });
});
