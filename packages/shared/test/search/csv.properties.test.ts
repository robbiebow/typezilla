import fc from 'fast-check';
import { describe, it } from 'vitest';
import { bugsToCSV } from '../../src/search/csv';
import { expect } from 'vitest';

/** Minimal RFC 4180 parser (test helper): CRLF-separated records, quoted fields, "" escapes. */
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let i = 0;
  let quoted = false;
  while (i < text.length) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 2;
        continue;
      }
      if (ch === '"') {
        quoted = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }
    if (ch === '"' && field === '') {
      quoted = true;
      i++;
      continue;
    }
    if (ch === ',') {
      row.push(field);
      field = '';
      i++;
      continue;
    }
    if (ch === '\r' && text[i + 1] === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 2;
      continue;
    }
    field += ch;
    i++;
  }
  row.push(field);
  rows.push(row);
  return rows;
}

// M4 (OWASP CSV-injection guard): values starting with =, +, -, @, tab or CR get a `'`
// prefix in the output, so they no longer round-trip byte-exactly. The guard itself is
// unit-tested in csvInjection.test.ts; this property excludes its domain and keeps
// asserting RFC 4180 quoting correctness for everything else.
const dangerousLead = /^[=+\-@\t\r]/;

const safeCell = (s: string) => !dangerousLead.test(s);

const cell = fc.oneof(
  fc.string().filter(safeCell),
  fc.stringMatching(/^[a-z,"\n ]{0,12}$/),
  fc.constantFrom(',', '"', '\n', 'a,"b"\r\nc', ' '),
);

describe('bugsToCSV round trip', () => {
  it('recovers arbitrary string cells through an RFC 4180 parser', () => {
    fc.assert(
      fc.property(
        fc.array(fc.array(cell, { minLength: 2, maxLength: 3 }), { minLength: 1, maxLength: 5 }),
        (rows) => {
          const cols = ['c0', 'c1'];
          const bugs = rows.map((r) => ({ c0: r[0], c1: r[1] }));
          const parsed = parseCSV(bugsToCSV(bugs, cols));
          expect(parsed[0]).toEqual(cols);
          expect(parsed.slice(1)).toEqual(rows.map((r) => [r[0], r[1]]));
        },
      ),
    );
  });
});
