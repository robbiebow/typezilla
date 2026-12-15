import { renderToReadableStream } from 'react-dom/server';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { loadNavItems, navItemsFor } from '../src/nav/registry';

const sectionHrefs = [
  '/docs',
  '/docs/account',
  '/docs/admin',
  '/docs/api',
  '/docs/bugs',
  '/docs/get-started',
  '/docs/my',
  '/docs/notifications',
  '/docs/reports',
  '/docs/search',
];

async function renderDocs(slug?: string[]) {
  const { default: DocsPage } = await import('../src/app/docs/[[...slug]]/page');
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

function sidebarHrefs(html: string) {
  const sidebar = html.match(/<nav[^>]*aria-label="Documentation"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  expect(sidebar).toBeDefined();
  return Array.from(sidebar!.matchAll(/<a[^>]*href="([^"]+)"/g), (match) => match[1]);
}

describe('documentation sidebar', () => {
  it.each([
    { page: 'index', slug: undefined },
    { page: 'section index', slug: ['get-started'] },
    { page: 'nested page', slug: ['get-started', 'overview'] },
  ])('lists the sorted documentation sections on the $page', async ({ slug }) => {
    const html = await renderDocs(slug);

    expect(sidebarHrefs(html)).toEqual(sectionHrefs);
  });
});

describe('documentation site navigation', () => {
  it('registers a Documentation link to /docs for all audiences', async () => {
    const items = await loadNavItems();

    expect(items).toContainEqual({
      href: '/docs',
      labelKey: 'nav.documentation',
      audience: 'all',
    });
  });

  it.each([
    { audience: 'signed-out users', signedIn: false, isAdmin: false },
    { audience: 'signed-in non-admins', signedIn: true, isAdmin: false },
    { audience: 'signed-in admins', signedIn: true, isAdmin: true },
  ])('shows the Documentation link to $audience', async ({ signedIn, isAdmin }) => {
    const items = await navItemsFor(signedIn, isAdmin);

    expect(items).toContainEqual({
      href: '/docs',
      labelKey: 'nav.documentation',
      audience: 'all',
    });
  });
});
