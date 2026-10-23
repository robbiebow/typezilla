import { describe, expect, it } from 'vitest';
import { bugsToCSV } from '../../src/search/csv';

describe('bugsToCSV', () => {
  it('writes the columns as the header row', () => {
    expect(bugsToCSV([], ['id', 'summary'])).toBe('id,summary');
  });

  it('returns only the header for empty bugs', () => {
    expect(bugsToCSV([], ['id'])).toBe('id');
  });

  it('joins rows with CRLF', () => {
    const out = bugsToCSV([{ id: 1 }, { id: 2 }], ['id']);
    expect(out).toBe('id\r\n1\r\n2');
  });

  it('quotes a field containing a comma', () => {
    expect(bugsToCSV([{ s: 'a,b' }], ['s'])).toBe('s\r\n"a,b"');
  });

  it('quotes a field containing a newline', () => {
    expect(bugsToCSV([{ s: 'a\nb' }], ['s'])).toBe('s\r\n"a\nb"');
  });

  it('quotes a field containing CRLF', () => {
    expect(bugsToCSV([{ s: 'a\r\nb' }], ['s'])).toBe('s\r\n"a\r\nb"');
  });

  it('quotes a field containing a quote and doubles the quote', () => {
    expect(bugsToCSV([{ s: 'say "hi"' }], ['s'])).toBe('s\r\n"say ""hi"""');
  });

  it('does not quote plain fields', () => {
    expect(bugsToCSV([{ s: 'plain text' }], ['s'])).toBe('s\r\nplain text');
  });

  it('renders null and undefined as empty fields', () => {
    expect(bugsToCSV([{ a: null, b: undefined, c: 'x' }], ['a', 'b', 'c'])).toBe('a,b,c\r\n,,x');
  });

  it('renders numbers as text', () => {
    expect(bugsToCSV([{ id: 42 }], ['id'])).toBe('id\r\n42');
  });

  it('emits only the listed columns, in the listed order', () => {
    const out = bugsToCSV([{ id: 1, summary: 's', status: 'NEW' }], ['status', 'id']);
    expect(out).toBe('status,id\r\nNEW,1');
  });
});
