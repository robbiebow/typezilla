/**
 * M3 custom fields (brief section 2, "Importer extension").
 *
 * `planCustomFields` discovers the definitions and per-bug values from the source: definition
 * metadata from the (optional) `customfields` table via readTable, type inference over sampled bug
 * values, and select options from the `<name>` value tables plus distinct bug values (mergeOptions).
 * The `bugs` `cf_*` value columns, the `<name>` value tables and the `bugs_<name>` map tables are
 * read with raw queries on the reader (MysqlSourceReader methods, the fetchBlob pattern).
 *
 * `writeCustomFields` creates the definitions (global scope, not required, active, ImportMap entity
 * 'customfield', matched by name on re-run). BugCustomValue rows are written by writers/bugs.ts in
 * the bug batch transaction. No repository imports (the static import guard forbids them).
 */
import type { SourceReader, SourceRow } from '../source/reader';
import type { Warn } from '../transform/workflow';
import {
  inferType,
  mapFieldType,
  mergeOptions,
  type CustomFieldType,
  type MergedOption,
} from '../transform/customField';
import { loadMap, recordMap, type WriterContext } from './context';

export interface CustomFieldPlan {
  name: string;
  type: CustomFieldType;
  label: string;
  description: string | null;
  sortkey: number;
  /** Bugzilla customfields.id, or a synthetic (< 0) id for inferred fields. */
  sourceId: number;
  /** Options for select types: the value table plus bug values (CF_OPTION_ADDED). */
  options: MergedOption[];
}

/** One typed value for one bug: TEXT/BOOLEAN string, 'YYYY-MM-DD', or the option value. */
export interface CustomValuePlan {
  bugId: number;
  field: string;
  value: string;
}

export interface CustomFieldImport {
  definitions: CustomFieldPlan[];
  values: CustomValuePlan[];
  /** cf_* columns with neither metadata nor values: not imported (reported as CF_FIELD_IGNORED). */
  unimported: string[];
}

interface MetaRow {
  id: number;
  name: string;
  type: number;
  description: string | null;
  sortkey: number;
}

const isCfName = (name: string): boolean => /^cf_\w+$/.test(name);

/** Formats a raw source DATE value ('YYYY-MM-DD' string or Date) as 'YYYY-MM-DD'. */
function formatDate(raw: unknown): string {
  if (raw instanceof Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${raw.getFullYear()}-${pad(raw.getMonth() + 1)}-${pad(raw.getDate())}`;
  }
  return String(raw).slice(0, 10);
}

export async function planCustomFields(source: SourceReader, warn?: Warn): Promise<CustomFieldImport> {
  const empty: CustomFieldImport = { definitions: [], values: [], unimported: [] };
  const schema = await source.inspectSchema();
  const cfColumns = schema.columns
    .filter((c) => c.table === 'bugs' && isCfName(c.column))
    .map((c) => c.column)
    .sort();
  const hasMeta = schema.columns.some((c) => c.table === 'customfields');

  const metaRows: MetaRow[] = [];
  if (hasMeta)
    for await (const row of source.readTable('customfields'))
      metaRows.push({
        id: Number(row.id),
        name: String(row.name),
        type: Number(row.type),
        description: row.description == null ? null : String(row.description),
        sortkey: Number(row.sortkey ?? 0),
      });

  const bugRows: SourceRow[] = (await source.readBugCustomValues?.()) ?? [];
  const columnValues = (column: string): unknown[] =>
    bugRows.map((r) => r[column]).filter((v) => v !== null && v !== undefined && v !== '');
  if (cfColumns.length === 0 && metaRows.length === 0) return empty;

  const definitions: CustomFieldPlan[] = [];
  const byName = new Map<string, CustomFieldPlan>();
  const ctxOf = (sourceId: number) => ({ entity: 'customfield', sourceId });

  for (const row of metaRows) {
    const def: CustomFieldPlan = {
      name: row.name,
      type: mapFieldType(row.type, ctxOf(row.id), warn),
      label: row.description || row.name,
      description: row.description,
      sortkey: row.sortkey,
      sourceId: row.id,
      options: [],
    };
    definitions.push(def);
    byName.set(def.name, def);
  }

  // Inference for cf_* columns without metadata (cf_bool -> BOOLEAN, cf_foo -> TEXT). No SELECT.
  const metaNames = new Set(metaRows.map((r) => r.name));
  const inferred = cfColumns.filter((c) => !metaNames.has(c));
  for (const [index, column] of inferred.entries()) {
    const values = [...new Set(columnValues(column).map((v) => String(v)))];
    if (values.length === 0) continue;
    const def: CustomFieldPlan = {
      name: column,
      type: inferType(column, values),
      label: column,
      description: null,
      sortkey: 0,
      sourceId: -(index + 1),
      options: [],
    };
    definitions.push(def);
    byName.set(def.name, def);
  }

  const unimported = cfColumns.filter((c) => !byName.has(c));

  // Select options: the value table (id -> value), plus distinct bug values missing from it.
  const optionValue = (table: { id: number; value: string }[], raw: unknown): string => {
    const s = String(raw);
    return /^\d+$/.test(s) ? (table.find((r) => r.id === Number(s))?.value ?? s) : s;
  };
  const tables = new Map<string, { id: number; value: string }[]>();
  const maps = new Map<string, { bug_id: number; value_id: number }[]>();
  for (const def of definitions) {
    if (def.type !== 'SELECT' && def.type !== 'MULTI_SELECT') continue;
    const table = (await source.readValueTable?.(def.name)) ?? [];
    tables.set(def.name, table);
    let bugValues: string[];
    if (def.type === 'SELECT') {
      bugValues = columnValues(def.name).map((v) => optionValue(table, v));
    } else {
      const map = (await source.readValueMap?.(def.name)) ?? [];
      maps.set(def.name, map);
      bugValues = map.map((r) => optionValue(table, r.value_id));
    }
    def.options = mergeOptions(table, [...new Set(bugValues)], ctxOf(def.sourceId), warn);
  }

  // Per-bug typed values.
  const values: CustomValuePlan[] = [];
  for (const row of bugRows) {
    const bugId = Number(row.bug_id);
    for (const def of definitions) {
      const push = (value: string) => values.push({ bugId, field: def.name, value });
      if (def.type === 'MULTI_SELECT') {
        for (const r of maps.get(def.name) ?? [])
          if (r.bug_id === bugId) push(optionValue(tables.get(def.name) ?? [], r.value_id));
        continue;
      }
      const raw = row[def.name];
      if (raw === null || raw === undefined || raw === '') continue;
      if (def.type === 'TEXT' || def.type === 'BOOLEAN') push(String(raw));
      else if (def.type === 'DATE') push(formatDate(raw));
      else push(optionValue(tables.get(def.name) ?? [], raw));
    }
  }

  return { definitions, values, unimported };
}

/** Creates definitions, their options and ImportMap rows. Existing definitions are never modified. */
export async function writeCustomFields(ctx: WriterContext, definitions: CustomFieldPlan[]): Promise<void> {
  const { prisma, report } = ctx;
  const mapped = await loadMap(prisma, 'customfield');
  const byName = new Map((await prisma.customField.findMany({ select: { id: true, name: true } })).map((f) => [f.name, f.id]));

  for (const def of definitions) {
    if (mapped.has(def.sourceId) || byName.has(def.name)) {
      report.skipped('customfield');
      continue;
    }
    await prisma.$transaction(async (tx) => {
      const field = await tx.customField.create({
        data: {
          name: def.name,
          label: def.label,
          description: def.description,
          type: def.type,
          sortkey: def.sortkey,
          isRequired: false,
          isActive: true,
        },
      });
      if (def.options.length > 0)
        await tx.customFieldOption.createMany({
          data: def.options.map((o, i) => ({ fieldId: field.id, value: o.value, sortkey: i, isActive: true })),
        });
      await recordMap(tx, 'customfield', def.sourceId, field.id);
    });
    report.written('customfield');
  }
}
