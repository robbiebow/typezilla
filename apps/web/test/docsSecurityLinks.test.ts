import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { renderToReadableStream } from 'react-dom/server';
import type { ReactNode } from 'react';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { notFound } from 'next/navigation';

import DocsPage, { rewriteLinks } from '../src/app/docs/[[...slug]]/page';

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

const repoRoot = path.resolve(__dirname, '..', '..', '..');
const docsUser = path.join(repoRoot, 'docs', 'user');
const symlinkPath = path.join(docsUser, 'api', '__symlink-escape.md');
const targetOutside = path.join(repoRoot, 'README.md');

describe('docs route containment', () => {
  it('rejects a symlinked page that escapes docs/user', async () => {
    fs.symlinkSync(targetOutside, symlinkPath);
    try {
      await expect(renderDocs(['api', '__symlink-escape'])).rejects.toThrow('NEXT_NOT_FOUND');
    } finally {
      fs.rmSync(symlinkPath, { force: true });
    }
  });
});

afterAll(() => {
  fs.rmSync(symlinkPath, { force: true });
});

describe('out-of-tree relative links', () => {
  it('renders links resolving outside docs/user as plain text without an href', async () => {
    const html = await renderDocs(['api', 'rpc']);

    expect(html).not.toContain('href="../../parity/bugzilla-5.2-webservices.md"');
    expect(html).not.toMatch(/href="[^"]*parity\/bugzilla-5\.2-webservices\.md/);
    expect(html).toContain('parity reference');
  });
});

describe('query-bearing .md links', () => {
  it('rewrites the pathname and preserves query and fragment', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-links-'));
    fs.writeFileSync(path.join(tmp, 'guide.md'), '# guide\n');
    try {
      const html = rewriteLinks('<a href="guide.md?mode=print#sec">guide</a>', tmp, tmp);
      expect(html).toBe('<a href="/docs/guide?mode=print#sec">guide</a>');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
