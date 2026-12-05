/**
 * pv3 M5 task 87 RED: writer fidelity for mail preferences, component watches
 * and the complete whine event -> query -> schedule graph.
 *
 * The happy-path rows are the real rows in test/fidelity/bz52-full.sql. The
 * writer boundary is writers/m5.ts `writeM5`; no schema or writer exists yet.
 */
import { describe, expect, it } from 'vitest';
import { ReportBuilder } from '../../../src/import/report';
import { defaultEnabledCells } from '@typezilla/shared';

const loadM5Writer = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/m5') as Promise<
    typeof import('../../../src/import/writers/m5')
  >;

type Row = Record<string, any>;

function fakeDb(opts: { rejectMapEntity?: string } = {}) {
  const maps: Row[] = [
    { entity: 'user', sourceId: 2, targetId: 102 },
    { entity: 'user', sourceId: 4, targetId: 104 },
    { entity: 'user', sourceId: 5, targetId: 105 },
    { entity: 'component', sourceId: 2, targetId: 202 },
    { entity: 'group', sourceId: 8, targetId: 108 },
    { entity: 'savedSearch', sourceId: 1, targetId: 1001 },
    { entity: 'savedSearch', sourceId: 2, targetId: 1002 },
  ];
  const created = {
    emailPreferences: [] as Row[],
    componentWatches: [] as Row[],
    whineEvents: [] as Row[],
    whineQueries: [] as Row[],
    whineSchedules: [] as Row[],
    watchUsers: [] as Row[],
  };
  // Transaction bookkeeping: ops recorded while a $transaction callback runs,
  // plus a snapshot/rollback of every append-only list so a failed transaction
  // leaves no partial effects (the Prisma contract the writer relies on).
  let active: { ops: string[]; mapRows: Row[] } | null = null;
  const transactions: { ops: string[]; mapRows: Row[] }[] = [];
  const importMap = {
    findMany: async ({ where }: { where: { entity: string } }) =>
      maps.filter((row) => row.entity === where.entity).map((row) => ({ ...row })),
    findUnique: async ({
      where,
    }: {
      where: { entity_sourceId: { entity: string; sourceId: number } };
    }) => {
      const { entity, sourceId } = where.entity_sourceId;
      return maps.find((row) => row.entity === entity && row.sourceId === sourceId) ?? null;
    },
    create: async ({ data }: { data: Row }) => {
      if (opts.rejectMapEntity && data.entity === opts.rejectMapEntity) {
        throw new Error(`simulated ImportMap failure for ${data.entity}`);
      }
      if (maps.some((row) => row.entity === data.entity && row.sourceId === data.sourceId)) {
        throw new Error(`duplicate ImportMap ${data.entity}/${data.sourceId}`);
      }
      if (active) active.ops.push('importMap.create');
      active?.mapRows.push({ ...data });
      maps.push({ ...data });
      return data;
    },
  };
  const createMapped = (model: string, list: Row[], nextId: number) => ({
    create: async ({ data }: { data: Row }) => {
      active?.ops.push(`${model}.create`);
      const row = { id: nextId + list.length, ...data };
      list.push(row);
      return row;
    },
  });
  const createManyUnique = (list: Row[], key: (row: Row) => string) => ({
    createMany: async ({ data, skipDuplicates }: { data: Row[]; skipDuplicates: boolean }) => {
      expect(skipDuplicates).toBe(true);
      const fresh = data.filter((row) => !list.some((old) => key(old) === key(row)));
      list.push(...fresh.map((row) => ({ ...row })));
      return { count: fresh.length };
    },
  });
  const prisma: Row & {
    $transaction: (fn: (tx: unknown) => Promise<unknown>) => Promise<unknown>;
  } = {
    importMap,
    emailPreference: createManyUnique(
      created.emailPreferences,
      (row) => `${row.userId}/${row.event}`,
    ),
    componentWatch: createManyUnique(
      created.componentWatches,
      (row) => `${row.userId}/${row.componentId}`,
    ),
    whineEvent: createMapped('whineEvent', created.whineEvents, 3000),
    whineQuery: createMapped('whineQuery', created.whineQueries, 4000),
    whineSchedule: createMapped('whineSchedule', created.whineSchedules, 5000),
    watchUser: createManyUnique(created.watchUsers, (row) => `${row.watcherId}/${row.watchedId}`),
    $transaction: async (fn) => {
      const snapshot = {
        maps: maps.length,
        events: created.whineEvents.length,
        queries: created.whineQueries.length,
        schedules: created.whineSchedules.length,
      };
      active = { ops: [], mapRows: [] };
      try {
        const result = await fn(prisma);
        transactions.push({ ops: [...active.ops], mapRows: [...active.mapRows] });
        return result;
      } catch (error) {
        maps.length = snapshot.maps;
        created.whineEvents.length = snapshot.events;
        created.whineQueries.length = snapshot.queries;
        created.whineSchedules.length = snapshot.schedules;
        throw error;
      } finally {
        active = null;
      }
    },
  };
  return { prisma, maps, created, transactions };
}

const NEXT_RUN = new Date('2020-06-21T02:00:00.000Z');
const realInput = (): Row => ({
  emailSettings: [
    { user_id: 2, relationship: 100, event: 100 },
    { user_id: 2, relationship: 100, event: 101 },
  ],
  componentWatches: [{ user_id: 5, component_id: 2 }],
  whineEvents: [
    {
      id: 3,
      owner_userid: 4,
      subject: 'Seed weekly whine',
      body: 'Seed whine body',
      mailifnobugs: 0,
    },
  ],
  namedQueries: [{ id: 1, userid: 4, name: 'Seed open bugs', query: 'bug_status=CONFIRMED' }],
  whineQueries: [
    {
      id: 3,
      eventid: 3,
      query_name: 'Seed open bugs',
      sortkey: 0,
      onemailperbug: 0,
      title: 'Open seed bugs',
    },
  ],
  whineSchedules: [
    {
      id: 5,
      eventid: 3,
      run_day: 'Sun',
      run_time: '02:00',
      run_next: NEXT_RUN,
      mailto: 5,
      mailto_type: 0,
    },
    {
      id: 6,
      eventid: 3,
      run_day: 'Sun',
      run_time: '02:00',
      run_next: NEXT_RUN,
      mailto: 8,
      mailto_type: 1,
    },
  ],
});
const emptyInput = (): Row => ({
  componentWatches: [],
  namedQueries: [],
  whineEvents: [],
  whineQueries: [],
  whineSchedules: [],
});

/**
 * The `enabled: false` rows the M5 importer materializes for a target user:
 * every canonical 5.2 default-enabled cell the source user LACKS (their opt-out
 * of an otherwise-on default). Cells present in the source are mirrored as
 * `enabled: true` and never appear here; default-disabled cells (51, CC for
 * non-reporters) need no row at all.
 */
const materializedOptOuts = (targetId: number, sourceCells: Row[]) =>
  defaultEnabledCells()
    .filter(
      ({ relationship, event }) =>
        !sourceCells.some(
          (row) => Number(row.relationship) === relationship && Number(row.event) === event,
        ),
    )
    .map(({ relationship, event }) => ({
      userId: targetId,
      event: `${relationship}:${event}`,
      enabled: false,
    }));

async function write(db: ReturnType<typeof fakeDb>, input: Row) {
  const report = new ReportBuilder({ dryRun: false });
  const { writeM5 } = await loadM5Writer();
  await writeM5({ prisma: db.prisma, report } as never, input);
  return report.build();
}

describe('writeM5 email_setting fidelity', () => {
  it('imports each enabled relationship/event cell under the exact composite event key through the user ImportMap', async () => {
    const db = fakeDb();
    const sourceCells = realInput().emailSettings;

    const report = await write(db, { ...emptyInput(), emailSettings: sourceCells });

    // Source cells are mirrored as enabled rows...
    expect(db.created.emailPreferences.filter((row) => row.enabled === true)).toEqual([
      { userId: 102, event: '100:100', enabled: true },
      { userId: 102, event: '100:101', enabled: true },
    ]);
    // ...and the absent default-enabled cells of EVERY imported user are
    // materialized as opt-out rows (user 2 has source cells; 4 and 5 none).
    expect(db.created.emailPreferences.filter((row) => row.enabled === false)).toEqual([
      ...materializedOptOuts(102, sourceCells),
      ...materializedOptOuts(104, []),
      ...materializedOptOuts(105, []),
    ]);
    expect(report.entities.emailPreference).toMatchObject({
      read: 2,
      written:
        2 +
        materializedOptOuts(102, sourceCells).length +
        materializedOptOuts(104, []).length +
        materializedOptOuts(105, []).length,
      skipped: 0,
    });
  });

  it('materializes an opt-out row for every default-enabled cell absent from email_setting', async () => {
    const db = fakeDb();
    const sourceCells = [{ user_id: 2, relationship: 2, event: 51 }];

    await write(db, { ...emptyInput(), emailSettings: sourceCells });

    // The source cell (a changed-by-me opt-in beyond the default) is enabled;
    // every other default-enabled cell of user 2 (and all of 4 and 5) is off.
    expect(db.created.emailPreferences).toEqual([
      { userId: 102, event: '2:51', enabled: true },
      ...materializedOptOuts(102, sourceCells),
      ...materializedOptOuts(104, []),
      ...materializedOptOuts(105, []),
    ]);
  });

  it('materializes a fully opted-out user (no email_setting rows) as all default cells disabled', async () => {
    const db = fakeDb();

    await write(db, { ...emptyInput(), emailSettings: [] });

    expect(db.created.emailPreferences.filter((row) => row.enabled === true)).toEqual([]);
    expect(db.created.emailPreferences).toEqual([
      ...materializedOptOuts(102, []),
      // Full literal oracle for user 104, pinned independently of
      // defaultEnabledCells()/the materializedOptOuts() helper so a systematic
      // change to the opt-out formula cannot move the goalposts here.
      { userId: 104, event: '0:0', enabled: false },
      { userId: 104, event: '0:1', enabled: false },
      { userId: 104, event: '0:2', enabled: false },
      { userId: 104, event: '0:3', enabled: false },
      { userId: 104, event: '0:4', enabled: false },
      { userId: 104, event: '0:5', enabled: false },
      { userId: 104, event: '0:6', enabled: false },
      { userId: 104, event: '0:7', enabled: false },
      { userId: 104, event: '0:9', enabled: false },
      { userId: 104, event: '0:10', enabled: false },
      { userId: 104, event: '0:11', enabled: false },
      { userId: 104, event: '0:50', enabled: false },
      { userId: 104, event: '1:0', enabled: false },
      { userId: 104, event: '1:1', enabled: false },
      { userId: 104, event: '1:2', enabled: false },
      { userId: 104, event: '1:3', enabled: false },
      { userId: 104, event: '1:4', enabled: false },
      { userId: 104, event: '1:5', enabled: false },
      { userId: 104, event: '1:6', enabled: false },
      { userId: 104, event: '1:7', enabled: false },
      { userId: 104, event: '1:9', enabled: false },
      { userId: 104, event: '1:10', enabled: false },
      { userId: 104, event: '1:11', enabled: false },
      { userId: 104, event: '1:50', enabled: false },
      { userId: 104, event: '2:0', enabled: false },
      { userId: 104, event: '2:1', enabled: false },
      { userId: 104, event: '2:2', enabled: false },
      { userId: 104, event: '2:3', enabled: false },
      { userId: 104, event: '2:4', enabled: false },
      { userId: 104, event: '2:5', enabled: false },
      { userId: 104, event: '2:6', enabled: false },
      { userId: 104, event: '2:7', enabled: false },
      { userId: 104, event: '2:8', enabled: false },
      { userId: 104, event: '2:9', enabled: false },
      { userId: 104, event: '2:10', enabled: false },
      { userId: 104, event: '2:11', enabled: false },
      { userId: 104, event: '2:50', enabled: false },
      { userId: 104, event: '3:0', enabled: false },
      { userId: 104, event: '3:1', enabled: false },
      { userId: 104, event: '3:2', enabled: false },
      { userId: 104, event: '3:3', enabled: false },
      { userId: 104, event: '3:4', enabled: false },
      { userId: 104, event: '3:5', enabled: false },
      { userId: 104, event: '3:6', enabled: false },
      { userId: 104, event: '3:7', enabled: false },
      { userId: 104, event: '3:9', enabled: false },
      { userId: 104, event: '3:10', enabled: false },
      { userId: 104, event: '3:11', enabled: false },
      { userId: 104, event: '3:50', enabled: false },
      { userId: 104, event: '100:100', enabled: false },
      { userId: 104, event: '100:101', enabled: false },
      ...materializedOptOuts(105, []),
    ]);
  });
});

describe('writeM5 watch fidelity', () => {
  const watchInput = (): Row => ({
    ...emptyInput(),
    watches: [
      { watcher: 2, watched: 5 },
      { watcher: 4, watched: 5 },
    ],
  });

  it('creates watch rows through the user ImportMap', async () => {
    const db = fakeDb();

    const report = await write(db, watchInput());

    expect(db.created.watchUsers).toEqual([
      { watcherId: 102, watchedId: 105 },
      { watcherId: 104, watchedId: 105 },
    ]);
    expect(report.entities.watchUser).toMatchObject({ written: 2, skipped: 0 });
  });

  it('skips a watch row whose user was not imported with ORPHAN_ROW and continues', async () => {
    const db = fakeDb();
    const input = watchInput();
    input.watches.push({ watcher: 999, watched: 5 });

    const report = await write(db, input);

    expect(db.created.watchUsers).toEqual([
      { watcherId: 102, watchedId: 105 },
      { watcherId: 104, watchedId: 105 },
    ]);
    expect(report.warnings).toContainEqual(
      expect.objectContaining({ code: 'ORPHAN_ROW', entity: 'watchUser', sourceId: 999 }),
    );
    expect(report.entities.watchUser).toMatchObject({ written: 2, skipped: 1 });
  });

  it('is a no-op on rerun (duplicate composite rows are skipped)', async () => {
    const db = fakeDb();

    await write(db, watchInput());
    const report = await write(db, watchInput());

    expect(db.created.watchUsers).toHaveLength(2);
    expect(report.entities.watchUser).toMatchObject({ written: 0, skipped: 2 });
  });
});

describe('writeM5 component_watch fidelity', () => {
  it('resolves both ids and creates a full bugmail watch, not a flag-requests-only watch', async () => {
    const db = fakeDb();

    const report = await write(db, {
      ...emptyInput(),
      componentWatches: realInput().componentWatches,
    });

    expect(db.created.componentWatches).toEqual([
      { userId: 105, componentId: 202, flagRequestsOnly: false },
    ]);
    expect(report.entities.componentWatch).toMatchObject({ written: 1, skipped: 0 });
  });
});

describe('writeM5 complete whine fidelity', () => {
  it('copies every event field and records its source-to-target ImportMap', async () => {
    const db = fakeDb();

    await write(db, realInput());

    expect(db.created.whineEvents).toEqual([
      expect.objectContaining({
        ownerUserId: 104,
        subject: 'Seed weekly whine',
        body: 'Seed whine body',
        mailIfNoBugs: false,
      }),
    ]);
    expect(db.maps).toContainEqual({ entity: 'whineEvent', sourceId: 3, targetId: 3000 });
  });

  it("resolves query_name in the event owner's saved searches and preserves order, per-bug mail and title", async () => {
    const db = fakeDb();

    await write(db, realInput());

    expect(db.created.whineQueries).toEqual([
      expect.objectContaining({
        eventId: 3000,
        savedSearchId: 1001,
        sortKey: 0,
        oneEmailPerBug: false,
        title: 'Open seed bugs',
      }),
    ]);
    expect(db.maps).toContainEqual({ entity: 'whineQuery', sourceId: 3, targetId: 4000 });
  });

  it('preserves schedule day, time and next-run verbatim and resolves a user recipient', async () => {
    const db = fakeDb();

    await write(db, realInput());

    expect(db.created.whineSchedules[0]).toMatchObject({
      eventId: 3000,
      runDay: 'Sun',
      runTime: '02:00',
      runNext: NEXT_RUN,
      mailtoUserId: 105,
      mailtoGroupId: null,
    });
    expect(db.maps).toContainEqual({ entity: 'whineSchedule', sourceId: 5, targetId: 5000 });
  });

  it('resolves a group recipient through the group ImportMap without flattening current membership', async () => {
    const db = fakeDb();

    await write(db, realInput());

    expect(db.created.whineSchedules[1]).toMatchObject({
      eventId: 3000,
      runDay: 'Sun',
      runTime: '02:00',
      runNext: NEXT_RUN,
      mailtoUserId: null,
      mailtoGroupId: 108,
    });
    expect(db.maps).toContainEqual({ entity: 'whineSchedule', sourceId: 6, targetId: 5001 });
  });
});

describe('writeM5 group-shared search visibility', () => {
  const sharedSearchInput = (): Row => {
    const input = realInput();
    input.namedQueries[0].userid = 5; // the search belongs to another user
    input.namedqueryGroupMap = [{ namedquery_id: 1, group_id: 8 }];
    return input;
  };

  it('resolves a group-shared search for the event owner through a direct user_group_map row', async () => {
    const db = fakeDb();
    const input = sharedSearchInput();
    input.userGroups = [{ user_id: 4, group_id: 8, isbless: 0, grant_type: 0 }];

    const report = await write(db, input);

    expect(db.created.whineQueries).toHaveLength(1);
    expect(report.warnings).toEqual([]);
  });

  it.each([
    ['a bless-only row (isbless=1)', { user_id: 4, group_id: 8, isbless: 1, grant_type: 0 }],
    ['a derived row (grant_type=1)', { user_id: 4, group_id: 8, isbless: 0, grant_type: 1 }],
  ])('denies %s access to a group-shared search', async (_label, membership) => {
    const db = fakeDb();
    const input = sharedSearchInput();
    input.userGroups = [membership];

    const report = await write(db, input);

    expect(db.created.whineQueries).toEqual([]);
    expect(report.warnings).toContainEqual(
      expect.objectContaining({ code: 'ORPHAN_ROW', entity: 'whineQuery', sourceId: 3 }),
    );
    expect(report.entities.whineQuery).toMatchObject({ written: 0, skipped: 1 });
  });
});

describe('writeM5 query-name collision', () => {
  it("prefers the owner's own search over a group-shared search with the same name", async () => {
    const db = fakeDb();
    const input = realInput();
    input.namedQueries = [
      { id: 2, userid: 5, name: 'Seed open bugs', query: 'bug_status=CONFIRMED' }, // shared, listed first
      { id: 1, userid: 4, name: 'Seed open bugs', query: 'bug_status=NEW' }, // the owner's own
    ];
    input.namedqueryGroupMap = [{ namedquery_id: 2, group_id: 8 }];
    input.userGroups = [{ user_id: 4, group_id: 8, isbless: 0, grant_type: 0 }];

    await write(db, input);

    expect(db.created.whineQueries).toEqual([expect.objectContaining({ savedSearchId: 1001 })]);
  });
});

describe('writeM5 partial duplicate counts', () => {
  it('counts written and skipped separately when only some createMany rows are new', async () => {
    const db = fakeDb();
    const sourceCells = realInput().emailSettings;
    await write(db, { ...emptyInput(), emailSettings: sourceCells });

    // A later import gains one more user: only that user's materialization is new.
    db.maps.push({ entity: 'user', sourceId: 6, targetId: 106 });
    const report = await write(db, { ...emptyInput(), emailSettings: sourceCells });

    expect(report.entities.emailPreference).toMatchObject({
      read: 2,
      written: materializedOptOuts(106, []).length,
      skipped:
        2 +
        materializedOptOuts(102, sourceCells).length +
        materializedOptOuts(104, []).length +
        materializedOptOuts(105, []).length,
    });
  });
});

describe('writeM5 transactional row + ImportMap pairs', () => {
  it('records each whine row and its ImportMap inside one transaction', async () => {
    const db = fakeDb();

    await write(db, realInput());

    const paired = (entity: string, sourceId: number) =>
      db.transactions.some(
        (t) =>
          t.ops.join(',') === `${entity}.create,importMap.create` &&
          t.mapRows[0]?.entity === entity &&
          t.mapRows[0]?.sourceId === sourceId,
      );
    expect(paired('whineEvent', 3)).toBe(true);
    expect(paired('whineQuery', 3)).toBe(true);
    expect(paired('whineSchedule', 5)).toBe(true);
    expect(paired('whineSchedule', 6)).toBe(true);
  });

  it('leaves no whine row behind when its ImportMap write fails', async () => {
    const db = fakeDb({ rejectMapEntity: 'whineEvent' });

    await expect(write(db, realInput())).rejects.toThrow('simulated ImportMap failure');

    expect(db.created.whineEvents).toEqual([]);
    expect(db.maps.filter((row) => row.entity === 'whineEvent')).toEqual([]);
  });
});

describe('writeM5 orphan recovery', () => {
  it.each([
    [
      'email preference user',
      'emailSettings',
      { user_id: 999, relationship: 2, event: 2 },
      'emailPreference',
      999,
    ],
    [
      'component watch user',
      'componentWatches',
      { user_id: 999, component_id: 2 },
      'componentWatch',
      999,
    ],
    [
      'component watch component',
      'componentWatches',
      { user_id: 5, component_id: 999 },
      'componentWatch',
      999,
    ],
    [
      'whine event owner',
      'whineEvents',
      { id: 90, owner_userid: 999, subject: null, body: null, mailifnobugs: 1 },
      'whineEvent',
      90,
    ],
    [
      'whine query event',
      'whineQueries',
      {
        id: 91,
        eventid: 999,
        query_name: 'Seed open bugs',
        sortkey: 0,
        onemailperbug: 0,
        title: '',
      },
      'whineQuery',
      91,
    ],
    [
      'whine schedule event',
      'whineSchedules',
      {
        id: 92,
        eventid: 999,
        run_day: 'All',
        run_time: '02:00',
        run_next: null,
        mailto: 5,
        mailto_type: 0,
      },
      'whineSchedule',
      92,
    ],
    [
      'whine schedule user',
      'whineSchedules',
      {
        id: 93,
        eventid: 3,
        run_day: 'All',
        run_time: '02:00',
        run_next: null,
        mailto: 999,
        mailto_type: 0,
      },
      'whineSchedule',
      93,
    ],
    [
      'whine schedule group',
      'whineSchedules',
      {
        id: 94,
        eventid: 3,
        run_day: 'All',
        run_time: '02:00',
        run_next: null,
        mailto: 999,
        mailto_type: 1,
      },
      'whineSchedule',
      94,
    ],
  ])(
    'skips an orphan %s with ORPHAN_ROW and continues other rows',
    async (_name, key, row, entity, sourceId) => {
      const db = fakeDb();
      const input = realInput();
      input[key].push(row);

      const report = await write(db, input);

      expect(report.warnings).toContainEqual(
        expect.objectContaining({ code: 'ORPHAN_ROW', entity, sourceId }),
      );
      expect(report.entities[entity]).toMatchObject({ skipped: 1 });
      expect(db.created.whineEvents).toHaveLength(1);
      expect(db.created.whineQueries).toHaveLength(1);
      expect(db.created.whineSchedules).toHaveLength(2);
    },
  );

  it("skips a query_name not owned by the event owner instead of attaching another user's search", async () => {
    const db = fakeDb();
    const input = realInput();
    input.namedQueries[0].userid = 5;

    const report = await write(db, input);

    expect(db.created.whineQueries).toEqual([]);
    expect(report.warnings).toContainEqual(
      expect.objectContaining({ code: 'ORPHAN_ROW', entity: 'whineQuery', sourceId: 3 }),
    );
    expect(report.entities.whineQuery).toMatchObject({ written: 0, skipped: 1 });
  });
});

describe('writeM5 Bugzilla 5.2 run spec (hour integer, day forms)', () => {
  const scheduleInput = (runDay: string | null, runTime: string | null): Row => ({
    ...emptyInput(),
    namedQueries: realInput().namedQueries,
    whineEvents: realInput().whineEvents,
    whineQueries: realInput().whineQueries,
    whineSchedules: [
      {
        id: 7,
        eventid: 3,
        run_day: runDay,
        run_time: runTime,
        run_next: null,
        mailto: 5,
        mailto_type: 0,
      },
    ],
  });

  it('maps a bare 5.2 hour integer to hourUtc instead of falling back to 9', async () => {
    const db = fakeDb();

    await write(db, scheduleInput('All', '5'));

    expect(db.created.whineSchedules[0]).toMatchObject({
      hourUtc: 5,
      cadence: 'daily',
      dayOfWeek: null,
    });
  });

  it.each([
    ['1', 1],
    ['4', 4],
    ['7', 7],
  ])('maps a 5.2 numeric weekday %s to weekly ISO day %i', async (runDay, isoDay) => {
    const db = fakeDb();

    const report = await write(db, scheduleInput(runDay, '2'));

    expect(db.created.whineSchedules[0]).toMatchObject({
      hourUtc: 2,
      cadence: 'weekly',
      dayOfWeek: isoDay,
    });
    expect(report.warnings).toEqual([]);
  });

  it.each([
    ['an interval (MON-FRI)', '1-5'],
    ['a day-of-month', '15'],
    ['a single-digit day-of-month', '8'],
    ['the last day of the month', 'Last'],
  ])(
    'warns %s run_day %s as UNSUPPORTED_CADENCE and falls back to daily',
    async (_label, runDay) => {
      const db = fakeDb();

      const report = await write(db, scheduleInput(runDay, '2'));

      expect(db.created.whineSchedules[0]).toMatchObject({
        hourUtc: 2,
        cadence: 'daily',
        dayOfWeek: null,
      });
      expect(report.warnings).toContainEqual(
        expect.objectContaining({
          code: 'UNSUPPORTED_CADENCE',
          entity: 'whineSchedule',
          sourceId: 7,
        }),
      );
    },
  );

  it('keeps named weekday and All supported without warnings', async () => {
    const db = fakeDb();

    const report = await write(db, scheduleInput('Sun', '02:00'));

    expect(db.created.whineSchedules[0]).toMatchObject({
      hourUtc: 2,
      cadence: 'weekly',
      dayOfWeek: 7,
    });
    expect(report.warnings).toEqual([]);
  });
});

describe('writeM5 optional-empty input and idempotence', () => {
  it('accepts all M5 tables as absent/empty without creating rows or warnings', async () => {
    const db = fakeDb();

    const report = await write(db, emptyInput());

    expect(Object.values(db.created).every((rows) => rows.length === 0)).toBe(true);
    expect(report.warnings).toEqual([]);
    expect(report.entities).toEqual({});
  });

  it('is idempotent on a complete second run without duplicate target rows or ImportMaps', async () => {
    const db = fakeDb();
    await write(db, realInput());
    const before = JSON.parse(JSON.stringify({ maps: db.maps, created: db.created }));

    const second = await write(db, realInput());

    expect(JSON.parse(JSON.stringify({ maps: db.maps, created: db.created }))).toEqual(before);
    expect(second.entities).toMatchObject({
      emailPreference: {
        written: 0,
        skipped:
          2 +
          materializedOptOuts(102, realInput().emailSettings).length +
          materializedOptOuts(104, []).length +
          materializedOptOuts(105, []).length,
      },
      componentWatch: { written: 0, skipped: 1 },
      whineEvent: { written: 0, skipped: 1 },
      whineQuery: { written: 0, skipped: 1 },
      whineSchedule: { written: 0, skipped: 2 },
    });
    expect(second.warnings).toEqual([]);
  });
});
