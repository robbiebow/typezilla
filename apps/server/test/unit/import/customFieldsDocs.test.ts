/**
 * M3 Wave C2, task 27 (doc check): the README documents custom fields.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const readme = readFileSync(fileURLToPath(new URL('../../../../../README.md', import.meta.url)), 'utf8');

describe('README custom-fields documentation', () => {
  it('has a Custom fields section', () => {
    expect(readme).toMatch(/## Custom fields/);
  });

  it('documents the five types', () => {
    const section = readme.split(/## Custom fields/)[1]!.split(/\n## /)[0]!;
    for (const t of ['text', 'select', 'multi-select', 'date', 'boolean']) {
      expect(section).toMatch(new RegExp(t, 'i'));
    }
  });

  it('documents required-on-create semantics', () => {
    const section = readme.split(/## Custom fields/)[1]!.split(/\n## /)[0]!;
    expect(section).toMatch(/required/i);
    expect(section).toMatch(/create/i);
  });

  it('documents search by cf_ names', () => {
    const section = readme.split(/## Custom fields/)[1]!.split(/\n## /)[0]!;
    expect(section).toMatch(/cf_/);
    expect(section).toMatch(/search/i);
  });

  it('documents the importer mapping and its inference limits', () => {
    const section = readme.split(/## Custom fields/)[1]!.split(/\n## /)[0]!;
    expect(section).toMatch(/import/i);
    expect(section).toMatch(/infer/i);
  });
});
