/**
 * Contract (M4 Wave A task 1): `cell()` in src/search/csv.ts must apply the OWASP
 * CSV-injection rule on top of the existing RFC 4180 quoting — any value whose first
 * character is `=`, `+`, `-`, `@`, tab or CR is prefixed with `'` so spreadsheet apps
 * treat it as text. `cell()` is not exported, so these tests go through `bugsToCSV`.
 * False positives (e.g. a whiteboard literally starting with `-`) are accepted.
 */
import { describe, expect, it } from 'vitest';
import { bugsToCSV } from '../../src/search/csv';

describe('bugsToCSV CSV-injection escaping', () => {
  it("prefixes ' before a value starting with =", () => {
    expect(bugsToCSV([{ s: '=SUM(A1)' }], ['s'])).toBe("s\r\n'=SUM(A1)");
  });

  it("prefixes ' before a value starting with +", () => {
    expect(bugsToCSV([{ s: '+cmd|/C calc' }], ['s'])).toBe("s\r\n'+cmd|/C calc");
  });

  it("prefixes ' before a value starting with -", () => {
    expect(bugsToCSV([{ s: '-2+3+cmd' }], ['s'])).toBe("s\r\n'-2+3+cmd");
  });

  it("prefixes ' before a value starting with @", () => {
    expect(bugsToCSV([{ s: '@SUM(A1)' }], ['s'])).toBe("s\r\n'@SUM(A1)");
  });

  it("prefixes ' before a value starting with a tab", () => {
    expect(bugsToCSV([{ s: '\tfoo' }], ['s'])).toBe("s\r\n'\tfoo");
  });

  it("prefixes ' before a value starting with CR (still RFC-4180 quoted)", () => {
    expect(bugsToCSV([{ s: '\rfoo' }], ['s'])).toBe("s\r\n\"'\rfoo\"");
  });

  it('leaves safe values unchanged', () => {
    expect(bugsToCSV([{ s: 'plain text' }, { s: 'P2' }, { s: 'FIXED' }], ['s'])).toBe(
      's\r\nplain text\r\nP2\r\nFIXED',
    );
  });

  it('leaves numbers unchanged', () => {
    expect(bugsToCSV([{ id: 42 }], ['id'])).toBe('id\r\n42');
  });

  it('still quotes commas, quotes and newlines without adding an apostrophe', () => {
    expect(bugsToCSV([{ s: 'a,b' }], ['s'])).toBe('s\r\n"a,b"');
    expect(bugsToCSV([{ s: 'say "hi"' }], ['s'])).toBe('s\r\n"say ""hi"""');
    expect(bugsToCSV([{ s: 'a\nb' }], ['s'])).toBe('s\r\n"a\nb"');
  });

  it('escapes only the leading character, not embedded ones', () => {
    expect(bugsToCSV([{ s: 'a=b+c' }], ['s'])).toBe('s\r\na=b+c');
  });
});
