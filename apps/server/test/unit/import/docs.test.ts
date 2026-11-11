/** M2 task 36: documentation checks (light substring assertions, not the whole text). */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const README = fileURLToPath(new URL('../../../../../README.md', import.meta.url));
const FIXTURE_README = fileURLToPath(new URL('../../fixtures/bugzilla5/README.md', import.meta.url));

const section = (): string => {
  const text = readFileSync(README, 'utf8');
  const start = text.search(/^##\s+Importing from Bugzilla\s*$/m);
  if (start < 0) return '';
  const rest = text.slice(start + 1);
  const next = rest.search(/^##\s/m);
  return next < 0 ? rest : rest.slice(0, next);
};

describe('README "Importing from Bugzilla"', () => {
  it('has an "Importing from Bugzilla" section', () => {
    expect(section()).not.toBe('');
  });

  it('shows the import command', () => {
    expect(section()).toMatch(/pnpm --filter @typezilla\/server import\s+--source/);
  });

  it.each([
    '--source', '--dry-run', '--report', '--source-charset', '--insider-group',
    '--allow-unmapped-bug-groups', '--batch-size',
  ])('documents the %s flag', (flag) => {
    expect(section()).toContain(flag);
  });

  it('documents the cf_* warning', () => {
    expect(section()).toMatch(/cf_\*/);
    expect(section()).toContain('CF_FIELD_IGNORED');
  });

  it('documents the bug_group_map caveat', () => {
    expect(section()).toContain('bug_group_map');
  });

  it('documents restoring a dump into a scratch database', () => {
    expect(section()).toMatch(/dump/i);
    expect(section()).toMatch(/restore/i);
  });

  it('says imported users cannot log in until they reset their password or activate', () => {
    expect(section()).toMatch(/imported users/i);
    expect(section()).toMatch(/reset|activat/i);
  });

  it('documents the exit codes', () => {
    expect(section()).toMatch(/exit code/i);
  });
});

describe('fixture README', () => {
  it('exists next to schema.sql and data.sql', () => {
    expect(existsSync(FIXTURE_README)).toBe(true);
  });

  it('mentions schema.sql, data.sql and UPDATE_GOLDEN', () => {
    const text = existsSync(FIXTURE_README) ? readFileSync(FIXTURE_README, 'utf8') : '';

    expect(text).toContain('schema.sql');
    expect(text).toContain('data.sql');
    expect(text).toContain('UPDATE_GOLDEN');
  });

  it('names the Bugzilla version the fixture mirrors', () => {
    const text = existsSync(FIXTURE_README) ? readFileSync(FIXTURE_README, 'utf8') : '';

    expect(text).toMatch(/Bugzilla 5\.[02]/);
  });
});
