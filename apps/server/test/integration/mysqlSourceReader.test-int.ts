/**
 * M2 task 9. Contract for MysqlSourceReader (src/import/source/mysqlReader.ts):
 *   const reader = new MysqlSourceReader(config (mysql2 ConnectionOptions), { charset: 'utf8mb4' });
 *   await reader.open();      // one connection; SET SESSION TRANSACTION READ ONLY, then
 *                             // START TRANSACTION WITH CONSISTENT SNAPSHOT
 *   reader.connection         // the mysql2/promise Connection (available after open())
 *   reader.readTable(table, { batchSize? })  // AsyncGenerator<Record<string, unknown>>; pages by
 *                             // primary key (WHERE pk > last ORDER BY pk LIMIT n, never OFFSET);
 *                             // yields only the SOURCE_COLUMNS[table] columns; rejects tables not in SOURCE_COLUMNS
 *   await reader.close();
 * charset is 'utf8mb4' | 'latin1' | 'latin1-utf8-bytes' (brief "Charset").
 */
import { createConnection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SOURCE_COLUMNS } from '../../src/import/source/columns';
import { MysqlSourceReader } from '../../src/import/source/mysqlReader';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';

type Fixture = Awaited<ReturnType<typeof loadBugzillaFixture>>;

let fixture: Fixture;
let reader: MysqlSourceReader | undefined;

beforeEach(async () => {
  fixture = await loadBugzillaFixture();
});

afterEach(async () => {
  await reader?.close();
  reader = undefined;
  await fixture.drop();
});

async function openReader() {
  reader = new MysqlSourceReader(fixture.config, { charset: 'utf8mb4' });
  await reader.open();
  return reader;
}

async function collect(gen: AsyncIterable<Record<string, unknown>>) {
  const rows: Record<string, unknown>[] = [];
  for await (const row of gen) rows.push(row);
  return rows;
}

describe('MysqlSourceReader paging', () => {
  it('reads every row of a table in primary-key order', async () => {
    const r = await openReader();

    const rows = await collect(r.readTable('profiles'));

    expect(rows.map((x) => x.userid)).toEqual([1, 2, 3, 4, 5]);
  });

  it.each([1, 2, 5, 6, 500])(
    'reads all rows exactly once with batchSize %i (page boundary)',
    async (batchSize) => {
      const r = await openReader();

      const rows = await collect(r.readTable('profiles', { batchSize }));

      expect(rows.map((x) => x.userid)).toEqual([1, 2, 3, 4, 5]);
    },
  );

  it('yields only the SOURCE_COLUMNS columns of the table', async () => {
    const r = await openReader();

    const [first] = await collect(r.readTable('profiles'));

    expect(Object.keys(first!).sort()).toEqual([...SOURCE_COLUMNS.profiles!].sort());
  });

  it('yields no rows for an empty table', async () => {
    const r = await openReader();

    expect(await collect(r.readTable('bug_group_map'))).toEqual([]);
  });

  it('pages without OFFSET and issues one query per page', async () => {
    const r = await openReader();
    const sql: string[] = [];
    for (const method of ['query', 'execute'] as const) {
      const original = r.connection[method].bind(r.connection) as (
        ...a: unknown[]
      ) => Promise<unknown>;
      (r.connection as unknown as Record<string, unknown>)[method] = (...args: unknown[]) => {
        const first = args[0];
        sql.push(typeof first === 'string' ? first : String((first as { sql?: string }).sql));
        return original(...args);
      };
    }

    await collect(r.readTable('profiles', { batchSize: 2 }));

    expect(sql.filter((s) => /OFFSET/i.test(s) || /LIMIT\s+\d+\s*,/i.test(s))).toEqual([]);
    expect(sql.filter((s) => /profiles/.test(s)).length).toBeGreaterThanOrEqual(3);
  });

  it('rejects a table that is not in SOURCE_COLUMNS', async () => {
    const r = await openReader();

    await expect(collect(r.readTable('profiles; DROP TABLE bugs'))).rejects.toThrow();
  });

  it('reads every status_workflow row across a batch boundary when old_status is NULL', async () => {
    // Bugzilla 5.2's status_workflow is not in the legacy fixture: create it here with the
    // SOURCE_COLUMNS shape. old_status is NULL for the initial transition; a NULL in the
    // keyset cursor must not silently end the iteration (rows after the NULL get dropped
    // when the page compares (new_status, old_status) > (last_new, NULL)).
    const admin = await createConnection(fixture.config);
    await admin.query(
      `CREATE TABLE status_workflow (
        old_status MEDIUMINT NULL,
        new_status MEDIUMINT NOT NULL,
        require_comment TINYINT NOT NULL DEFAULT 0
      )`,
    );
    // Key order (new_status, old_status): (1,NULL), (2,NULL), (2,1), (3,2). With batchSize 2
    // the first page ends on (2,NULL): the boundary case.
    await admin.query(
      'INSERT INTO status_workflow (old_status, new_status, require_comment) VALUES ' +
        '(NULL, 1, 0), (NULL, 2, 0), (1, 2, 0), (2, 3, 1)',
    );
    await admin.end();
    const r = await openReader();

    const rows = await collect(r.readTable('status_workflow', { batchSize: 2 }));

    expect(rows).toEqual([
      { old_status: null, new_status: 1, require_comment: 0 },
      { old_status: null, new_status: 2, require_comment: 0 },
      { old_status: 1, new_status: 2, require_comment: 0 },
      { old_status: 2, new_status: 3, require_comment: 1 },
    ]);
  });
});

describe('MysqlSourceReader read-only snapshot', () => {
  it('fails a write issued on its connection', async () => {
    const r = await openReader();

    await expect(
      r.connection.query(
        "INSERT INTO profiles (login_name, disabledtext) VALUES ('x@example.com', '')",
      ),
    ).rejects.toThrow(/read.only/i);
  });

  it('is inside a transaction that already holds a consistent snapshot: later writes by others are invisible', async () => {
    const r = await openReader();
    const other = await createConnection(fixture.config);
    await other.query(
      "INSERT INTO profiles (userid, login_name, disabledtext) VALUES (99, 'late@example.com', '')",
    );
    await other.end();

    const rows = await collect(r.readTable('profiles'));

    expect(rows.map((x) => x.userid)).toEqual([1, 2, 3, 4, 5]);
  });

  it('sees rows written before it opened', async () => {
    const other = await createConnection(fixture.config);
    await other.query(
      "INSERT INTO profiles (userid, login_name, disabledtext) VALUES (99, 'early@example.com', '')",
    );
    await other.end();
    const r = await openReader();

    const rows = await collect(r.readTable('profiles'));

    expect(rows.map((x) => x.userid)).toEqual([1, 2, 3, 4, 5, 99]);
  });
});

describe('MysqlSourceReader custom-field reads', () => {
  it('readBugCustomValues selects only isCfName columns (injection surface)', async () => {
    // A hostile column name matches LIKE 'cf\_%' but not /^cf_\w+$/: interpolated verbatim into
    // the SELECT list it would break out of the identifier quoting.
    const admin = await createConnection(fixture.config);
    await admin.query('ALTER TABLE bugs ADD COLUMN `cf_a``x` INT NULL');
    await admin.end();
    const r = await openReader();

    const rows = await r.readBugCustomValues();

    expect(rows).toHaveLength(4);
    expect(Object.keys(rows[0]!).sort()).toEqual([
      'bug_id',
      'cf_bool',
      'cf_date',
      'cf_foo',
      'cf_team',
      'cf_text',
    ]);
  });

  it('readValueMap returns null when the map table does not exist', async () => {
    const r = await openReader();

    expect(await r.readValueMap('cf_nope')).toBeNull();
    expect(await r.readValueMap('cf_multi')).toEqual([
      { bug_id: 1, value_id: 1 },
      { bug_id: 1, value_id: 2 },
    ]);
  });
});

describe('MysqlSourceReader datetime parsing is host-timezone independent', () => {
  // DATETIME and DATE literals in the source dump carry no timezone: the importer reads their
  // literal value as UTC so the same dump imports identically on every host. mysql2 honors a
  // process.env.TZ swap lazily per result set, so one in-process test covers two host timezones.
  it('reads DATETIME and DATE literals as the same UTC instant under any process TZ', async () => {
    const r = await openReader();
    const readInstants = async (): Promise<Record<string, string>> => {
      const rows = await collect(r.readTable('bugs'));
      const by = (id: number) => rows.find((x) => x.bug_id === id)!;
      return {
        createdAt: (by(1).creation_ts as Date).toISOString(),
        deadline: (by(3).deadline as Date).toISOString(),
      };
    };
    const saved = process.env.TZ;
    try {
      process.env.TZ = 'UTC';
      const underUtc = await readInstants();
      process.env.TZ = 'America/Los_Angeles';
      const underLosAngeles = await readInstants();

      expect(underLosAngeles).toEqual(underUtc);
      expect(underUtc).toEqual({
        createdAt: '2020-06-15T12:00:00.000Z',
        deadline: '2020-06-30T00:00:00.000Z',
      });
    } finally {
      if (saved === undefined) delete process.env.TZ;
      else process.env.TZ = saved;
    }
  });
});
