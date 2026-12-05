/**
 * M2 task 7. Contract for `loadBugzillaFixture()` (test/helpers/bugzillaFixture.ts):
 *   const fixture = await loadBugzillaFixture();
 *   fixture.config  -> mysql2 ConnectionOptions { host, port, user, password, database: 'bz5_source' }
 *   await fixture.drop() -> drops the scratch database (idempotent)
 * It creates `bz5_source` on the shared mysql-memory-server (recreating it if present), then runs
 * test/fixtures/bugzilla5/schema.sql and data.sql through a multipleStatements connection.
 *
 * Drift test: every column in SOURCE_COLUMNS (src/import/source/columns.ts, a
 * Record<table, readonly string[]>; mysqlReader.ts reads from it) must exist in the fixture DDL.
 */
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, describe, expect, it } from 'vitest';
import { OPTIONAL_SOURCE_TABLES, SOURCE_COLUMNS } from '../../src/import/source/columns';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';
import { startMysqlOnceForWorker } from '../helpers/db';

type Fixture = Awaited<ReturnType<typeof loadBugzillaFixture>>;

// Tables named in docs/plans/pv1-012-m2-brief.md section 2 "Source tables".
// M3 review fix: Bugzilla 5 keeps the custom-field definitions in `fielddefs` (custom=1), which is
// already listed; the fork-only `customfields` fallback table is not part of the real Bugzilla shape
// and is therefore dropped from BRIEF_TABLES and from the fixture.
const BRIEF_TABLES = [
  'profiles',
  'groups',
  'user_group_map',
  'group_group_map',
  'group_control_map',
  'classifications',
  'products',
  'components',
  'component_cc',
  'versions',
  'milestones',
  'bugs',
  'longdescs',
  'attachments',
  'attach_data',
  'flagtypes',
  'flags',
  'cc',
  'dependencies',
  'duplicates',
  'keyworddefs',
  'keywords',
  'bugs_activity',
  'fielddefs',
  'namedqueries',
  'bug_group_map',
];

let fixture: Fixture | undefined;
let conn: Connection | undefined;

afterEach(async () => {
  await conn?.end();
  conn = undefined;
  await fixture?.drop();
  fixture = undefined;
});

async function load() {
  fixture = await loadBugzillaFixture();
  conn = await createConnection(fixture.config);
  return conn;
}

const schemaExists = async (name: string) => {
  const db = await startMysqlOnceForWorker();
  const admin = await createConnection({
    host: '127.0.0.1',
    port: db.port,
    user: db.username,
    password: '',
  });
  try {
    const [rows] = await admin.query(
      'SELECT 1 FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?',
      [name],
    );
    return (rows as unknown[]).length > 0;
  } finally {
    await admin.end();
  }
};

describe('loadBugzillaFixture', () => {
  it('returns a config that targets the bz5_source database', async () => {
    await load();

    expect(fixture!.config.database).toBe('bz5_source');
  });

  it('creates the bz5_source database', async () => {
    await load();

    expect(await schemaExists('bz5_source')).toBe(true);
  });

  it('loads schema.sql: every table named in the brief exists', async () => {
    const c = await load();

    const [rows] = await c.query(
      'SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?',
      ['bz5_source'],
    );
    const present = (rows as { name: string }[]).map((r) => r.name);
    expect(BRIEF_TABLES.filter((t) => !present.includes(t))).toEqual([]);
  });

  it('loads data.sql: profiles has rows', async () => {
    const c = await load();

    const [rows] = await c.query('SELECT COUNT(*) AS n FROM profiles');
    expect(Number((rows as { n: number }[])[0]!.n)).toBeGreaterThan(0);
  });

  it('can be loaded twice in a row (recreates the database)', async () => {
    await (await loadBugzillaFixture()).drop();

    await expect(load()).resolves.toBeDefined();
  });

  it('drop() removes the bz5_source database', async () => {
    await load();
    await conn!.end();
    conn = undefined;

    await fixture!.drop();

    expect(await schemaExists('bz5_source')).toBe(false);
  });

  it('drop() can be called twice', async () => {
    await load();
    await conn!.end();
    conn = undefined;
    await fixture!.drop();

    await expect(fixture!.drop()).resolves.toBeUndefined();
  });
});

describe('SOURCE_COLUMNS drift', () => {
  it('covers every source table in the brief', () => {
    expect(BRIEF_TABLES.filter((t) => !(t in SOURCE_COLUMNS))).toEqual([]);
  });

  it('lists the profiles columns from the brief', () => {
    expect([...SOURCE_COLUMNS.profiles!].sort()).toEqual([
      'disabledtext',
      'login_name',
      'realname',
      'userid',
    ]);
  });

  it('lists the real Bugzilla 5.2 fielddefs columns (custom-field definitions live here)', () => {
    // Ground truth: test/fidelity/bz52-full.sql CREATE TABLE `fielddefs` (16 columns);
    // matches the import-shape contract in customFieldsParity.test-int.ts.
    expect([...SOURCE_COLUMNS.fielddefs!].sort()).toEqual(
      [
        'id',
        'name',
        'type',
        'custom',
        'description',
        'long_desc',
        'mailhead',
        'sortkey',
        'obsolete',
        'enter_bug',
        'buglist',
        'visibility_field_id',
        'value_field_id',
        'reverse_desc',
        'is_mandatory',
        'is_numeric',
      ].sort(),
    );
  });

  it('lists at least one column per table', () => {
    expect(
      Object.entries(SOURCE_COLUMNS)
        .filter(([, cols]) => cols.length === 0)
        .map(([t]) => t),
    ).toEqual([]);
  });

  it('has every SOURCE_COLUMNS column in the fixture schema (information_schema)', async () => {
    const c = await load();
    const [rows] = await c.query(
      'SELECT TABLE_NAME AS t, COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ?',
      ['bz5_source'],
    );
    const present = new Set((rows as { t: string; c: string }[]).map((r) => `${r.t}.${r.c}`));

    // Tables absent from real legacy Bugzilla 5.0-era databases are read as empty by the
    // importer (mysqlReader OPTIONAL_SOURCE_TABLES): `customfields` is the fork-only fallback
    // and `bugs_aliases` is the Bugzilla 5.2 alias table. Their columns are the documented
    // exceptions to this check; every other column must exist in the fixture DDL.
    const missing = Object.entries(SOURCE_COLUMNS).flatMap(([table, cols]) =>
      (OPTIONAL_SOURCE_TABLES.has(table) ? [] : cols)
        .filter((col) => !present.has(`${table}.${col}`))
        .map((col) => `${table}.${col}`),
    );

    expect(missing).toEqual([]);
  });
});
