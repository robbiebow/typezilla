/**
 * pv3 M5 task 87 RED: real Bugzilla 5.2 dump through the complete importer.
 * The source rows and datetime literals are from test/fidelity/bz52-full.sql;
 * no fixture or implementation changes are made by this spec.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection, type ConnectionOptions } from 'mysql2/promise';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { defaultEnabledCells } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';
import { runFixtureImport } from '../helpers/importRun';

const SQL_PATH = fileURLToPath(new URL('../fidelity/bz52-full.sql', import.meta.url));
const SCHEMA_FILE = fileURLToPath(new URL('../../prisma/schema.prisma', import.meta.url));
const target = prisma as any;
let source: Connection;
let config: ConnectionOptions;
let firstReport: any;

const src = async <T = Record<string, unknown>>(sql: string): Promise<T[]> =>
  (await source.query(sql))[0] as T[];
const targetId = async (entity: string, sourceId: number) =>
  (await prisma.importMap.findUniqueOrThrow({ where: { entity_sourceId: { entity, sourceId } } }))
    .targetId;

beforeAll(async () => {
  const db = await startMysqlOnceForWorker();
  const name = scratchDbName('m5_fidelity_bz52');
  const base = { host: '127.0.0.1', port: db.port, user: db.username, password: '' };
  const admin = async (fn: (connection: Connection) => Promise<void>, database?: string) => {
    const connection = await createConnection({ ...base, database, multipleStatements: true });
    try {
      await fn(connection);
    } finally {
      await connection.end();
    }
  };
  await admin(async (connection) => {
    await connection.query(`DROP DATABASE IF EXISTS ${name}`);
    await connection.query(`CREATE DATABASE ${name}`);
  });
  await admin(
    async (connection) => void (await connection.query(readFileSync(SQL_PATH, 'utf8'))),
    name,
  );
  config = { ...base, database: name };
  source = await createConnection({ ...config, timezone: 'Z' });
});

beforeEach(async () => {
  firstReport = await runFixtureImport(config, { allowUnmappedBugGroups: true });
});

afterAll(async () => {
  await source?.end().catch(() => undefined);
  if (config) {
    const connection = await createConnection({
      host: '127.0.0.1',
      port: config.port,
      user: config.user,
      password: '',
    });
    try {
      await connection.query(`DROP DATABASE IF EXISTS ${config.database}`);
    } finally {
      await connection.end();
    }
  }
});

describe('M5 real-dump email_setting import', () => {
  it('copies every enabled source cell verbatim through its user ImportMap', async () => {
    const rows = await src<{ user_id: number; relationship: number; event: number }>(
      'SELECT * FROM email_setting ORDER BY user_id, relationship, event',
    );

    for (const row of rows) {
      expect(
        await target.emailPreference.findUnique({
          where: {
            userId_event: {
              userId: await targetId('user', row.user_id),
              event: `${row.relationship}:${row.event}`,
            },
          },
        }),
      ).toMatchObject({ enabled: true });
    }

    // An absent default-enabled cell is the user's opt-out of a 5.2 default;
    // the importer materializes it as an `enabled: false` row (never an opt-in).
    const importedUserSourceIds = (
      await prisma.importMap.findMany({ where: { entity: 'user' }, select: { sourceId: true } })
    ).map((r) => r.sourceId);
    const cellsByUser = new Map<number, Set<string>>();
    for (const row of rows) {
      const set = cellsByUser.get(row.user_id) ?? new Set<string>();
      set.add(`${row.relationship}:${row.event}`);
      cellsByUser.set(row.user_id, set);
    }
    const optOuts = importedUserSourceIds.reduce((sum, sourceId) => {
      const have = cellsByUser.get(sourceId);
      return (
        sum +
        defaultEnabledCells().filter(
          ({ relationship, event }) => !have?.has(`${relationship}:${event}`),
        ).length
      );
    }, 0);

    expect(firstReport.entities.emailPreference).toMatchObject({
      read: rows.length,
      written: rows.length + optOuts,
    });
  });
});

describe('M5 real-dump complete whine import', () => {
  it('persists the event subject, body, empty-result policy and owner', async () => {
    expect(
      await target.whineEvent.findUniqueOrThrow({ where: { id: await targetId('whineEvent', 3) } }),
    ).toMatchObject({
      ownerUserId: await targetId('user', 4),
      subject: 'Seed weekly whine',
      body: 'Seed whine body',
      mailIfNoBugs: false,
    });
  });

  it("persists the query fields and attaches the event owner's imported saved search", async () => {
    expect(
      await target.whineQuery.findUniqueOrThrow({ where: { id: await targetId('whineQuery', 3) } }),
    ).toMatchObject({
      eventId: await targetId('whineEvent', 3),
      savedSearchId: await targetId('savedSearch', 1),
      sortKey: 0,
      oneEmailPerBug: false,
      title: 'Open seed bugs',
    });
  });

  it('persists both schedules verbatim with distinct user and group recipients', async () => {
    expect(
      await target.whineSchedule.findUniqueOrThrow({
        where: { id: await targetId('whineSchedule', 5) },
      }),
    ).toMatchObject({
      eventId: await targetId('whineEvent', 3),
      runDay: 'Sun',
      runTime: '02:00',
      runNext: new Date('2020-06-21T02:00:00.000Z'),
      mailtoUserId: await targetId('user', 5),
      mailtoGroupId: null,
    });
    expect(
      await target.whineSchedule.findUniqueOrThrow({
        where: { id: await targetId('whineSchedule', 6) },
      }),
    ).toMatchObject({
      eventId: await targetId('whineEvent', 3),
      runDay: 'Sun',
      runTime: '02:00',
      runNext: new Date('2020-06-21T02:00:00.000Z'),
      mailtoUserId: null,
      mailtoGroupId: await targetId('group', 8),
    });
  });
});

describe('M5 migration contract (schema/migration reconciliation)', () => {
  it('indexes ComponentWatch by component and defaults WhineQuery.title in the migrated schema', async () => {
    const idx = await prisma.$queryRawUnsafe<{ idx: string }[]>(
      `SELECT INDEX_NAME AS idx FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ComponentWatch'
         AND COLUMN_NAME = 'componentId' AND INDEX_NAME <> 'PRIMARY'`,
    );
    expect(idx.length, 'ComponentWatch needs a non-primary index on componentId').toBeGreaterThan(
      0,
    );
    const col = await prisma.$queryRawUnsafe<{ def: string | null }[]>(
      `SELECT COLUMN_DEFAULT AS def FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'WhineQuery' AND COLUMN_NAME = 'title'`,
    );
    expect(col[0]?.def, 'WhineQuery.title must default to the empty string in the migration').toBe(
      '',
    );
  });

  it('declares the same ComponentWatch index and WhineQuery title default in schema.prisma', () => {
    const schema = readFileSync(SCHEMA_FILE, 'utf8');
    const watch = /model ComponentWatch \{([\s\S]*?)\n\}/.exec(schema);
    expect(watch, 'model ComponentWatch not found in schema.prisma').toBeTruthy();
    expect(watch![1]).toMatch(/@@index\(\[componentId\]\)/);
    const query = /model WhineQuery \{([\s\S]*?)\n\}/.exec(schema);
    expect(query, 'model WhineQuery not found in schema.prisma').toBeTruthy();
    expect(query![1]).toMatch(/title\s+String\s+@default\(\"\"\)\s+@db\.VarChar\(128\)/);
  });

  it('sets the imported schedule recipient to NULL, not CASCADE, when the recipient user is deleted', async () => {
    const rule = await prisma.$queryRawUnsafe<{ rule: string }[]>(
      `SELECT DELETE_RULE AS rule FROM information_schema.REFERENTIAL_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = DATABASE()
         AND CONSTRAINT_NAME = 'WhineSchedule_mailtoUserId_fkey'`,
    );
    expect(rule[0]?.rule, 'the mailto user FK must use SET NULL').toBe('SET NULL');

    const scheduleId = await targetId('whineSchedule', 5);
    const recipient = await targetId('user', 5);
    await prisma.groupMember.deleteMany({ where: { userId: recipient } });
    await prisma.user.delete({ where: { id: recipient } });

    expect(await target.whineSchedule.findUnique({ where: { id: scheduleId } })).toMatchObject({
      eventId: await targetId('whineEvent', 3),
      mailtoUserId: null,
      mailtoGroupId: null,
    });
  });
});

describe('M5 optional source and rerun behavior', () => {
  it('accepts the stock 5.2 dump with component_watch absent and imports no watches', async () => {
    expect(firstReport.preflight.failures).toEqual([]);
    expect(await target.componentWatch.count()).toBe(0);
  });

  it('does not duplicate M5 rows or ImportMaps on a complete second import', async () => {
    const before = {
      preferences: await target.emailPreference.count(),
      watches: await target.componentWatch.count(),
      events: await target.whineEvent.count(),
      queries: await target.whineQuery.count(),
      schedules: await target.whineSchedule.count(),
      maps: await prisma.importMap.count(),
    };

    const second = await runFixtureImport(config, { allowUnmappedBugGroups: true });

    expect({
      preferences: await target.emailPreference.count(),
      watches: await target.componentWatch.count(),
      events: await target.whineEvent.count(),
      queries: await target.whineQuery.count(),
      schedules: await target.whineSchedule.count(),
      maps: await prisma.importMap.count(),
    }).toEqual(before);
    expect(second.entities).toMatchObject({
      whineEvent: { written: 0, skipped: 1 },
      whineQuery: { written: 0, skipped: 1 },
      whineSchedule: { written: 0, skipped: 2 },
    });
  });
});
