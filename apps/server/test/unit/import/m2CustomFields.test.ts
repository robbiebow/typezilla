/**
 * M2 task 41 (RED, unit): importer support for the Bugzilla 5.2 custom-field
 * types and fielddefs attributes.
 *
 * Contract for the builder (task 42):
 *
 * A. `mapFieldType` (src/import/transform/customField.ts): Bugzilla 5.2 added
 *    FIELD_TYPE_DATE = 9 (test/fidelity/bz52-full.sql seeds cf_fidelity_date
 *    with type 9; 5 stays DATETIME, 10 stays as before). Type 9 maps to
 *    'DATE' with NO CF_TYPE_DOWNGRADED warning.
 *
 * B. `planCustomFields` (src/import/writers/customFields.ts): real Bugzilla
 *    5.2 fielddefs rows carry the full 16-column shape including enter_bug,
 *    mailhead, buglist, visibility_field_id and value_field_id. Planned
 *    definitions expose them:
 *      - enter_bug / mailhead / buglist tinyints -> enterBug / isMailhead /
 *        isBuglist booleans (0 -> false, 1 -> true; absent on older sources
 *        -> false);
 *      - visibility_field_id / value_field_id -> visibilityFieldId /
 *        valueFieldId (the source fielddefs ids, null when absent). They are
 *        controlled-visibility metadata; resolution to target ids happens in
 *        the writer.
 *
 * C. `writeCustomFields`: the new plan attributes are passed to
 *    customField.create alongside the existing fields. `visibilityFieldId` /
 *    `valueFieldId` are SOURCE fielddefs ids on the plan. Bugzilla 5.2 declares
 *    BOTH as `REFERENCES fielddefs(id)`, so the schema FKs are
 *    visibilityController -> CustomField and valueController -> CustomField
 *    ("ValueControl"). The writer remaps both through the `customfield` import
 *    mapping (lookupMap/loadMap) before create. An unmapped id is written as
 *    null with the established ORPHAN_ROW warning (the convention every other
 *    writer uses for unresolved ImportMap lookups) — a source id is never
 *    written to the FK columns, and a value controller is never looked up as a
 *    custom-field option.
 *
 * Rows below are the real Bugzilla 5.2 fielddefs shapes (16 columns; see
 * test/fidelity/bz52-full.sql, cf_fidelity_* rows 60-67).
 */
import { describe, expect, it } from 'vitest';
import { ReportBuilder, type ImportWarning } from '../../../src/import/report';
import type { MergedOption } from '../../../src/import/transform/customField';
import type { CustomFieldPlan } from '../../../src/import/writers/customFields';

const loadTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/customField') as Promise<
    typeof import('../../../src/import/transform/customField')
  >;
const loadWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/customFields') as Promise<
    typeof import('../../../src/import/writers/customFields')
  >;

type Row = Record<string, unknown>;

/** The real Bugzilla 5.2 fielddefs columns in schema order. */
const FIELDDEFS_52_COLUMNS = [
  'id', 'name', 'type', 'custom', 'description', 'long_desc', 'mailhead', 'sortkey', 'obsolete',
  'enter_bug', 'buglist', 'visibility_field_id', 'value_field_id', 'reverse_desc',
  'is_mandatory', 'is_numeric',
];

function stubSource(o: {
  fielddefs: Row[];
  bugColumns?: string[];
  bugValues?: Row[];
}) {
  const columns = [
    ...FIELDDEFS_52_COLUMNS.map((column) => ({ table: 'fielddefs', column, charset: null })),
    ...(o.bugColumns ?? []).map((column) => ({ table: 'bugs', column, charset: null })),
  ];
  return {
    async inspectSchema() {
      return { columns, maxAllowedPacket: 1 << 24 };
    },
    async *readTable(table: string) {
      for (const row of table === 'fielddefs' ? o.fielddefs : []) yield row;
    },
    async fetchBlob() {
      return null;
    },
    async readBugCustomValues() {
      return o.bugValues ?? [];
    },
    async readValueTable() {
      return [];
    },
    async readValueMap() {
      return null;
    },
  };
}

/** One 5.2 fielddefs row for a custom field, in the 16-column column order. */
const fielddefsRow = (over: Partial<Record<(typeof FIELDDEFS_52_COLUMNS)[number], unknown>>): Row => ({
  id: 60, name: 'cf_x', type: 1, custom: 1, description: 'X', long_desc: '', mailhead: 0, sortkey: 100,
  obsolete: 0, enter_bug: 0, buglist: 0, visibility_field_id: null, value_field_id: null,
  reverse_desc: null, is_mandatory: 0, is_numeric: 0,
  ...over,
});

/* ----------------------------- A. FIELD_TYPE_DATE ----------------------------- */

describe('mapFieldType with Bugzilla 5.2 FIELD_TYPE_DATE (9)', () => {
  it('maps type 9 to DATE without a downgrade warning', async () => {
    const { mapFieldType } = await loadTransform();
    const warnings: ImportWarning[] = [];
    const mapped = mapFieldType(9, { entity: 'customfield', sourceId: 9 }, (w) => warnings.push(w));

    expect(mapped).toBe('DATE');
    expect(warnings.map((w) => w.code)).not.toContain('CF_TYPE_DOWNGRADED');
  });

  it('still maps the 5.2 datetime type (5) to DATE', async () => {
    const { mapFieldType } = await loadTransform();
    const mapped = mapFieldType(5, { entity: 'customfield', sourceId: 5 });
    expect(mapped).toBe('DATE');
  });
});

/* ------------------- B. fielddefs 5.2 attributes in the plan ------------------- */

describe('planCustomFields with 5.2 fielddefs attributes', () => {
  it('maps enter_bug, mailhead and buglist onto the planned definition', async () => {
    const { planCustomFields } = await loadWriter();
    const plan = await planCustomFields(
      stubSource({
        fielddefs: [fielddefsRow({ id: 60, name: 'cf_x', enter_bug: 1, mailhead: 1, buglist: 1 })],
        bugColumns: ['cf_x'],
        bugValues: [{ bug_id: 1, cf_x: 'v' }],
      }),
    );

    expect(plan.definitions).toHaveLength(1);
    expect(plan.definitions[0]).toMatchObject({ name: 'cf_x', enterBug: true, isMailhead: true, isBuglist: true });
  });

  it('imports 0 and absent attribute values as false', async () => {
    const { planCustomFields } = await loadWriter();
    const plan = await planCustomFields(
      stubSource({
        fielddefs: [fielddefsRow({ id: 60, name: 'cf_x', enter_bug: 0, mailhead: 0, buglist: 0 })],
        bugColumns: ['cf_x'],
        bugValues: [{ bug_id: 1, cf_x: 'v' }],
      }),
    );

    expect(plan.definitions[0]).toMatchObject({ enterBug: false, isMailhead: false, isBuglist: false });
  });

  it('carries visibility_field_id and value_field_id as source ids', async () => {
    const { planCustomFields } = await loadWriter();
    const plan = await planCustomFields(
      stubSource({
        fielddefs: [
          fielddefsRow({ id: 60, name: 'cf_x', visibility_field_id: 65, value_field_id: 3 }),
        ],
        bugColumns: ['cf_x'],
        bugValues: [{ bug_id: 1, cf_x: 'v' }],
      }),
    );

    expect(plan.definitions[0]).toMatchObject({ visibilityFieldId: 65, valueFieldId: 3 });
  });

  it('imports null visibility/value control ids as null', async () => {
    const { planCustomFields } = await loadWriter();
    const plan = await planCustomFields(
      stubSource({
        fielddefs: [fielddefsRow({ id: 60, name: 'cf_x' })],
        bugColumns: ['cf_x'],
        bugValues: [{ bug_id: 1, cf_x: 'v' }],
      }),
    );

    expect(plan.definitions[0]).toMatchObject({ visibilityFieldId: null, valueFieldId: null });
  });
});

/* -------- D. option id mappings (customfieldoption) -------- */

describe('writeCustomFields records custom-field option id mappings', () => {
  /** Like the fakeDb above, but assigns target ids to created options so mappings can be checked. */
  function fakeDb() {
    const maps: { entity: string; sourceId: number; targetId: number }[] = [];
    const options: { id: number; fieldId: number; value: string }[] = [];
    const fields: { id: number; data: Record<string, unknown> }[] = [];
    let nextFieldId = 100;
    let nextOptionId = 500;
    const tx = {
      customField: {
        create: async ({ data }: { data: Record<string, unknown> }) => {
          const field = { id: nextFieldId++, data };
          fields.push(field);
          return { id: field.id, ...data };
        },
      },
      customFieldOption: {
        create: async ({ data }: { data: { fieldId: number; value: string } }) => {
          const created = { id: nextOptionId++, fieldId: data.fieldId, value: data.value };
          options.push(created);
          return created;
        },
      },
      importMap: {
        create: async ({ data }: { data: { entity: string; sourceId: number; targetId: number } }) => {
          maps.push(data);
          return data;
        },
      },
    };
    const prisma = {
      customField: { findMany: async () => [] as { id: number; name: string }[] },
      importMap: {
        findMany: async ({ where }: { where?: { entity?: string } } = {}) =>
          maps.filter((m) => !where?.entity || m.entity === where.entity).map((m) => ({ ...m })),
        findUnique: async ({
          where,
        }: {
          where: { entity_sourceId: { entity: string; sourceId: number } };
        }) => maps.find((m) => m.entity === where.entity_sourceId.entity && m.sourceId === where.entity_sourceId.sourceId) ?? null,
      },
      $transaction: async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx),
    };
    return { prisma, maps, options, fields };
  }

  const option = (value: string, sourceId: number): MergedOption =>
    ({ value, sortkey: 0, sourceId }) as unknown as MergedOption;

  const plan = (over: Partial<CustomFieldPlan>): CustomFieldPlan => ({
    name: 'cf_a', type: 'TEXT', label: 'cf_a', description: null, sortkey: 0,
    isRequired: false, isActive: true, sourceId: 1, options: [],
    enterBug: false, isMailhead: false, isBuglist: false,
    visibilityFieldId: null, valueFieldId: null,
    ...over,
  });

  it('records source option id -> target option id under customfieldoption', async () => {
    const db = fakeDb();
    const { writeCustomFields } = await loadWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeCustomFields(
      { prisma: db.prisma, report } as never,
      [
        plan({
          name: 'cf_ctrl', type: 'SELECT', sourceId: 60,
          options: [option('one', 7), option('two', 8)],
        }),
      ],
    );

    // Option ids are unique only within a source field's value table; the mapping key uses
    // the source field id (60), scoped by the entity string.
    expect(db.maps).toContainEqual({ entity: 'customfieldoption:60', sourceId: 7, targetId: 500 });
    expect(db.maps).toContainEqual({ entity: 'customfieldoption:60', sourceId: 8, targetId: 501 });
    expect(report.build().warnings.map((w) => w.code)).not.toContain('ORPHAN_ROW');
  });

});

/* ---------------------- C. writer passes the attributes ---------------------- */

describe('writeCustomFields with 5.2 attributes', () => {
  /** Minimal in-memory stand-in for the Prisma delegates writeCustomFields touches. */
  function fakeDb(seed: { entity: string; sourceId: number; targetId: number }[] = []) {
    const fields: { id: number; name: string; data: Record<string, unknown> }[] = [];
    const maps = [...seed];
    let nextId = 100;
    const tx = {
      customField: {
        create: async ({ data }: { data: Record<string, unknown> }) => {
          const field = { id: nextId++, name: String(data.name), data };
          fields.push(field);
          return field;
        },
      },
      customFieldOption: { createMany: async ({ data }: { data: unknown[] }) => ({ count: data.length }) },
      importMap: {
        create: async ({ data }: { data: { entity: string; sourceId: number; targetId: number } }) => {
          maps.push(data);
          return data;
        },
      },
    };
    const prisma = {
      customField: { findMany: async () => fields.map(({ id, name }) => ({ id, name })) },
      importMap: {
        // Entity-aware: bugzilla 5.2 resolves value_field_id through 'customfield', so a
        // seeded 'customfieldoption:<field>' row must never satisfy a field lookup.
        findMany: async ({ where }: { where?: { entity?: string } } = {}) =>
          maps.filter((m) => !where?.entity || m.entity === where.entity).map((m) => ({ ...m })),
        findUnique: async ({
          where,
        }: {
          where: { entity_sourceId: { entity: string; sourceId: number } };
        }) =>
          maps.find(
            (m) =>
              m.entity === where.entity_sourceId.entity &&
              m.sourceId === where.entity_sourceId.sourceId,
          ) ?? null,
      },
      $transaction: async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx),
    };
    return { prisma, fields };
  }

  const plan = (over: Partial<CustomFieldPlan>): CustomFieldPlan => ({
    name: 'cf_a', type: 'TEXT', label: 'cf_a', description: null, sortkey: 0,
    isRequired: false, isActive: true, sourceId: 1, options: [],
    enterBug: false, isMailhead: false, isBuglist: false,
    visibilityFieldId: null, valueFieldId: null,
    ...over,
  });

  it('creates the definition with enterBug, isMailhead, isBuglist and the remapped visibility/value control ids', async () => {
    const db = fakeDb([
      { entity: 'customfield', sourceId: 65, targetId: 901 },
      { entity: 'customfield', sourceId: 3, targetId: 911 },
    ]);
    const { writeCustomFields } = await loadWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeCustomFields(
      { prisma: db.prisma, report } as never,
      [plan({ name: 'cf_a', enterBug: true, isMailhead: true, isBuglist: true, visibilityFieldId: 65, valueFieldId: 3 })],
    );

    expect(db.fields).toHaveLength(1);
    expect(db.fields[0]!.data).toMatchObject({
      name: 'cf_a', enterBug: true, isMailhead: true, isBuglist: true,
      visibilityFieldId: 901, valueFieldId: 911,
    });
  });

  it('translates source controller ids to target ids through the import mapping, never writing source ids', async () => {
    const db = fakeDb([
      { entity: 'customfield', sourceId: 65, targetId: 901 },
      { entity: 'customfield', sourceId: 3, targetId: 911 },
    ]);
    const { writeCustomFields } = await loadWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeCustomFields(
      { prisma: db.prisma, report } as never,
      [plan({ name: 'cf_a', visibilityFieldId: 65, valueFieldId: 3 })],
    );

    expect(db.fields[0]!.data).toMatchObject({ visibilityFieldId: 901, valueFieldId: 911 });
    expect(db.fields[0]!.data.visibilityFieldId).not.toBe(65);
    expect(db.fields[0]!.data.valueFieldId).not.toBe(3);
    expect(report.build().warnings).toEqual([]);
  });

  it('nulls unresolved controller ids with an ORPHAN_ROW warning instead of writing FK ids', async () => {
    const db = fakeDb(); // no import mapping for source ids 65 / 3
    const { writeCustomFields } = await loadWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeCustomFields(
      { prisma: db.prisma, report } as never,
      [plan({ name: 'cf_a', visibilityFieldId: 65, valueFieldId: 3 })],
    );

    expect(db.fields).toHaveLength(1);
    expect(db.fields[0]!.data).toMatchObject({ visibilityFieldId: null, valueFieldId: null });
    const built = report.build();
    expect(built.warnings.map((w) => w.code)).toContain('ORPHAN_ROW');
    expect(built.entities).toMatchObject({ customfield: { written: 1 } });
  });
});
