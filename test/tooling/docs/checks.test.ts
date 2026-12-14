import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkInternalLinks, checkUiRouteLinks, lintMarkdown } from './checks';

function readFixture(name: string): { content: string; filePath: string } {
  const filePath = fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
  return { content: readFileSync(filePath, 'utf8'), filePath };
}

describe('lintMarkdown', () => {
  it('returns no violations for Markdown that follows the configured Google-style rules', () => {
    // Arrange
    const { content, filePath } = readFixture('clean.md');

    // Act
    const violations = lintMarkdown(content, filePath);

    // Assert
    expect(violations).toEqual([]);
  });

  it('reports a fenced code block that has no language', () => {
    // Arrange
    const { content, filePath } = readFixture('missing-code-language.md');

    // Act
    const violations = lintMarkdown(content, filePath);

    // Assert
    expect(violations).toEqual([expect.objectContaining({ filePath, line: 3, rule: 'MD040' })]);
  });

  it('reports more than one H1 in a document', () => {
    // Arrange
    const { content, filePath } = readFixture('multiple-h1.md');

    // Act
    const violations = lintMarkdown(content, filePath);

    // Assert
    expect(violations).toEqual([expect.objectContaining({ filePath, line: 3, rule: 'MD025' })]);
  });

  it('reports a document without an H1', () => {
    // Arrange
    const { content, filePath } = readFixture('missing-h1.md');

    // Act
    const violations = lintMarkdown(content, filePath);

    // Assert
    expect(violations).toEqual([expect.objectContaining({ filePath, line: 1, rule: 'MD041' })]);
  });

  it('reports a document whose first content is not an H1', () => {
    // Arrange
    const { content, filePath } = readFixture('prose-before-h1.md');

    // Act
    const violations = lintMarkdown(content, filePath);

    // Assert
    expect(violations).toEqual([expect.objectContaining({ filePath, line: 1, rule: 'MD041' })]);
  });
});

describe('checkInternalLinks', () => {
  it('returns no violations when relative Markdown links resolve to existing files', () => {
    // Arrange
    const { content, filePath } = readFixture('links/valid.md');

    // Act
    const violations = checkInternalLinks(content, filePath);

    // Assert
    expect(violations).toEqual([]);
  });

  it('reports a relative Markdown link whose target file does not exist', () => {
    // Arrange
    const { content, filePath } = readFixture('links/broken.md');

    // Act
    const violations = checkInternalLinks(content, filePath);

    // Assert
    expect(violations).toEqual([
      expect.objectContaining({ filePath, line: 3, target: './missing.md' }),
    ]);
  });

  it('does not report external Markdown links as internal files', () => {
    // Arrange
    const filePath = fileURLToPath(new URL('./fixtures/links/valid.md', import.meta.url));
    const content = '# External resources\n\n[Google](https://developers.google.com/style)\n';

    // Act
    const violations = checkInternalLinks(content, filePath);

    // Assert
    expect(violations).toEqual([]);
  });

  it('skips root-relative UI routes while reporting a broken relative link', () => {
    // Arrange
    const filePath = fileURLToPath(new URL('./fixtures/links/valid.md', import.meta.url));
    const content = '# Mixed links\n\n[Register](/register)\n\n[Missing](./missing.md)\n';

    // Act
    const violations = checkInternalLinks(content, filePath);

    // Assert
    expect(violations).toEqual([
      expect.objectContaining({ filePath, line: 5, target: './missing.md' }),
    ]);
  });
});

describe('checkUiRouteLinks', () => {
  it('returns no violations for a Markdown link to an existing static UI route', () => {
    // Arrange
    const filePath = fileURLToPath(new URL('./fixtures/routes.md', import.meta.url));
    const content = '# Routes\n\n[Log in](/login)\n';

    // Act
    const violations = checkUiRouteLinks(content, filePath);

    // Assert
    expect(violations).toEqual([]);
  });

  it('matches a concrete UI route against a dynamic page segment', () => {
    // Arrange
    const filePath = fileURLToPath(new URL('./fixtures/routes.md', import.meta.url));
    const content = '# Routes\n\n[Bug 42](/bugs/42)\n';

    // Act
    const violations = checkUiRouteLinks(content, filePath);

    // Assert
    expect(violations).toEqual([]);
  });

  it('prefers an exact static route over a dynamic sibling at an earlier path segment', () => {
    // Arrange: both bugs/[id]/page.tsx and bugs/new/template/page.tsx exist.
    const filePath = fileURLToPath(new URL('./fixtures/routes.md', import.meta.url));
    const content = '# Routes\n\n[Bug template](/bugs/new/template)\n';

    // Act
    const violations = checkUiRouteLinks(content, filePath);

    // Assert
    expect(violations).toEqual([]);
  });

  it('reports a Markdown link to a UI route that has no page', () => {
    // Arrange
    const filePath = fileURLToPath(new URL('./fixtures/routes.md', import.meta.url));
    const content = '# Routes\n\n[Missing page](/this-route-does-not-exist)\n';

    // Act
    const violations = checkUiRouteLinks(content, filePath);

    // Assert
    expect(violations).toEqual([
      expect.objectContaining({ filePath, line: 3, target: '/this-route-does-not-exist' }),
    ]);
  });
});

describe('user documentation entry point', () => {
  it('recursively checks every user document and identifies each file with violations', () => {
    // Arrange
    const docsRoot = fileURLToPath(new URL('../../../docs/user', import.meta.url));
    const markdownFiles = (directory: string): string[] =>
      readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) return markdownFiles(entryPath);
        return entry.isFile() && entry.name.endsWith('.md') ? [entryPath] : [];
      });
    const documentPaths = markdownFiles(docsRoot).sort();

    // Act
    const violationsByFile = documentPaths.map((filePath) => {
      const content = readFileSync(filePath, 'utf8');
      return {
        filePath,
        violations: [
          ...lintMarkdown(content, filePath),
          ...checkInternalLinks(content, filePath),
          ...checkUiRouteLinks(content, filePath),
        ],
      };
    });

    // Assert
    const relativePaths = documentPaths.map((filePath) => path.relative(docsRoot, filePath));
    for (const required of [
      'bugs/lifecycle.md',
      'get-started/create-account.md',
      'get-started/first-bug.md',
      'get-started/overview.md',
      'index.md',
    ]) {
      expect(relativePaths, `docs/user must contain ${required}`).toContain(required);
    }
    for (const { filePath, violations } of violationsByFile) {
      expect(
        violations,
        `${path.relative(docsRoot, filePath)} must pass all documentation checks`,
      ).toEqual([]);
    }
  });
});
