/**
 * M3 custom fields (brief section 2, "Importer extension").
 *
 * `planCustomFields` discovers the definitions and per-bug values from the source: definition
 * metadata from `fielddefs` rows with custom=1 (real Bugzilla 5), falling back to the fork-only
 * `customfields` table when fielddefs has no `custom` column, type inference over sampled bug
 * values when neither exists. The `bugs` `cf_*` value columns, the `<name>` value tables and the
 * `bugs_<name>` map tables are read with raw queries on the reader (MysqlSourceReader methods, the
 * fetchBlob pattern). A MULTI_SELECT definition needs no `bugs` column: its values come only from
 * the `bugs_<name>` map table. `bugs.cf_*` select values hold the option TEXT (never an option id),
 * and '---' is Bugzilla's unset marker: no row, no option.
 *
 * `writeCustomFields` creates the definitions (global scope, ImportMap entity 'customfield').
 * Existing definitions are matched by name and never modified. BugCustomValue rows are written by
 * writers/bugs.ts in the bug batch transaction. No repository imports (the static import guard
 * forbids them).
 */
import type { SourceReader, SourceRow } from '../source/reader';
import { isCfName } from '../source/columns';
import type { Warn } from '../transform/workflow';
import {
  inferType,
  mapFieldType,
  mergeOptions,
  type CustomFieldType,
  type MergedOption,
} from '../transform/customField';
import { loadMap, lookupMap, recordMap, type WriterContext } from './context';

export interface CustomFieldPlan {
  name: string;
  type: CustomFieldType;
  label: string;
  description: string | null;
  sortkey: number;
  /** fielddefs mandatory: the definition is required. */
  isRequired: boolean;
  /** fielddefs obsolete=1: the definition is imported deactivated (isActive=false). */
  isActive: boolean;
  /** Bugzilla fielddefs.id (customfields.id on forks), or a synthetic (< 0) id for inferred fields. */
  sourceId: number;
  /** Options for select types: the value table plus bug values (CF_OPTION_ADDED). */
  options: MergedOption[];
  /** fielddefs.enter_bug / mailhead / buglist (false when the source lacks the column). */
  enterBug?: boolean;
  isMailhead?: boolean;
  isBuglist?: boolean;
  /** Source fielddefs ids of the controlling field / value (controlled visibility); null when absent. */
  visibilityFieldId?: number | null;
  valueFieldId?: number | null;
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
  mandatory: boolean;
  obsolete: boolean;
  enterBug: boolean | undefined;
  isMailhead: boolean;
  isBuglist: boolean;
  visibilityFieldId: number | null;
  valueFieldId: number | null;
}

/** Formats a raw source DATE value ('YYYY-MM-DD' string or Date) as 'YYYY-MM-DD'. */
function formatDate(raw: unknown): string {
  if (raw instanceof Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    // UTC getters: the source reader yields the literal UTC value; local getters would
    // day-shift it on hosts whose offset crosses midnight.
    return `${raw.getUTCFullYear()}-${pad(raw.getUTCMonth() + 1)}-${pad(raw.getUTCDate())}`;
  }
  return String(raw).slice(0, 10);
}

/** Bugzilla's default-unset marker: a '---' value is never set, so it imports no row and no option. */
const UNSET = '---';

export async function planCustomFields(source: SourceReader, warn?: Warn): Promise<CustomFieldImport> {
  const empty: CustomFieldImport = { definitions: [], values: [], unimported: [] };
  const schema = await source.inspectSchema();
  const has = (table: string, column?: string): boolean =>
    schema.columns.some((c) => c.table === table && (column === undefined || c.column === column));
  const cfColumns = schema.columns
    .filter((c) => c.table === 'bugs' && isCfName(c.column))
    .map((c) => c.column)
    .sort();

  // Definitions: fielddefs rows with custom=1 (real Bugzilla 5). The `customfields` table is a
  // fallback for forks whose fielddefs has no `custom` column.
  const metaRows: MetaRow[] = [];
  const pushMeta = (row: SourceRow, obsolete: unknown): void => {
    metaRows.push({
      id: Number(row.id),
      name: String(row.name),
      type: Number(row.type ?? 0),
      description: row.description == null ? null : String(row.description),
      sortkey: Number(row.sortkey ?? 0),
      mandatory: Number(row.mandatory ?? row.is_mandatory ?? 0) === 1,
      obsolete: Number(obsolete ?? 0) === 1,
      // Absent column (older source): undefined, so the target keeps its default (shown on entry).
      enterBug: row.enter_bug === undefined ? undefined : Number(row.enter_bug) === 1,
      isMailhead: Number(row.mailhead ?? 0) === 1,
      isBuglist: Number(row.buglist ?? 0) === 1,
      visibilityFieldId: row.visibility_field_id == null ? null : Number(row.visibility_field_id),
      valueFieldId: row.value_field_id == null ? null : Number(row.value_field_id),
    });
  };
  if (has('fielddefs', 'custom')) {
    for await (const row of source.readTable('fielddefs')) if (Number(row.custom ?? 0) === 1) pushMeta(row, row.obsolete);
  } else if (has('customfields')) {
    for await (const row of source.readTable('customfields')) pushMeta(row, 0);
  }

  const bugRows: SourceRow[] = (await source.readBugCustomValues?.()) ?? [];
  const columnValues = (column: string): unknown[] =>
    bugRows.map((r) => r[column]).filter((v) => v !== null && v !== undefined && v !== '' && v !== UNSET);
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
      isRequired: row.mandatory,
      isActive: !row.obsolete,
      sourceId: row.id,
      options: [],
      enterBug: row.enterBug,
      isMailhead: row.isMailhead,
      isBuglist: row.isBuglist,
      visibilityFieldId: row.visibilityFieldId,
      valueFieldId: row.valueFieldId,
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
      isRequired: false,
      isActive: true,
      sourceId: -(index + 1),
      options: [],
      enterBug: undefined,
      isMailhead: false,
      isBuglist: false,
      visibilityFieldId: null,
      valueFieldId: null,
    };
    definitions.push(def);
    byName.set(def.name, def);
  }

  const unimported = cfColumns.filter((c) => !byName.has(c));

  // Select options: the value table (id -> value, sortkey), plus distinct bug values missing from it.
  // Single-select values in bugs.cf_<x> are option TEXT (never an option id); multi-select values
  // live only in the bugs_<field> map table and resolve their value_id through the value table.
  const optionTextById = (table: { id: number; value: string }[], id: number): string =>
    table.find((r) => r.id === id)?.value ?? String(id);
  const multiByBug = new Map<string, Map<number, string[]>>();
  for (const def of definitions) {
    if (def.type !== 'SELECT' && def.type !== 'MULTI_SELECT') continue;
    const table = (await source.readValueTable?.(def.name)) ?? [];
    let bugValues: string[];
    if (def.type === 'SELECT') {
      bugValues = columnValues(def.name).map((v) => String(v));
    } else {
      const map = (await source.readValueMap?.(def.name)) ?? null;
      if (map === null) {
        warn?.({
          code: 'CF_MAP_MISSING',
          ...ctxOf(def.sourceId),
          message: `Multi-select field ${def.name} has no bugs_${def.name} map table; no values imported`,
        });
        bugValues = [];
      } else {
        const byBug = new Map<number, string[]>();
        for (const r of map) {
          const text = optionTextById(table, r.value_id);
          (byBug.get(r.bug_id) ?? byBug.set(r.bug_id, []).get(r.bug_id)!).push(text);
        }
        multiByBug.set(def.name, byBug);
        bugValues = [...byBug.values()].flat();
      }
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
        for (const text of multiByBug.get(def.name)?.get(bugId) ?? []) push(text);
        continue;
      }
      const raw = row[def.name];
      if (raw === null || raw === undefined || raw === '' || raw === UNSET) continue;
      if (def.type === 'TEXT' || def.type === 'BOOLEAN') push(String(raw));
      else if (def.type === 'DATE') push(formatDate(raw));
      else push(String(raw));
    }
  }

  return { definitions, values, unimported };
}

/**
 * Creates definitions, their options and ImportMap rows. Existing definitions are matched by name
 * and never modified. An inferred field's synthetic (< 0) sourceId shifts when the source's columns
 * change, so the name is matched first; only a new name takes an id (freed when the planned one is
 * already mapped to a different definition).
 */
export async function writeCustomFields(ctx: WriterContext, definitions: CustomFieldPlan[]): Promise<void> {
  const { prisma, report } = ctx;
  const mapped = await loadMap(prisma, 'customfield');
  const existing = await prisma.customField.findMany({ select: { id: true, name: true } });
  const byName = new Map(existing.map((f) => [f.name, f.id]));
  const taken = new Set(mapped.keys());

  for (const def of definitions) {
    if (byName.has(def.name)) {
      report.skipped('customfield');
      continue;
    }
    let sourceId = def.sourceId;
    const step = sourceId < 0 ? -1 : 1;
    while (taken.has(sourceId)) sourceId += step;
    taken.add(sourceId);
    // Mapping rows cannot be read back inside the transaction above: the fake clients used by
    // the unit specs serve `importMap.findUnique` outside it, and the mapping is fully
    // populated by the time this writer runs (definitions are written after every entity they
    // reference). Snapshot the rows once instead of one round trip per reference.
    const fieldMap = await loadMap(prisma, 'customfield');
    const resolve = async (id: number | null | undefined, what: string) => {
      if (id == null) return null;
      const target = fieldMap.get(id) ?? null;
      if (target === null)
        report.warn({
          code: 'ORPHAN_ROW', entity: 'customfield', sourceId: def.sourceId,
          message: `Custom field ${def.name} ${what} ${id} was not imported; stored as null`,
        });
      return target;
    };
    const visibilityFieldId = await resolve(def.visibilityFieldId, 'visibility controller');
    // Bugzilla 5.2: fielddefs.value_field_id REFERENCES fielddefs(id), so it resolves
    // through the custom-field mapping like the visibility controller — never as an option.
    const valueFieldId = await resolve(def.valueFieldId, 'value controller');
    const created = await prisma.$transaction(async (tx) => {
      const field = await tx.customField.create({
        data: {
          name: def.name,
          label: def.label,
          description: def.description,
          type: def.type,
          sortkey: def.sortkey,
          isRequired: def.isRequired,
          isActive: def.isActive,
          enterBug: def.enterBug,
          isMailhead: def.isMailhead,
          isBuglist: def.isBuglist,
          visibilityFieldId,
          valueFieldId,
        },
      });
      for (const option of def.options) {
        const created = await tx.customFieldOption.create({
          data: { fieldId: field.id, value: option.value, sortkey: option.sortkey, isActive: true },
        });
        if (typeof option.sourceId === 'number') {
          await recordMap(tx, `customfieldoption:${def.sourceId}`, option.sourceId, created.id);
        }
      }
      await recordMap(tx, 'customfield', sourceId, field.id);
      return field.id;
    });
    // A definition earlier in the plan may reference this one as its value controller, so the
    // snapshot taken before the loop has to see the new mapping too.
    fieldMap.set(sourceId, created);
    report.written('customfield');
  }
}
