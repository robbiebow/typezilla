import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { BugStatus, Resolution, TRANSITIONS } from '../../../packages/shared/src/workflow/index';

const lifecyclePath = fileURLToPath(
  new URL('../../../docs/user/bugs/lifecycle.md', import.meta.url),
);

function readLifecycleDocument(): string {
  expect(
    existsSync(lifecyclePath),
    `Missing bug lifecycle documentation at ${lifecyclePath}. Create it with ## Statuses, ## Resolutions, and ## Allowed transitions tables.`,
  ).toBe(true);

  return readFileSync(lifecyclePath, 'utf8');
}

function parseTable(markdown: string, heading: string, header: string): string[][] {
  const section = markdown.split(/^## /m).find((part) => part.startsWith(`${heading}\n`));
  expect(section, `lifecycle.md must contain a ## ${heading} section`).toBeDefined();
  if (!section) throw new Error(`Missing ## ${heading} section`);

  const lines = section.split(/\r?\n/).slice(1);
  const tableStart = lines.findIndex((line) => line.trim().startsWith('|'));
  expect(tableStart, `## ${heading} must contain a Markdown table`).toBeGreaterThanOrEqual(0);

  const tableLines: string[] = [];
  for (const line of lines.slice(tableStart)) {
    if (!line.trim().startsWith('|')) break;
    tableLines.push(line.trim());
  }

  const cells = (line: string): string[] =>
    line
      .trim()
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim());

  expect(cells(tableLines[0]), `## ${heading} must use the header ${header}`).toEqual(
    cells(header),
  );
  expect(tableLines[1], `## ${heading} must have a Markdown separator row`).toMatch(
    /^\|(?:\s*:?-+:?\s*\|)+$/,
  );

  return tableLines.slice(2).map((line) =>
    line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim()),
  );
}

function sorted(values: readonly string[]): string[] {
  return [...values].sort();
}

describe('bug lifecycle documentation', () => {
  it('lists exactly the statuses defined by BugStatus', () => {
    const markdown = readLifecycleDocument();
    const rows = parseTable(markdown, 'Statuses', '| Status |');

    for (const row of rows) {
      expect(row, 'Each status row must contain exactly one status').toHaveLength(1);
    }

    expect(
      sorted(rows.map(([status]) => status)),
      'Documented statuses must have no unknown, missing, or duplicate BugStatus values',
    ).toEqual(sorted(Object.values(BugStatus)));
  });

  it('lists exactly the resolutions defined by Resolution', () => {
    const markdown = readLifecycleDocument();
    const rows = parseTable(markdown, 'Resolutions', '| Resolution |');

    for (const row of rows) {
      expect(row, 'Each resolution row must contain exactly one resolution').toHaveLength(1);
    }

    expect(
      sorted(rows.map(([resolution]) => resolution)),
      'Documented resolutions must have no unknown, missing, or duplicate Resolution values',
    ).toEqual(sorted(Object.values(Resolution)));
  });

  it('documents exactly the allowed transitions in TRANSITIONS', () => {
    const markdown = readLifecycleDocument();
    const rows = parseTable(markdown, 'Allowed transitions', '| From | To |');

    for (const row of rows) {
      expect(
        row,
        'Each transition row must contain exactly a from status and a to status',
      ).toHaveLength(2);
    }

    const documentedTransitions = rows.map(([from, to]) => `${from} -> ${to}`);
    const allowedTransitions = Object.entries(TRANSITIONS).flatMap(([from, targets]) =>
      targets.map((to) => `${from} -> ${to}`),
    );

    expect(
      sorted(documentedTransitions),
      'Documented transitions must have no disallowed, missing, or duplicate TRANSITIONS pairs',
    ).toEqual(sorted(allowedTransitions));
  });
});
