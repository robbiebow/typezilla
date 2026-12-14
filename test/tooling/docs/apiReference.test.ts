import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { OPERATORS } from '../../../packages/shared/src/search/booleanChart';
import { NOTIFICATION_EVENTS } from '../../../packages/shared/src/schemas/notification';
import { validateParameterValue } from '../../../packages/shared/src/params/registry';

process.env.NODE_ENV = 'test';
const { buildApp } = await import('../../../apps/server/src/app');

const apiDocsPath = fileURLToPath(new URL('../../../docs/user/api/', import.meta.url));
const httpMethods = new Set([
  'CONNECT',
  'DELETE',
  'GET',
  'HEAD',
  'OPTIONS',
  'PATCH',
  'POST',
  'PUT',
  'TRACE',
]);

type DocumentedEndpoint = {
  method: string;
  path: string;
  file: string;
  line: number;
  row: number;
};

function cells(line: string): string[] {
  return line
    .trim()
    .slice(1, -1)
    .split('|')
    .map((cell) => cell.trim());
}

function parseEndpointsSection(
  file: string,
  lines: string[],
  headingIndex: number,
): DocumentedEndpoint[] {
  const nextHeading = lines.findIndex((line, index) => index > headingIndex && /^##\s/.test(line));
  const sectionEnd = nextHeading === -1 ? lines.length : nextHeading;
  const relativeTableStart = lines.findIndex(
    (line, index) => index > headingIndex && index < sectionEnd && line.trim().startsWith('|'),
  );
  const location = `${file}:${headingIndex + 1}`;
  expect(
    relativeTableStart,
    `${location}: ## Endpoints must contain a Markdown table`,
  ).toBeGreaterThanOrEqual(0);

  const tableLines: { text: string; line: number }[] = [];
  for (let index = relativeTableStart; index < sectionEnd; index += 1) {
    const text = lines[index].trim();
    if (!text.startsWith('|')) break;
    tableLines.push({ text, line: index + 1 });
  }

  const header = tableLines[0];
  expect(header, `${location}: ## Endpoints must have a header row`).toBeDefined();
  expect(
    cells(header.text),
    `${file}:${header.line}: endpoint table header must be | Method | Path | Description |`,
  ).toEqual(['Method', 'Path', 'Description']);

  const separator = tableLines[1];
  expect(separator, `${location}: ## Endpoints must have a Markdown separator row`).toBeDefined();
  expect(
    separator.text,
    `${file}:${separator.line}: endpoint table separator must contain exactly three columns`,
  ).toMatch(/^\|(?:\s*:?-+:?\s*\|){3}$/);

  return tableLines.slice(2).map(({ text, line }, index) => {
    const row = index + 1;
    const values = cells(text);
    expect(
      values,
      `${file}:${line}, row ${row}: endpoint rows must be | METHOD | /path | description |`,
    ).toHaveLength(3);

    const [method, path] = values;
    expect(
      httpMethods.has(method),
      `${file}:${line}, row ${row}: method "${method}" must be an uppercase HTTP verb`,
    ).toBe(true);
    expect(
      path.startsWith('/'),
      `${file}:${line}, row ${row}: path "${path}" must start with /`,
    ).toBe(true);

    return { method, path, file, line, row };
  });
}

function readDocumentedEndpoints(): DocumentedEndpoint[] {
  expect(
    existsSync(apiDocsPath),
    `Missing ${apiDocsPath}. Create the API reference with docs/user/api/*.md pages and ## Endpoints tables.`,
  ).toBe(true);
  if (!existsSync(apiDocsPath)) throw new Error('Create the API reference at docs/user/api/.');

  const files = readdirSync(apiDocsPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => join(apiDocsPath, entry.name))
    .sort();

  return files.flatMap((file) => {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    return lines.flatMap((line, index) =>
      line.trim() === '## Endpoints' ? parseEndpointsSection(file, lines, index) : [],
    );
  });
}

describe('M4 API reference endpoint invariants', () => {
  const app = buildApp();
  const runtimeRoutes = new Set<string>();

  beforeAll(async () => {
    app.addHook('onRoute', (route) => {
      const methods = Array.isArray(route.method) ? route.method : [route.method];
      for (const method of methods) {
        if (method && method !== 'HEAD') runtimeRoutes.add(`${method} ${route.url}`);
      }
    });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('parses method and path pairs from endpoint tables while ignoring other tables', () => {
    const endpoints = readDocumentedEndpoints();

    expect(
      endpoints.length,
      'The API reference must document at least one endpoint in a ## Endpoints table',
    ).toBeGreaterThan(0);
    for (const endpoint of endpoints) {
      expect(endpoint).toMatchObject({ method: expect.any(String), path: expect.any(String) });
    }
  });

  it('documents only endpoints present in the runtime route set', () => {
    const endpoints = readDocumentedEndpoints();

    for (const endpoint of endpoints) {
      expect(
        runtimeRoutes.has(`${endpoint.method} ${endpoint.path}`),
        `${endpoint.file}:${endpoint.line}, row ${endpoint.row}: undocumented runtime route ${endpoint.method} ${endpoint.path}`,
      ).toBe(true);
    }
  });

  it('uses uppercase HTTP methods and absolute paths in every endpoint row', () => {
    const endpoints = readDocumentedEndpoints();

    for (const endpoint of endpoints) {
      expect(
        httpMethods.has(endpoint.method),
        `${endpoint.file}:${endpoint.line}, row ${endpoint.row}: invalid method ${endpoint.method}`,
      ).toBe(true);
      expect(
        endpoint.path.startsWith('/'),
        `${endpoint.file}:${endpoint.line}, row ${endpoint.row}: path must start with /`,
      ).toBe(true);
    }
  });

  it('requires the six API reference pages to exist', () => {
    for (const page of [
      'index.md',
      'rest-bugs.md',
      'rest-searches.md',
      'rest-users.md',
      'rest-misc.md',
      'rpc.md',
    ]) {
      expect(existsSync(join(apiDocsPath, page)), `docs/user/api must contain ${page}`).toBe(true);
    }
  });
});

describe('M4 API reference sample invariants', () => {
  it('uses only chart operators the boolean chart schema accepts', () => {
    const files = readdirSync(apiDocsPath)
      .filter((name) => name.endsWith('.md'))
      .map((name) => join(apiDocsPath, name));
    const validOperators = new Set<string>(OPERATORS);
    const seen: { operator: string; location: string }[] = [];

    const collectOperators = (text: string, location: string) => {
      for (const match of text.matchAll(/"operator"\s*:\s*"(\w+)"/g)) {
        seen.push({ operator: match[1], location });
      }
    };
    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      collectOperators(content, file);
      // URL-encoded chart query parameters must also decode to charts with
      // valid operators; they cannot silently diverge from decoded examples.
      for (const match of content.matchAll(/chart=([^&'"\s]+)/g)) {
        try {
          collectOperators(decodeURIComponent(match[1]), file);
        } catch {
          // Malformed encodings are a content problem, not a crash here.
        }
      }
    }
    expect(seen.length, 'API samples must include at least one chart operator').toBeGreaterThan(0);
    for (const { operator, location } of seen) {
      expect(
        validOperators.has(operator),
        `${location}: sample chart operator "${operator}" is not accepted by booleanChartSchema`,
      ).toBe(true);
    }
  });

  it('uses only notification events the schema accepts in preference samples', () => {
    const file = join(apiDocsPath, 'rest-users.md');
    const content = readFileSync(file, 'utf8');
    // Preference samples are the fenced json blocks whose top-level keys are
    // event names; validate every quoted key that appears inside them.
    const preferenceSection = content
      .split(/^## /m)
      .find((part) => part.startsWith('Notification preferences'));
    expect(
      preferenceSection,
      'rest-users.md must have a ## Notification preferences section',
    ).toBeDefined();
    const fences = [...(preferenceSection ?? '').matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map(
      (m) => m[1],
    );
    expect(
      fences.length,
      'Notification preferences section must contain a json sample',
    ).toBeGreaterThan(0);
    const events = new Set<string>(NOTIFICATION_EVENTS);
    let foundEventSamples = 0;
    for (const fence of fences) {
      for (const match of fence.matchAll(/"event"\s*:\s*"(\w+)"/g)) {
        foundEventSamples += 1;
        expect(
          events.has(match[1]),
          `rest-users.md notification sample: event "${match[1]}" is not a NOTIFICATION_EVENTS value`,
        ).toBe(true);
      }
      for (const match of fence.matchAll(/"([A-Z][A-Z_]+)"\s*:/g)) {
        foundEventSamples += 1;
        expect(
          events.has(match[1]),
          `rest-users.md notification sample: "${match[1]}" is not a NOTIFICATION_EVENTS value`,
        ).toBe(true);
      }
    }
    expect(
      foundEventSamples,
      'Notification preferences samples must exercise at least one event value',
    ).toBeGreaterThan(0);
  });

  it('uses numeric relationship:event keys in email matrix samples', () => {
    const file = join(apiDocsPath, 'rest-users.md');
    const content = readFileSync(file, 'utf8');
    const matrixSection = content.split(/^## /m).find((part) => part.startsWith('Email matrix'));
    expect(matrixSection, 'rest-users.md must have an ## Email matrix section').toBeDefined();
    const fences = [...(matrixSection ?? '').matchAll(/```[a-z]*\n([\s\S]*?)```/g)].map(
      (m) => m[1],
    );
    expect(fences.length, 'Email matrix section must contain a json sample').toBeGreaterThan(0);
    let foundCellKeys = 0;
    for (const fence of fences) {
      // Cell keys carry a colon ("<relationship>:<event>"); wrapper keys like
      // "cells" do not and are ignored.
      for (const match of fence.matchAll(/"([^"]*:[^"]*)"\s*:/g)) {
        const key = match[1];
        foundCellKeys += 1;
        expect(
          /^\d+:\d+$/.test(key),
          `rest-users.md email matrix sample: key "${key}" must be numeric <relationship>:<event>`,
        ).toBe(true);
      }
    }
    expect(
      foundCellKeys,
      'Email matrix samples must exercise at least one cell key',
    ).toBeGreaterThan(0);
  });

  it('writes param values the params registry accepts in PUT param samples', () => {
    const files = readdirSync(apiDocsPath)
      .filter((name) => name.endsWith('.md'))
      .map((name) => join(apiDocsPath, name));
    const samples: { name: string; value: string; file: string }[] = [];

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      for (const match of content.matchAll(
        /-d '\{"value":\s*"([^"]*)"\}'\s*\\?\n?\s*https:\/\/[^\s]*\/rest\/param\/([\w.]+)/g,
      )) {
        samples.push({ value: match[1], name: match[2], file });
      }
    }
    expect(
      samples.length,
      'API samples must include at least one PUT /rest/param/:name request',
    ).toBeGreaterThan(0);
    for (const { name, value, file } of samples) {
      const result = validateParameterValue(name, value);
      expect(
        result.ok,
        `${file}: sample value "${value}" for param "${name}" is rejected by the registry`,
      ).toBe(true);
    }
  });
});
