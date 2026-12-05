/**
 * M3 review fixes: planCustomFields source discovery and value resolution.
 *
 * Contract (writers/customFields.ts):
 *   - Definitions come from `fielddefs` rows with custom=1 (real Bugzilla 5: id, name, type,
 *     description, sortkey, mandatory, obsolete, custom). mandatory -> isRequired,
 *     obsolete=1 -> isActive=false. Built-in and custom=0 rows are never definitions.
 *   - The `customfields` table is a fallback for forks: used only when fielddefs has no `custom`
 *     column. When both exist, fielddefs wins.
 *   - A MULTI_SELECT definition needs no `bugs.cf_*` column: its values come only from the
 *     `bugs_<field>` map table (value_id resolved through the `<field>` value table).
 *     No map table -> CF_MAP_MISSING warning, no values.
 *   - `bugs.cf_*` select values are option TEXT, matched case-sensitively. There is no
 *     id resolution ('1' does not mean value-table id 1).
 *   - '---' is Bugzilla's unset marker: no value row, no option added.
 *   - Options keep the value-table sortkeys; added options continue after them.
 */
import { describe, expect, it } from 'vitest';
import type { ImportWarning } from '../../../../src/import/report';
import { ReportBuilder } from '../../../../src/import/report';
import type { CustomFieldPlan } from '../../../../src/import/writers/customFields';

const load = () => import(/* @vite-ignore */ '../../../../src/import/writers/customFields');

type Row = Record<string, unknown>;

const FIELDDEF_COLS = [
  'id',
  'name',
  'type',
  'description',
  'sortkey',
  'mandatory',
  'obsolete',
  'custom',
];
const CUSTOMFIELDS_COLS = ['id', 'name', 'type', 'description', 'sortkey', 'mandatory'];

interface Stub {
  columns?: { table: string; column: string }[];
  tables?: Record<string, Row[]>;
  bugValues?: Row[];
  valueTables?: Record<string, { id: number; value: string; sortkey: number }[]>;
  /** Absent field -> no map table (readValueMap contract: null when the table does not exist). */
  valueMaps?: Record<string, { bug_id: number; value_id: number }[]>;
}

const fielddefsCols = () => FIELDDEF_COLS.map((column) => ({ table: 'fielddefs', column }));
const customfieldsCols = () =>
  CUSTOMFIELDS_COLS.map((column) => ({ table: 'customfields', column }));
const bugCol = (column: string) => [{ table: 'bugs', column }];

function stubSource(o: Stub) {
  return {
    async inspectSchema() {
      return {
        columns: (o.columns ?? [...fielddefsCols(), ...bugCol('cf_x')]).map((c) => ({
          ...c,
          charset: 'utf8mb4',
        })),
        maxAllowedPacket: 1 << 24,
      };
    },
    async *readTable(table: string) {
      for (const row of o.tables?.[table] ?? []) yield row;
    },
    async fetchBlob() {
      return null;
    },
    async readBugCustomValues() {
      return o.bugValues ?? [];
    },
    async readValueTable(field: string) {
      return o.valueTables?.[field] ?? [];
    },
    async readValueMap(field: string) {
      return o.valueMaps?.[field] ?? null;
    },
  };
}

const plan = async (o: Stub) => {
  const warnings: ImportWarning[] = [];
  const result = await (await load()).planCustomFields(stubSource(o) as never, (w) =>
    warnings.push(w),
  );
  return { ...result, warnings };
};

describe('definition discovery from fielddefs', () => {
  it('reads definitions from fielddefs rows with custom=1, mapping mandatory and obsolete', async () => {
    const { definitions } = await plan({
      columns: [...fielddefsCols(), ...bugCol('cf_team'), ...bugCol('cf_old')],
      tables: {
        fielddefs: [
          {
            id: 1,
            name: 'bug_status',
            type: 0,
            description: '',
            sortkey: 0,
            mandatory: 0,
            obsolete: 0,
            custom: 0,
          },
          {
            id: 2,
            name: 'cf_team',
            type: 2,
            description: 'Team',
            sortkey: 5,
            mandatory: 1,
            obsolete: 0,
            custom: 1,
          },
          {
            id: 3,
            name: 'cf_old',
            type: 1,
            description: null,
            sortkey: 6,
            mandatory: 0,
            obsolete: 1,
            custom: 1,
          },
          {
            id: 4,
            name: 'cf_ignored',
            type: 1,
            description: '',
            sortkey: 7,
            mandatory: 0,
            obsolete: 0,
            custom: 0,
          },
        ],
      },
    });

    expect(definitions.map((d) => d.name)).toEqual(['cf_team', 'cf_old']);
    const team = definitions[0]!;
    expect(team).toMatchObject({
      type: 'SELECT',
      label: 'Team',
      description: 'Team',
      sortkey: 5,
      isRequired: true,
      isActive: true,
      sourceId: 2,
    });
    const old = definitions[1]!;
    expect(old).toMatchObject({ type: 'TEXT', isRequired: false, isActive: false });
  });

  it('falls back to the customfields table only when fielddefs has no custom column', async () => {
    const { definitions } = await plan({
      columns: [
        { table: 'fielddefs', column: 'id' },
        { table: 'fielddefs', column: 'name' },
        ...customfieldsCols(),
        ...bugCol('cf_x'),
      ],
      tables: {
        fielddefs: [{ id: 1, name: 'bug_status' }],
        customfields: [
          { id: 1, name: 'cf_x', type: 1, description: 'D', sortkey: 7, mandatory: 1 },
        ],
      },
      bugValues: [{ bug_id: 1, cf_x: 'hi' }],
    });

    expect(definitions.map((d) => d.name)).toEqual(['cf_x']);
    expect(definitions[0]).toMatchObject({
      type: 'TEXT',
      label: 'D',
      sortkey: 7,
      isRequired: true,
    });
  });

  it('prefers fielddefs over the customfields table when both exist', async () => {
    const { definitions } = await plan({
      columns: [...fielddefsCols(), ...customfieldsCols()],
      tables: {
        fielddefs: [
          {
            id: 1,
            name: 'cf_a',
            type: 1,
            description: '',
            sortkey: 1,
            mandatory: 0,
            obsolete: 0,
            custom: 1,
          },
        ],
        customfields: [{ id: 9, name: 'cf_b', type: 1, description: '', sortkey: 2, mandatory: 0 }],
      },
    });

    expect(definitions.map((d) => d.name)).toEqual(['cf_a']);
    expect(definitions[0]!.sourceId).toBe(1);
  });
});

describe('multi-select without a bugs column', () => {
  it('takes values from the bugs_<field> map table via the value table', async () => {
    const { definitions, values } = await plan({
      columns: [...fielddefsCols()],
      tables: {
        fielddefs: [
          {
            id: 3,
            name: 'cf_multi',
            type: 3,
            description: null,
            sortkey: 3,
            mandatory: 0,
            obsolete: 0,
            custom: 1,
          },
        ],
      },
      bugValues: [{ bug_id: 1 }, { bug_id: 2 }],
      valueTables: {
        cf_multi: [
          { id: 1, value: 'X', sortkey: 1 },
          { id: 2, value: 'Y', sortkey: 2 },
        ],
      },
      valueMaps: {
        cf_multi: [
          { bug_id: 1, value_id: 2 },
          { bug_id: 1, value_id: 1 },
        ],
      },
    });

    expect(definitions.map((d) => [d.name, d.type])).toEqual([['cf_multi', 'MULTI_SELECT']]);
    expect(definitions[0]!.options.map((o) => [o.value, o.sortkey])).toEqual([
      ['X', 1],
      ['Y', 2],
    ]);
    expect(values).toEqual([
      { bugId: 1, field: 'cf_multi', value: 'Y' },
      { bugId: 1, field: 'cf_multi', value: 'X' },
    ]);
  });

  it('warns CF_MAP_MISSING and writes no values when the map table is absent', async () => {
    const { definitions, values, warnings } = await plan({
      columns: [...fielddefsCols()],
      tables: {
        fielddefs: [
          {
            id: 3,
            name: 'cf_multi',
            type: 3,
            description: null,
            sortkey: 3,
            mandatory: 0,
            obsolete: 0,
            custom: 1,
          },
        ],
      },
      bugValues: [{ bug_id: 1 }],
    });

    expect(definitions.map((d) => d.name)).toEqual(['cf_multi']);
    expect(values).toEqual([]);
    expect(warnings.map((w) => w.code)).toContain('CF_MAP_MISSING');
  });
});

describe('value resolution', () => {
  it('matches select values by option text, never by option id', async () => {
    const { definitions, values, warnings } = await plan({
      columns: [...fielddefsCols(), ...bugCol('cf_sel')],
      tables: {
        fielddefs: [
          {
            id: 2,
            name: 'cf_sel',
            type: 2,
            description: null,
            sortkey: 1,
            mandatory: 0,
            obsolete: 0,
            custom: 1,
          },
        ],
      },
      bugValues: [
        { bug_id: 1, cf_sel: 'B' },
        { bug_id: 2, cf_sel: '1' },
        { bug_id: 3, cf_sel: 'a' },
      ],
      valueTables: {
        cf_sel: [
          { id: 1, value: 'A', sortkey: 1 },
          { id: 2, value: 'B', sortkey: 2 },
        ],
      },
    });

    // '1' is NOT resolved to value-table id 1 ('A'); 'a' does not match 'A' (case-sensitive).
    expect(values).toEqual([
      { bugId: 1, field: 'cf_sel', value: 'B' },
      { bugId: 2, field: 'cf_sel', value: '1' },
      { bugId: 3, field: 'cf_sel', value: 'a' },
    ]);
    expect(definitions[0]!.options.map((o) => [o.value, o.sortkey])).toEqual([
      ['A', 1],
      ['B', 2],
      ['1', 3],
      ['a', 4],
    ]);
    expect(warnings.filter((w) => w.code === 'CF_OPTION_ADDED').length).toBe(2);
  });

  it("skips '---' values: no row, no option added", async () => {
    const { definitions, values, warnings } = await plan({
      columns: [...fielddefsCols(), ...bugCol('cf_sel'), ...bugCol('cf_text')],
      tables: {
        fielddefs: [
          {
            id: 2,
            name: 'cf_sel',
            type: 2,
            description: null,
            sortkey: 1,
            mandatory: 0,
            obsolete: 0,
            custom: 1,
          },
          {
            id: 1,
            name: 'cf_text',
            type: 1,
            description: null,
            sortkey: 2,
            mandatory: 0,
            obsolete: 0,
            custom: 1,
          },
        ],
      },
      bugValues: [{ bug_id: 1, cf_sel: '---', cf_text: '---' }],
      valueTables: { cf_sel: [{ id: 1, value: 'A', sortkey: 1 }] },
    });

    expect(values).toEqual([]);
    expect(definitions.find((d) => d.name === 'cf_sel')!.options.map((o) => o.value)).toEqual([
      'A',
    ]);
    expect(warnings).toEqual([]);
  });
});

describe('DATE values are formatted as literal UTC, independent of the host timezone', () => {
  // The source reader hands over the dump's DATE literal as a UTC-midnight Date. Formatting it
  // with local getters day-shifts on negative-offset hosts; the planned 'YYYY-MM-DD' must be the
  // literal value under any process TZ (a process.env.TZ swap applies lazily to Date getters).
  it('plans a source DATE as its literal YYYY-MM-DD under any process TZ', async () => {
    const stub: Stub = {
      columns: [...fielddefsCols(), ...bugCol('cf_date')],
      tables: {
        fielddefs: [
          {
            id: 7,
            name: 'cf_date',
            type: 10,
            description: null,
            sortkey: 1,
            mandatory: 0,
            obsolete: 0,
            custom: 1,
          },
        ],
      },
      bugValues: [{ bug_id: 1, cf_date: new Date('2020-06-20T00:00:00.000Z') }],
    };
    const saved = process.env.TZ;
    try {
      process.env.TZ = 'UTC';
      const underUtc = (await plan(stub)).values;
      process.env.TZ = 'America/Los_Angeles';
      const underLosAngeles = (await plan(stub)).values;

      expect(underLosAngeles).toEqual(underUtc);
      expect(underUtc).toEqual([{ bugId: 1, field: 'cf_date', value: '2020-06-20' }]);
    } finally {
      if (saved === undefined) delete process.env.TZ;
      else process.env.TZ = saved;
    }
  });
});

describe('writeCustomFields', () => {
  /** Minimal in-memory stand-in for the Prisma delegates writeCustomFields touches. */
  function fakeDb() {
    const fields: { id: number; name: string; data: Record<string, unknown> }[] = [];
    const options: Record<string, unknown>[] = [];
    const maps: { entity: string; sourceId: number; targetId: number }[] = [];
    let nextId = 100;
    let nextOptionId = 500;
    const tx = {
      customField: {
        create: async ({ data }: { data: Record<string, unknown> }) => {
          const field = { id: nextId++, name: String(data.name), data };
          fields.push(field);
          return field;
        },
      },
      customFieldOption: {
        create: async ({ data }: { data: Record<string, unknown> }) => {
          options.push(data);
          return { id: nextOptionId++, ...data };
        },
      },
      importMap: {
        create: async ({
          data,
        }: {
          data: { entity: string; sourceId: number; targetId: number };
        }) => {
          maps.push(data);
          return data;
        },
      },
    };
    const prisma = {
      customField: { findMany: async () => fields.map(({ id, name }) => ({ id, name })) },
      importMap: {
        findMany: async ({ where }: { where: { entity: string } }) =>
          maps.filter((m) => m.entity === where.entity).map((m) => ({ ...m })),
      },
      $transaction: async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx),
    };
    return { prisma, fields, options, maps };
  }

  const plan = (over: Partial<CustomFieldPlan>): CustomFieldPlan => ({
    name: 'cf_a',
    type: 'TEXT',
    label: 'cf_a',
    description: null,
    sortkey: 0,
    isRequired: false,
    isActive: true,
    sourceId: 1,
    options: [],
    ...over,
  });

  const write = async (db: ReturnType<typeof fakeDb>, definitions: CustomFieldPlan[]) => {
    const { writeCustomFields } = await load();
    const report = new ReportBuilder({ dryRun: false });
    await writeCustomFields({ prisma: db.prisma, report } as never, definitions);
    return report.build();
  };

  it('creates definitions with isRequired/isActive from the plan and option sortkeys from the value table', async () => {
    const db = fakeDb();
    await write(db, [
      plan({ name: 'cf_a', sourceId: 7, isRequired: true, isActive: false, sortkey: 5 }),
      plan({ name: 'cf_sel', sourceId: 8, type: 'SELECT', options: [{ value: 'X', sortkey: 10 }] }),
    ]);

    expect(db.fields.map((f) => f.data)).toMatchObject([
      { name: 'cf_a', sortkey: 5, isRequired: true, isActive: false },
      { name: 'cf_sel', isRequired: false, isActive: true },
    ]);
    expect(db.options).toEqual([
      { fieldId: db.fields[1]!.id, value: 'X', sortkey: 10, isActive: true },
    ]);
  });

  it('imports a new inferred field on re-run even when its synthetic id is already mapped to another field', async () => {
    // Previous run: cf_bool and cf_foo were inferred as -1 and -2. A new column that sorts earlier
    // shifts the synthetic ids: cf_a plans -1, cf_bool -2, cf_foo -3.
    const db = fakeDb();
    db.fields.push({ id: 10, name: 'cf_bool', data: {} }, { id: 11, name: 'cf_foo', data: {} });
    db.maps.push(
      { entity: 'customfield', sourceId: -1, targetId: 10 },
      { entity: 'customfield', sourceId: -2, targetId: 11 },
    );

    const report = await write(db, [
      plan({ name: 'cf_a', sourceId: -1 }),
      plan({ name: 'cf_bool', sourceId: -2 }),
      plan({ name: 'cf_foo', sourceId: -3 }),
    ]);

    expect(db.fields.map((f) => f.name)).toEqual(['cf_bool', 'cf_foo', 'cf_a']);
    const imported = db.maps.find((m) => m.targetId === db.fields[2]!.id)!;
    expect(imported.entity).toBe('customfield');
    expect([-1, -2]).not.toContain(imported.sourceId);
    expect(report.entities).toMatchObject({ customfield: { written: 1, skipped: 2 } });
  });

  it('matches existing definitions by name before assigning any id', async () => {
    const db = fakeDb();
    db.fields.push({ id: 11, name: 'cf_foo', data: {} });
    db.maps.push({ entity: 'customfield', sourceId: -2, targetId: 11 });

    const report = await write(db, [plan({ name: 'cf_foo', sourceId: -5 })]);

    expect(db.fields.map((f) => f.name)).toEqual(['cf_foo']);
    expect(db.maps).toHaveLength(1);
    expect(report.entities).toMatchObject({ customfield: { written: 0, skipped: 1 } });
  });
});
