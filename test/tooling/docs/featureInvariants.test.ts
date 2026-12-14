import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { createWhineBody } from '../../../apps/server/src/routes/rest';
import { savedSearchVisibilityWhere } from '../../../apps/server/src/repositories/savedSearchRepository';
import { PARAM_PANELS } from '../../../packages/shared/src/params/registry';
import { CUSTOM_FIELD_TYPES } from '../../../packages/shared/src/schemas/customFields';
import { NOTIFICATION_EVENTS } from '../../../packages/shared/src/schemas/notification';
import { GROUP_CONTROLS } from '../../../packages/shared/src/schemas/product';

const savedSearchesPath = fileURLToPath(
  new URL('../../../docs/user/search/saved.md', import.meta.url),
);
const whinesPath = fileURLToPath(
  new URL('../../../docs/user/notifications/whines.md', import.meta.url),
);
const emailPrefsPath = fileURLToPath(
  new URL('../../../docs/user/notifications/email-prefs.md', import.meta.url),
);
const paramsPath = fileURLToPath(new URL('../../../docs/user/admin/params.md', import.meta.url));
const customFieldsPath = fileURLToPath(
  new URL('../../../docs/user/admin/custom-fields.md', import.meta.url),
);
const productGroupsPath = fileURLToPath(
  new URL('../../../docs/user/admin/product-groups.md', import.meta.url),
);

function readDocument(path: string, heading: string): string {
  expect(
    existsSync(path),
    `Missing documentation at ${path}. Create it with a ## ${heading} table.`,
  ).toBe(true);

  return readFileSync(path, 'utf8');
}

function parseSingleColumnTable(markdown: string, heading: string, column: string): string[] {
  const section = markdown.split(/^## /m).find((part) => part.startsWith(`${heading}\n`));
  expect(section, `Document must contain a ## ${heading} section`).toBeDefined();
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

  expect(tableLines[0], `## ${heading} must have a header row`).toBeDefined();
  expect(cells(tableLines[0]), `## ${heading} must use the header | ${column} |`).toEqual([column]);
  expect(tableLines[1], `## ${heading} must have a Markdown separator row`).toMatch(
    /^\|(?:\s*:?-+:?\s*\|)+$/,
  );

  return tableLines.slice(2).map((line) => {
    const row = cells(line);
    expect(row, `Each ## ${heading} row must contain exactly one ${column}`).toHaveLength(1);
    return row[0];
  });
}

function sorted(values: readonly string[]): string[] {
  return [...values].sort();
}

function codeDefinedSavedSearchSharingOptions(): string[] {
  // Inspect the real runtime visibility clause, not the repository source text,
  // so the invariant survives formatting and refactoring.
  const where = savedSearchVisibilityWhere(1, []);
  const optionByAccessField: Record<string, string> = {
    userId: 'private',
    isShared: 'global',
    shares: 'group',
  };
  return where.OR.map((clause) => Object.keys(clause)[0]).map((field) => {
    const option = optionByAccessField[field];
    expect(option, `Unsupported saved-search visibility field in code: ${field}`).toBeDefined();
    return option;
  });
}

function codeDefinedWhineFields(): string[] {
  // createWhineBody is the zod schema the whine routes validate against; its
  // shape is the authoritative field set, read at runtime.
  return Object.keys(createWhineBody.shape);
}

describe('M3 admin documentation invariants', () => {
  it('documents exactly the admin parameter panels defined by PARAM_PANELS', () => {
    const markdown = readDocument(paramsPath, 'Panels');
    const documentedPanels = parseSingleColumnTable(markdown, 'Panels', 'Panel');

    expect(
      sorted(documentedPanels),
      'Documented admin panels must have no unknown, missing, or duplicate PARAM_PANELS values',
    ).toEqual(sorted(PARAM_PANELS));
  });

  it('documents exactly the custom field types defined by CUSTOM_FIELD_TYPES', () => {
    const markdown = readDocument(customFieldsPath, 'Field types');
    const documentedTypes = parseSingleColumnTable(markdown, 'Field types', 'Field type');

    expect(
      sorted(documentedTypes),
      'Documented custom field types must have no unknown, missing, or duplicate CUSTOM_FIELD_TYPES values',
    ).toEqual(sorted(CUSTOM_FIELD_TYPES));
  });

  it('documents exactly the product group control values defined by GROUP_CONTROLS', () => {
    const markdown = readDocument(productGroupsPath, 'Control values');
    const documentedControls = parseSingleColumnTable(markdown, 'Control values', 'Control value');

    expect(
      sorted(documentedControls),
      'Documented group controls must have no unknown, missing, or duplicate GROUP_CONTROLS values',
    ).toEqual(sorted(GROUP_CONTROLS));
  });
});

describe('M2 feature documentation invariants', () => {
  it('documents exactly the saved-search sharing options defined by the server', () => {
    const markdown = readDocument(savedSearchesPath, 'Sharing options');
    const documentedOptions = parseSingleColumnTable(markdown, 'Sharing options', 'Option');
    const supportedOptions = codeDefinedSavedSearchSharingOptions();

    expect(
      sorted(documentedOptions),
      'Documented sharing options must have no unknown, missing, or duplicate server options',
    ).toEqual(sorted(supportedOptions));
  });

  it('documents exactly the whine schedule and mail fields accepted by createWhineBody', () => {
    const markdown = readDocument(whinesPath, 'Schedule and mail fields');
    const documentedFields = parseSingleColumnTable(markdown, 'Schedule and mail fields', 'Field');
    const supportedFields = codeDefinedWhineFields();

    expect(
      sorted(documentedFields),
      'Documented whine fields must have no unknown, missing, or duplicate createWhineBody fields',
    ).toEqual(sorted(supportedFields));
  });

  it('documents exactly the email notification options defined by NOTIFICATION_EVENTS', () => {
    const markdown = readDocument(emailPrefsPath, 'Notification options');
    const documentedOptions = parseSingleColumnTable(markdown, 'Notification options', 'Option');

    expect(
      sorted(documentedOptions),
      'Documented email options must have no unknown, missing, or duplicate NOTIFICATION_EVENTS values',
    ).toEqual(sorted(NOTIFICATION_EVENTS));
  });
});
