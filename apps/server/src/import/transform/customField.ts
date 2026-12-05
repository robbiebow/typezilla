/**
 * M3 custom-field transforms (brief section 2, "Importer extension"). Pure functions; warnings follow
 * the transform convention (optional trailing warn with {code, entity, sourceId, message}).
 */
import type { Ctx, Warn } from './workflow';

export type CustomFieldType = 'TEXT' | 'SELECT' | 'MULTI_SELECT' | 'DATE' | 'BOOLEAN';

/** mapFieldType output: BOOLEAN is only ever inferred, never mapped from Bugzilla metadata. */
export type MappedFieldType = Exclude<CustomFieldType, 'BOOLEAN'>;

/**
 * Bugzilla field type constants: FIELD_TYPE_FREETEXT(1), TEXTAREA(4), BUG_ID(6) -> TEXT;
 * SINGLE_SELECT(2) -> SELECT; MULTI_SELECT(3) -> MULTI_SELECT; DATETIME(5), DATE(9, 5.2), DATE(10) -> DATE.
 * Anything else (0, BUG_URLS(7), KEYWORDS(8), NUMERIC(11), EXTENSION, ...) -> TEXT with
 * CF_TYPE_DOWNGRADED.
 */
const TYPE_MAP: Record<number, MappedFieldType> = {
  1: 'TEXT',
  4: 'TEXT',
  6: 'TEXT',
  2: 'SELECT',
  3: 'MULTI_SELECT',
  5: 'DATE',
  9: 'DATE',
  10: 'DATE',
};

export function mapFieldType(bzType: number, ctx: Ctx, warn?: Warn): MappedFieldType {
  const mapped = TYPE_MAP[bzType];
  if (mapped) return mapped;
  warn?.({
    code: 'CF_TYPE_DOWNGRADED',
    ...ctx,
    message: `Custom field type ${bzType} is not supported; downgraded to TEXT`,
  });
  return 'TEXT';
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}([T ].*)?$/;

const isDate = (v: unknown): boolean =>
  v instanceof Date || (typeof v === 'string' && DATE_RE.test(v));
const isBoolean = (v: unknown): boolean => v === 0 || v === 1 || v === '0' || v === '1';

/**
 * Type inference over sampled bug values, used only when metadata is missing: all values parse as
 * dates -> DATE; all values are 0/1 -> BOOLEAN; otherwise TEXT. There is no inferred SELECT.
 */
export function inferType(_column: string, samples: unknown[]): CustomFieldType {
  const values = samples.filter((v) => v !== null && v !== undefined && v !== '');
  if (values.length === 0) return 'TEXT';
  if (values.every(isDate)) return 'DATE';
  if (values.every(isBoolean)) return 'BOOLEAN';
  return 'TEXT';
}

export interface MergedOption {
  value: string;
  /** The value-table sortkey; added options continue after the highest one. */
  sortkey: number;
  /** Source value-table id; undefined when inferred from bug values (no mapping needed). */
  sourceId?: number;
}

/**
 * Options for a select field: the value table (each option keeping its sortkey) plus the distinct
 * bug values missing from it. Each added value gets one CF_OPTION_ADDED warning and a sortkey after
 * the highest value-table sortkey.
 */
export function mergeOptions(
  valueTable: { id: number; value: string; sortkey: number }[],
  bugValues: string[],
  ctx: Ctx,
  warn?: Warn,
): MergedOption[] {
  const options: MergedOption[] = valueTable.map((r) => ({
    value: r.value,
    sortkey: r.sortkey,
    sourceId: r.id,
  }));
  const seen = new Set(valueTable.map((r) => r.value));
  let next = valueTable.reduce((max, r) => Math.max(max, r.sortkey), -1) + 1;
  for (const raw of bugValues) {
    const value = String(raw);
    if (seen.has(value)) continue;
    seen.add(value);
    options.push({ value, sortkey: next++ });
    warn?.({
      code: 'CF_OPTION_ADDED',
      ...ctx,
      message: `Select value '${value}' is not in the value table; added as an option`,
    });
  }
  return options;
}
