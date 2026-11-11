/** M4 task 19: documentation checks for CSV export, reports and whining (light substring
 * assertions, not the whole text — the same pattern as test/unit/import/docs.test.ts). */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const README = fileURLToPath(new URL('../../../../../README.md', import.meta.url));

const text = (): string => readFileSync(README, 'utf8');

/** A README window around the first match of `pattern` (or '' when absent), so a fact can
 * be asserted next to the concept it belongs to instead of anywhere in the file. */
const around = (pattern: RegExp): string => {
  const t = text();
  const match = pattern.exec(t);
  if (!match) return '';
  return t.slice(Math.max(0, match.index - 150), match.index + 350);
};

describe('README CSV export', () => {
  it('documents the CSV route', () => {
    expect(text()).toMatch(/GET \/rest\/bug\.csv/);
  });

  it('documents the CSV-injection escaping rule', () => {
    const section = around(/csv injection/i);
    expect(section).not.toBe('');
    for (const ch of ['=', '+', '-', '@']) {
      expect(section).toContain(ch);
    }
    expect(section).toMatch(/'/); // escaped by prefixing a single quote
  });

  it('documents the row cap and truncation', () => {
    expect(text()).toMatch(/10[,.]?000/);
    expect(text()).toMatch(/X-Truncated-At/);
  });
});

describe('README reports', () => {
  it('documents the report endpoint with grouped counts', () => {
    expect(text()).toMatch(/GET \/rest\/report/);
    expect(text()).toMatch(/group(ed)?[- ]by/i);
  });

  it('documents the /reports page', () => {
    expect(text()).toContain('/reports');
  });
});

describe('README whining', () => {
  it('documents the whine routes and the /whines page', () => {
    expect(text()).toMatch(/\/rest\/whine/);
    expect(text()).toContain('/whines');
  });

  it('documents the UTC-only cadence', () => {
    const section = around(/cadence/i);
    expect(section).not.toBe('');
    expect(section).toMatch(/UTC/);
    expect(text()).toContain('hourUtc');
  });

  it('documents the WHINE_ENABLED scheduler switch', () => {
    expect(text()).toContain('WHINE_ENABLED');
  });

  it('documents the WEB_URL link base', () => {
    expect(text()).toContain('WEB_URL');
  });

  it('documents the per-user opt-out', () => {
    expect(text()).toMatch(/opt[- ]?out/i);
  });
});
