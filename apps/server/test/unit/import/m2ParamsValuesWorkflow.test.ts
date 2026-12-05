/**
 * M2 task 41 (RED, unit): importer parameters, editable value lists and
 * data-driven workflow transitions.
 *
 * Contract for the builder (task 42):
 *
 * A. Parameters (`src/import/transform/params.ts` + `src/import/writers/params.ts`).
 *    Bugzilla 5.2 stores parameters in `data/params` (JSON), not a DB table;
 *    the source reader hands them over as a plain name -> value record.
 *      - `planParameters(raw: Record<string, unknown>)` returns
 *        `{ parameters: { name: string; value: string }[]; unknown: string[] }`
 *        where `value` is the canonical string form (boolean -> '1'/'0',
 *        string array -> comma-joined, string/number -> String(v)); names not
 *        in the shared PARAM_REGISTRY are excluded and listed in `unknown`.
 *      - `writeParameters(ctx, { parameters })` upserts each parameter into
 *        `SystemParameter` (name key), counts entity 'parameter', and skips a
 *        value the registry rejects with an ImportWarning code
 *        'PARAM_VALUE_SKIPPED' (the import continues).
 *
 * B. Editable value lists (`src/import/transform/values.ts` + writers/values.ts).
 *    Bugzilla 5.2 replaced the hard-coded severity/priority/platform/OS/status/
 *    resolution lists with per-field value tables (id, value, sortkey, isactive,
 *    visibility_value_id; bug_status additionally has is_open). Target model:
 *    `FieldValue` (field, value, sortkey, isActive, visibilityValue, isTerminal).
 *      - `VALUE_LIST_TABLES` maps the six source tables to FieldValue field
 *        names: bug_status -> status, resolution -> resolution,
 *        bug_severity -> severity, priority -> priority, rep_platform -> platform,
 *        op_sys -> os.
 *      - `mapValueListRow(field, row, resolveVisibility, warn?)` maps one row;
 *        `visibility_value_id` resolves to the VALUE of the referenced row in
 *        the SAME list (`resolveVisibility(id)`), null when the id is unknown
 *        (warning 'VISIBILITY_VALUE_UNRESOLVED'). `isTerminal` is true only for
 *        the status field with is_open = 0.
 *      - `writeFieldValues(ctx, rows)` matches by the (field, value) natural
 *        key: existing rows count as skipped, new rows are created; entity
 *        'fieldValue'.
 *
 * C. Workflow transitions (`transform/values.ts` + writers/values.ts).
 *    `status_workflow` (old_status, new_status, require_comment) ->
 *    `WorkflowTransition` (fromStatus, toStatus, commentRequired).
 *      - `mapStatusWorkflow(rows, statusById, warn?)` resolves both status ids
 *        through `statusById(id)` (the bug_status value map). A NULL old_status
 *        is the initial transition: fromStatus ''. An unresolvable id drops the
 *        row with warning 'WORKFLOW_STATUS_UNRESOLVED'.
 *      - `writeWorkflowTransitions(ctx, rows)` matches by (fromStatus, toStatus);
 *        entity 'workflowTransition'.
 *
 * Rows below are the real Bugzilla 5.2 shapes (test/fidelity/bz52-full.sql).
 */
import { describe, expect, it } from 'vitest';
import { ReportBuilder, type ImportWarning } from '../../../src/import/report';

/* Dynamic imports: a missing module fails each test, not the whole file. */
const loadParamsTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/params') as Promise<
    typeof import('../../../src/import/transform/params')
  >;
const loadValuesTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/values') as Promise<
    typeof import('../../../src/import/transform/values')
  >;
const loadParamsWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/params') as Promise<
    typeof import('../../../src/import/writers/params')
  >;
const loadValuesWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/values') as Promise<
    typeof import('../../../src/import/writers/values')
  >;

const warnings = () => {
  const list: ImportWarning[] = [];
  return { list, warn: (w: ImportWarning) => list.push(w) };
};

/* ------------------------------ A. parameters ------------------------------ */

describe('planParameters (data/params JSON -> SystemParameter rows)', () => {
  it('canonicalizes a boolean parameter value to "1"/"0"', async () => {
    const { planParameters } = await loadParamsTransform();
    const { parameters } = planParameters({ ssl_redirect: true, requirelogin: false });

    expect(parameters).toEqual(
      expect.arrayContaining([
        { name: 'ssl_redirect', value: '1' },
        { name: 'requirelogin', value: '0' },
      ]),
    );
  });

  it('joins a multi-value parameter with commas', async () => {
    const { planParameters } = await loadParamsTransform();
    const { parameters } = planParameters({ user_verify_class: ['DB', 'LDAP'] });

    expect(parameters).toContainEqual({ name: 'user_verify_class', value: 'DB,LDAP' });
  });

  it('keeps string values verbatim', async () => {
    const { planParameters } = await loadParamsTransform();
    const { parameters } = planParameters({ urlbase: 'https://bugs.example.com/' });

    expect(parameters).toContainEqual({ name: 'urlbase', value: 'https://bugs.example.com/' });
  });

  it('excludes names outside the parameter registry and reports them as unknown', async () => {
    const { planParameters } = await loadParamsTransform();
    const { parameters, unknown } = planParameters({
      urlbase: 'https://x/',
      not_a_bugzilla_param: 'whatever',
    });

    expect(parameters.map((p) => p.name)).toEqual(['urlbase']);
    expect(unknown).toEqual(['not_a_bugzilla_param']);
  });
});

describe('writeParameters', () => {
  /** Minimal in-memory stand-in for the Prisma delegates writeParameters touches. */
  function fakeDb() {
    const upserts: { name: string; value: string }[] = [];
    const stored = new Map<string, string>();
    const prisma = {
      systemParameter: {
        upsert: async ({
          where,
          create,
        }: {
          where: { name: string };
          create: { name: string; value: string };
        }) => {
          upserts.push(create);
          stored.set(where.name, create.value);
          return create;
        },
      },
    };
    return { prisma, upserts, stored };
  }

  const write = async (
    db: ReturnType<typeof fakeDb>,
    parameters: { name: string; value: string }[],
  ) => {
    const { writeParameters } = await loadParamsWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeParameters({ prisma: db.prisma, report } as never, { parameters });
    return report.build();
  };

  it('upserts every known parameter and counts it written', async () => {
    const db = fakeDb();
    const report = await write(db, [
      { name: 'urlbase', value: 'https://x/' },
      { name: 'ssl_redirect', value: '1' },
    ]);

    expect(db.upserts).toEqual([
      { name: 'urlbase', value: 'https://x/' },
      { name: 'ssl_redirect', value: '1' },
    ]);
    expect(report.entities).toMatchObject({ parameter: { written: 2 } });
  });

  it('skips a value the registry rejects, warns PARAM_VALUE_SKIPPED and continues', async () => {
    const db = fakeDb();
    const report = await write(db, [
      { name: 'ssl_redirect', value: 'maybe' },
      { name: 'urlbase', value: 'https://x/' },
    ]);

    expect(Object.fromEntries(db.stored)).toEqual({ urlbase: 'https://x/' });
    expect(report.entities).toMatchObject({ parameter: { written: 1 } });
    expect(report.warnings.map((w) => w.code)).toContain('PARAM_VALUE_SKIPPED');
  });
});

/* -------------------------- B. editable value lists -------------------------- */

/** Real bug_status rows from test/fidelity/bz52-full.sql (5.2 columns). */
const statusRows = [
  { id: 1, value: 'UNCONFIRMED', sortkey: 100, isactive: 1, visibility_value_id: null, is_open: 1 },
  { id: 4, value: 'RESOLVED', sortkey: 400, isactive: 1, visibility_value_id: null, is_open: 0 },
  { id: 5, value: 'VERIFIED', sortkey: 500, isactive: 0, visibility_value_id: null, is_open: 0 },
];

describe('VALUE_LIST_TABLES (source table -> FieldValue field)', () => {
  it('maps the six Bugzilla 5.2 value-list tables', async () => {
    const { VALUE_LIST_TABLES } = await loadValuesTransform();
    expect(VALUE_LIST_TABLES).toEqual({
      bug_status: 'status',
      resolution: 'resolution',
      bug_severity: 'severity',
      priority: 'priority',
      rep_platform: 'platform',
      op_sys: 'os',
    });
  });
});

describe('mapValueListRow', () => {
  it('maps a bug_status row and marks closed statuses terminal (is_open = 0)', async () => {
    const { mapValueListRow } = await loadValuesTransform();
    const mapped = mapValueListRow('status', statusRows[1], () => null);

    expect(mapped).toEqual({
      field: 'status',
      value: 'RESOLVED',
      sortkey: 400,
      isActive: true,
      visibilityValue: null,
      isTerminal: true,
    });
  });

  it('maps an open status as not terminal and an inactive value as inactive', async () => {
    const { mapValueListRow } = await loadValuesTransform();
    expect(mapValueListRow('status', statusRows[0], () => null).isTerminal).toBe(false);
    expect(mapValueListRow('status', statusRows[2], () => null).isActive).toBe(false);
  });

  it('maps a non-status row (bug_severity) without terminality', async () => {
    const { mapValueListRow } = await loadValuesTransform();
    const mapped = mapValueListRow(
      'severity',
      { id: 3, value: 'major', sortkey: 300, isactive: 1, visibility_value_id: null },
      () => null,
    );

    expect(mapped).toEqual({
      field: 'severity',
      value: 'major',
      sortkey: 300,
      isActive: true,
      visibilityValue: null,
      isTerminal: false,
    });
  });

  it('resolves visibility_value_id to the referenced value in the same list', async () => {
    const { mapValueListRow } = await loadValuesTransform();
    const byId = new Map(statusRows.map((r) => [r.id, r.value]));
    const mapped = mapValueListRow(
      'status',
      { id: 6, value: 'IN_TEST', sortkey: 600, isactive: 1, visibility_value_id: 1 },
      (id) => byId.get(id) ?? null,
    );

    expect(mapped.visibilityValue).toBe('UNCONFIRMED');
  });

  it('imports null visibility when the referenced value id is unknown, with a warning', async () => {
    const { mapValueListRow } = await loadValuesTransform();
    const { list, warn } = warnings();
    const mapped = mapValueListRow(
      'status',
      { id: 6, value: 'IN_TEST', sortkey: 600, isactive: 1, visibility_value_id: 99 },
      () => null,
      warn,
    );

    expect(mapped.visibilityValue).toBeNull();
    expect(list.map((w) => w.code)).toContain('VISIBILITY_VALUE_UNRESOLVED');
  });
});

describe('writeFieldValues', () => {
  function fakeDb() {
    const created: Record<string, unknown>[] = [];
    const existing = new Set<string>();
    const key = (r: { field: string; value: string }) => `${r.field}\u0000${r.value}`;
    const fieldValue = {
      findUnique: async ({
        where,
      }: {
        where: { field_value: { field: string; value: string } };
      }) => (existing.has(key(where.field_value)) ? { ...where.field_value } : null),
      create: async ({ data }: { data: { field: string; value: string } }) => {
        existing.add(key(data));
        created.push(data);
        return data;
      },
    };
    return { prisma: { fieldValue }, created };
  }

  const write = async (db: ReturnType<typeof fakeDb>, rows: Record<string, unknown>[]) => {
    const { writeFieldValues } = await loadValuesWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeFieldValues({ prisma: db.prisma, report } as never, rows as never);
    return report.build();
  };

  const row = (over: Record<string, unknown> = {}) => ({
    field: 'status',
    value: 'RESOLVED',
    sortkey: 400,
    isActive: true,
    visibilityValue: null,
    isTerminal: true,
    ...over,
  });

  it('creates new values with their natural key and counts them written', async () => {
    const db = fakeDb();
    const report = await write(db, [
      row(),
      row({ field: 'severity', value: 'major', sortkey: 300, isTerminal: false }),
    ]);

    expect(db.created).toEqual([
      row(),
      row({ field: 'severity', value: 'major', sortkey: 300, isTerminal: false }),
    ]);
    expect(report.entities).toMatchObject({ fieldValue: { written: 2 } });
  });

  it('skips a value already present under the same (field, value) key', async () => {
    const db = fakeDb();
    await write(db, [row()]);
    const report = await write(db, [row()]);

    expect(db.created).toHaveLength(1);
    expect(report.entities).toMatchObject({ fieldValue: { skipped: 1, written: 0 } });
  });
});

/* ------------------------- C. workflow transitions ------------------------- */

describe('mapStatusWorkflow (status_workflow -> WorkflowTransition)', () => {
  const statusById = new Map([
    [1, 'UNCONFIRMED'],
    [2, 'CONFIRMED'],
    [4, 'RESOLVED'],
  ]);
  const resolve = (id: number | null) => (id === null ? '' : (statusById.get(id) ?? null));

  it('maps a legal transition pair with require_comment', async () => {
    const { mapStatusWorkflow } = await loadValuesTransform();
    const mapped = mapStatusWorkflow(
      [{ old_status: 2, new_status: 4, require_comment: 1 }],
      resolve,
    );

    expect(mapped).toEqual([
      { fromStatus: 'CONFIRMED', toStatus: 'RESOLVED', commentRequired: true },
    ]);
  });

  it('maps a NULL old_status to the empty initial fromStatus', async () => {
    const { mapStatusWorkflow } = await loadValuesTransform();
    const mapped = mapStatusWorkflow(
      [{ old_status: null, new_status: 1, require_comment: 0 }],
      resolve,
    );

    expect(mapped).toEqual([{ fromStatus: '', toStatus: 'UNCONFIRMED', commentRequired: false }]);
  });

  it('drops a row whose status id does not resolve, with a WORKFLOW_STATUS_UNRESOLVED warning', async () => {
    const { mapStatusWorkflow } = await loadValuesTransform();
    const { list, warn } = warnings();
    const mapped = mapStatusWorkflow(
      [
        { old_status: 2, new_status: 4, require_comment: 0 },
        { old_status: 2, new_status: 99, require_comment: 0 },
      ],
      resolve,
      warn,
    );

    expect(mapped).toEqual([
      { fromStatus: 'CONFIRMED', toStatus: 'RESOLVED', commentRequired: false },
    ]);
    expect(list.map((w) => w.code)).toContain('WORKFLOW_STATUS_UNRESOLVED');
  });
});

describe('writeWorkflowTransitions', () => {
  function fakeDb() {
    const created: Record<string, unknown>[] = [];
    const existing = new Set<string>();
    const key = (r: { fromStatus: string; toStatus: string }) =>
      `${r.fromStatus}\u0000${r.toStatus}`;
    const workflowTransition = {
      findUnique: async ({
        where,
      }: {
        where: { fromStatus_toStatus: { fromStatus: string; toStatus: string } };
      }) =>
        existing.has(key(where.fromStatus_toStatus)) ? { ...where.fromStatus_toStatus } : null,
      create: async ({ data }: { data: { fromStatus: string; toStatus: string } }) => {
        existing.add(key(data));
        created.push(data);
        return data;
      },
    };
    return { prisma: { workflowTransition }, created };
  }

  const write = async (db: ReturnType<typeof fakeDb>, rows: Record<string, unknown>[]) => {
    const { writeWorkflowTransitions } = await loadValuesWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeWorkflowTransitions({ prisma: db.prisma, report } as never, rows as never);
    return report.build();
  };

  const row = (fromStatus: string) => ({ fromStatus, toStatus: 'RESOLVED', commentRequired: true });

  it('creates transitions by their (fromStatus, toStatus) key', async () => {
    const db = fakeDb();
    const report = await write(db, [row('CONFIRMED'), row('IN_PROGRESS')]);

    expect(db.created).toEqual([row('CONFIRMED'), row('IN_PROGRESS')]);
    expect(report.entities).toMatchObject({ workflowTransition: { written: 2 } });
  });

  it('skips a transition that already exists', async () => {
    const db = fakeDb();
    await write(db, [row('CONFIRMED')]);
    const report = await write(db, [row('CONFIRMED')]);

    expect(db.created).toHaveLength(1);
    expect(report.entities).toMatchObject({ workflowTransition: { skipped: 1, written: 0 } });
  });
});
