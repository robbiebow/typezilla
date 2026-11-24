/**
 * M3 task 52 (RED, unit): importer time tracking.
 *
 * Contract for the builder:
 *
 * A. Source columns. `estimated_time` and `remaining_time` (bugs) and `work_time`
 *    (longdescs) are Bugzilla 5.2 decimal(7,2) columns
 *    (test/fidelity/bz52-full.sql) absent from M0-era sources. They are
 *    declared optional-only, matching the older precedent
 *    (attachments.ispatch, longdescs.extra_data): present in
 *    OPTIONAL_SOURCE_COLUMNS, never in SOURCE_COLUMNS (no double declaration),
 *    so they are selected when present and never required by preflight.
 *
 * B. Transforms. `transform/bug.ts` gains
 *    `mapBugTime({ estimated_time, remaining_time })` ->
 *    `{ estimatedTime, remainingTime }`, and `transform/comment.ts` gains
 *    `mapCommentWorkTime({ work_time })` -> `{ workTime }`. Decimal strings
 *    pass through unchanged (never through a float), null stays null, and
 *    `'0.00'` remains `'0.00'` rather than being treated as absent.
 *
 * C. Writer. `writeBugBatch` includes `estimatedTime`/`remainingTime` in bug
 *    rows and `workTime` in comment rows when those source columns are
 *    present. An M0-shaped row without time columns still imports, with those
 *    target fields absent/undefined rather than fabricated as `'0'`.
 */
import { describe, expect, it } from 'vitest';
import { ReportBuilder } from '../../../src/import/report';

/* Dynamic imports: missing exports fail each test, not collection of the file. */
const loadColumns = () =>
  import(/* @vite-ignore */ '../../../src/import/source/columns') as Promise<
    typeof import('../../../src/import/source/columns')
  >;
const loadBugTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/bug') as Promise<
    typeof import('../../../src/import/transform/bug')
  >;
const loadCommentTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/comment') as Promise<
    typeof import('../../../src/import/transform/comment')
  >;
const loadBugWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/bugs') as Promise<
    typeof import('../../../src/import/writers/bugs')
  >;

describe('time tracking source column declarations (optional-only)', () => {
  it('declares estimated_time and remaining_time on bugs as optional, not in SOURCE_COLUMNS', async () => {
    const { OPTIONAL_SOURCE_COLUMNS, SOURCE_COLUMNS } = await loadColumns();

    expect(OPTIONAL_SOURCE_COLUMNS.bugs).toEqual(expect.arrayContaining(['estimated_time', 'remaining_time']));
    expect(SOURCE_COLUMNS.bugs).not.toContain('estimated_time');
    expect(SOURCE_COLUMNS.bugs).not.toContain('remaining_time');
  });

  it('declares work_time on longdescs as optional, not in SOURCE_COLUMNS', async () => {
    const { OPTIONAL_SOURCE_COLUMNS, SOURCE_COLUMNS } = await loadColumns();

    expect(OPTIONAL_SOURCE_COLUMNS.longdescs).toContain('work_time');
    expect(SOURCE_COLUMNS.longdescs).not.toContain('work_time');
  });

  it('never double-declares a column in both SOURCE_COLUMNS and OPTIONAL_SOURCE_COLUMNS', async () => {
    const { OPTIONAL_SOURCE_COLUMNS, SOURCE_COLUMNS } = await loadColumns();

    const doubled = Object.entries(OPTIONAL_SOURCE_COLUMNS).flatMap(([table, cols]) =>
      cols.filter((column) => SOURCE_COLUMNS[table]?.includes(column)),
    );

    expect(doubled).toEqual([]);
  });
});

describe('time tracking transforms', () => {
  it('mapBugTime passes decimal strings through without float conversion', async () => {
    const { mapBugTime } = await loadBugTransform();

    expect(mapBugTime({ estimated_time: '123.45', remaining_time: '67.80' })).toEqual({
      estimatedTime: '123.45',
      remainingTime: '67.80',
    });
  });

  it('mapBugTime preserves null values', async () => {
    const { mapBugTime } = await loadBugTransform();

    expect(mapBugTime({ estimated_time: null, remaining_time: null })).toEqual({
      estimatedTime: null,
      remainingTime: null,
    });
  });

  it("mapBugTime does not drop a '0.00' value", async () => {
    const { mapBugTime } = await loadBugTransform();

    expect(mapBugTime({ estimated_time: '0.00', remaining_time: '0.00' })).toEqual({
      estimatedTime: '0.00',
      remainingTime: '0.00',
    });
  });

  it('mapCommentWorkTime passes a decimal string through without float conversion', async () => {
    const { mapCommentWorkTime } = await loadCommentTransform();

    expect(mapCommentWorkTime({ work_time: '2.75' })).toEqual({ workTime: '2.75' });
  });

  it('mapCommentWorkTime preserves null', async () => {
    const { mapCommentWorkTime } = await loadCommentTransform();

    expect(mapCommentWorkTime({ work_time: null })).toEqual({ workTime: null });
  });

  it("mapCommentWorkTime does not drop a '0.00' value", async () => {
    const { mapCommentWorkTime } = await loadCommentTransform();

    expect(mapCommentWorkTime({ work_time: '0.00' })).toEqual({ workTime: '0.00' });
  });
});

describe('writeBugBatch time tracking fields', () => {
  type Row = Record<string, unknown>;

  /** Minimal in-memory prisma capturing the rows written by one bug batch. */
  function fakeDb() {
    const created = { bugs: [] as Row[], comments: [] as Row[] };
    const maps: Record<string, Map<number, number>> = {
      bug: new Map(),
      product: new Map([[10, 100]]),
      component: new Map([[20, 200]]),
      keyword: new Map(),
      group: new Map(),
    };
    const record = (table: keyof typeof created, data: Row[]) => {
      created[table].push(...data);
      return { count: data.length };
    };
    const prisma = {
      importMap: {
        findMany: async ({ where }: { where: { entity: string } }) =>
          [...(maps[where.entity] ?? new Map<number, number>())].map(([sourceId, targetId]) => ({
            entity: where.entity,
            sourceId,
            targetId,
          })),
      },
      version: { findMany: async () => [] },
      milestone: { findMany: async () => [] },
      $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
        fn({
          bug: { createMany: async ({ data }: { data: Row[] }) => record('bugs', data) },
          bugComment: { createMany: async ({ data }: { data: Row[] }) => record('comments', data) },
          bugCc: { createMany: async () => ({ count: 0 }) },
          bugKeyword: { createMany: async () => ({ count: 0 }) },
          bugActivity: { createMany: async () => ({ count: 0 }) },
          bugCustomValue: { createMany: async () => ({ count: 0 }) },
          bugGroup: { createMany: async () => ({ count: 0 }) },
          importMap: { createMany: async () => ({ count: 0 }) },
        }),
    };
    return { prisma, created };
  }

  const bug = (time: Row = {}): Row => ({
    bug_id: 1,
    assigned_to: null,
    bug_status: 'NEW',
    resolution: null,
    short_desc: 'tracked bug',
    op_sys: 'All',
    rep_platform: 'All',
    priority: 'P2',
    bug_severity: 'normal',
    product_id: 10,
    component_id: 20,
    version: 'unspecified',
    target_milestone: '---',
    reporter: 1,
    qa_contact: null,
    status_whiteboard: null,
    everconfirmed: 0,
    deadline: null,
    creation_ts: new Date('2026-01-01T00:00:00Z'),
    delta_ts: new Date('2026-01-01T00:00:00Z'),
    ...time,
  });

  const comment = (time: Row = {}): Row => ({
    comment_id: 5,
    bug_id: 1,
    who: 1,
    bug_when: new Date('2026-01-01T01:00:00Z'),
    thetext: 'worked on it',
    isprivate: 0,
    type: 0,
    ...time,
  });

  const write = async (db: ReturnType<typeof fakeDb>, bugRow: Row, commentRow: Row) => {
    const { writeBugBatch } = await loadBugWriter();
    await writeBugBatch({ prisma: db.prisma, report: new ReportBuilder({ dryRun: false }) } as never, {
      bugs: [bugRow],
      comments: [commentRow],
      cc: [],
      keywords: [],
      activity: [],
      lookups: {
        userEmail: (id: number) => `user${id}@example.com`,
        fieldName: (id: number) => `field${id}`,
      },
    } as never);
  };

  it('writes source estimated/remaining time on the bug and work time on its comment', async () => {
    const db = fakeDb();

    await write(
      db,
      bug({ estimated_time: '12.50', remaining_time: '4.25' }),
      comment({ work_time: '8.25' }),
    );

    expect(db.created.bugs).toHaveLength(1);
    expect(db.created.bugs[0]).toMatchObject({ estimatedTime: '12.50', remainingTime: '4.25' });
    expect(db.created.comments).toHaveLength(1);
    expect(db.created.comments[0]).toMatchObject({ workTime: '8.25' });
  });

  it('imports an M0-shaped row without inventing zero time values', async () => {
    const db = fakeDb();

    await write(db, bug(), comment());

    expect(db.created.bugs).toHaveLength(1);
    expect(db.created.bugs[0]!.estimatedTime).toBeUndefined();
    expect(db.created.bugs[0]!.remainingTime).toBeUndefined();
    expect(db.created.bugs[0]!.estimatedTime).not.toBe('0');
    expect(db.created.bugs[0]!.remainingTime).not.toBe('0');
    expect(db.created.comments).toHaveLength(1);
    expect(db.created.comments[0]!.workTime).toBeUndefined();
  });
});
