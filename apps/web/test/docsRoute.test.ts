import { renderToReadableStream } from 'react-dom/server';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { notFound } from 'next/navigation';

import DocsPage from '../src/app/docs/[[...slug]]/page';

vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

async function renderDocs(slug?: string[]) {
  const stream = await renderToReadableStream(
    (await DocsPage({ params: Promise.resolve({ slug }) })) as ReactNode,
    {
      onError: (error) => {
        throw error;
      },
    },
  );
  return new Response(stream).text();
}

describe('documentation pages', () => {
  beforeEach(() => {
    vi.mocked(notFound).mockClear();
  });

  it('renders the documentation index at /docs', async () => {
    const html = await renderDocs();

    expect(html).toContain('<h1>Typezilla documentation</h1>');
    expect(html).toContain('Typezilla helps teams report, triage, and manage defects.');
  });

  it('renders a nested documentation page from its slug', async () => {
    const html = await renderDocs(['get-started', 'overview']);

    expect(html).toContain('<h1>Concept overview</h1>');
    expect(html).toContain(
      'Typezilla organizes work around four concepts: products, components, bugs, and statuses.',
    );
  });

  it('signals not found for an unknown documentation slug', async () => {
    await expect(renderDocs(['nope'])).rejects.toThrow('NEXT_NOT_FOUND');

    expect(notFound).toHaveBeenCalledOnce();
  });

  it('rewrites relative Markdown links to documentation route hrefs', async () => {
    const html = await renderDocs();

    expect(html).toContain('<a href="/docs/get-started/overview">Concept overview</a>');
    expect(html).not.toContain('href="get-started/overview.md"');
  });
});
