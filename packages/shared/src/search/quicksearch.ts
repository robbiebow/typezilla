import type { ChartField } from './booleanChart';

export type SearchClause = { field: ChartField; value: string };

const FIELDS: readonly ChartField[] = [
  'summary',
  'assignee',
  'product',
  'component',
  'status',
  'severity',
  'priority',
];
const isField = (s: string): s is ChartField => (FIELDS as readonly string[]).includes(s);

// field:"quoted" | "quoted" | non-space run
const TOKEN = /(\w+):"([^"]*)"|"([^"]*)"|\S+/g;

/** Parses Bugzilla-style quicksearch input into AND-combined clauses. */
export function parseQuickSearch(input: string): SearchClause[] {
  const clauses: SearchClause[] = [];
  for (const m of input.matchAll(TOKEN)) {
    const [token, quotedField, quotedValue, phrase] = m;
    if (quotedField !== undefined) {
      const field = quotedField.toLowerCase();
      if (isField(field)) {
        if (quotedValue) clauses.push({ field, value: quotedValue });
      } else clauses.push({ field: 'summary', value: token });
    } else if (phrase !== undefined) {
      if (phrase) clauses.push({ field: 'summary', value: phrase });
    } else {
      const i = token.indexOf(':');
      const field = i > 0 ? token.slice(0, i).toLowerCase() : '';
      if (isField(field)) {
        const value = token.slice(i + 1);
        if (value) clauses.push({ field, value });
      } else clauses.push({ field: 'summary', value: token });
    }
  }
  return clauses;
}
