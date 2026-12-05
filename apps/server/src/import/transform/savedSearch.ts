import { foldEmail } from './email';
import { mapStatus, type Warn } from './workflow';

export interface NamedQueryRow {
  id: number;
  userid: number;
  name: string;
  query: string;
}

interface Condition {
  field: string;
  operator: string;
  value: string;
}

const IGNORED = new Set([
  'query_format',
  'order',
  'columnlist',
  'list_id',
  'short_desc_type',
  'status_whiteboard_type',
]);

const FIELDS: Record<
  string,
  { field: string; operator: string; map?: (v: string, id: number) => string }
> = {
  bug_status: {
    field: 'status',
    operator: 'equals',
    map: (v, id) => mapStatus(v, { entity: 'savedSearch', sourceId: id }),
  },
  product: { field: 'product', operator: 'equals' },
  component: { field: 'component', operator: 'equals' },
  bug_severity: { field: 'severity', operator: 'equals' },
  priority: { field: 'priority', operator: 'equals' },
  resolution: { field: 'resolution', operator: 'equals' },
  short_desc: { field: 'summary', operator: 'contains' },
  status_whiteboard: { field: 'whiteboard', operator: 'contains' },
};

export function convertSavedSearch(
  row: NamedQueryRow,
  lookups: { userEmail(id: number): string | null },
  warn?: Warn,
) {
  const email = lookups.userEmail(row.userid);
  const base = {
    sourceId: row.id,
    name: row.name,
    ownerEmail: email === null ? null : foldEmail(email),
  };
  const groups = new Map<string, Condition[]>();
  for (const [key, value] of new URLSearchParams(row.query)) {
    if (value === '' || IGNORED.has(key)) continue;
    const spec = FIELDS[key];
    if (!spec) {
      warn?.({
        code: 'SAVED_SEARCH_UNCONVERTED',
        entity: 'savedSearch',
        sourceId: row.id,
        message: `Saved search '${row.name}' uses unsupported parameter '${key}'`,
      });
      return { ...base, unconverted: true as const, raw: row.query };
    }
    const list = groups.get(key) ?? [];
    list.push({
      field: spec.field,
      operator: spec.operator,
      value: spec.map ? spec.map(value, row.id) : value,
    });
    groups.set(key, list);
  }
  return { ...base, unconverted: false as const, chart: [...groups.values()] };
}
