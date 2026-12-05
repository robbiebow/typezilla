/**
 * pv1-016 unit contracts for test/helpers/db.ts worker naming.
 * Each parallel worker runs against its own schema on the shared MySQL server,
 * so the name must be a pure function of the worker id: distinct ids give
 * distinct schemas, and the same id always resolves to the same name.
 */
import { afterEach, describe, expect, it } from 'vitest';
import {
  createCachedConnect,
  scratchDbName,
  schemaNameForWorker,
  truncateAll,
  type SqlConnection,
} from '../../helpers/db';

type TableMeta = { name: string; autoIncrement: string | null };

/** Minimally faithful mysql2 double: answers the listing, the batched COUNT
 * round trip and any other statement, recording each query for assertions. */
function fakeDb(opts: {
  tables: TableMeta[];
  counts: Record<string, number>;
  onQuery?: (sql: string, params?: unknown[]) => void;
}): SqlConnection {
  return {
    query: async (sql: string, params?: unknown[]) => {
      opts.onQuery?.(sql, params);
      if (sql.includes('information_schema.TABLES')) {
        return [
          opts.tables.map((t) => ({ name: t.name, autoIncrement: t.autoIncrement })),
          [],
        ] as unknown as [unknown, unknown];
      }
      if (sql.includes('COUNT(*)')) {
        const names = [...sql.matchAll(/COUNT\(\*\) AS c FROM `([^`]+)`/g)].map((m) => m[1]);
        return [names.map((n) => [{ c: opts.counts[n] ?? 0 }]), []] as unknown as [
          unknown,
          unknown,
        ];
      }
      return [[], []] as unknown as [unknown, unknown];
    },
    end: async () => {},
  };
}

/** Table names the recorded statements truncated, in order. */
function truncatedTables(queries: (string | { sql: string })[]): string[] {
  return queries
    .map((q) => (typeof q === 'string' ? q : q.sql))
    .flatMap((sql) => sql.split(';'))
    .map((s) => s.trim())
    .flatMap((s) => {
      const m = /^TRUNCATE TABLE `([^`]+)`$/.exec(s);
      return m ? [m[1]] : [];
    });
}

describe('schemaNameForWorker', () => {
  it('resolves two distinct worker ids to distinct schema names', () => {
    expect(schemaNameForWorker('1')).not.toBe(schemaNameForWorker('2'));
  });

  it('resolves the same worker id to the same schema name (idempotent)', () => {
    expect(schemaNameForWorker('3')).toBe(schemaNameForWorker('3'));
    expect(schemaNameForWorker(3)).toBe(schemaNameForWorker('3'));
  });
});

describe('scratchDbName', () => {
  it('gives distinct workers distinct scratch database names', () => {
    expect(scratchDbName('migration22_scratch', '1')).not.toBe(
      scratchDbName('migration22_scratch', '2'),
    );
  });

  it('is idempotent for one worker', () => {
    expect(scratchDbName('migration22_scratch', '2')).toBe(
      scratchDbName('migration22_scratch', '2'),
    );
  });

  it('keeps different scratch bases distinct for the same worker', () => {
    expect(scratchDbName('migration20_scratch', '1')).not.toBe(
      scratchDbName('migration22_scratch', '1'),
    );
  });
});

describe('truncateAll scoping', () => {
  const savedUrl = process.env.DATABASE_URL;
  afterEach(() => {
    if (savedUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = savedUrl;
  });

  it('only touches the database named in DATABASE_URL', async () => {
    process.env.DATABASE_URL = 'mysql://root@127.0.0.1:3306/worker_alpha';
    const connectOpts: { database?: string }[] = [];
    const queries: { sql: string; params?: unknown[] }[] = [];
    const fakeConn = fakeDb({
      tables: [{ name: 'alpha_table', autoIncrement: null }],
      counts: { alpha_table: 3 },
      onQuery: (sql, params) => queries.push({ sql, params }),
    });

    await truncateAll({
      start: async () => ({ port: 3306, username: 'root' }),
      connect: async (opts) => {
        connectOpts.push(opts);
        return fakeConn;
      },
    });

    // The connection targets only the URL's database.
    expect(connectOpts).toEqual([
      { host: '127.0.0.1', port: 3306, user: 'root', password: '', database: 'worker_alpha' },
    ]);
    // The table listing is filtered to that database...
    const listing = queries.find((q) => q.sql.includes('information_schema.TABLES'));
    expect(listing?.params).toEqual(['worker_alpha']);
    // ...and no statement ever mentions any other schema.
    for (const q of queries) {
      expect(`${q.sql} ${JSON.stringify(q.params ?? [])}`).not.toContain('worker_beta');
    }
    // Cleanup runs only for tables the listing returned for that schema.
    expect(truncatedTables(queries)).toEqual(['alpha_table']);
  });
});

describe('truncateAll cleanup mechanism', () => {
  const savedUrl = process.env.DATABASE_URL;
  afterEach(() => {
    if (savedUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = savedUrl;
  });

  it('resets auto-increment only through batched TRUNCATE, never ALTER TABLE', async () => {
    process.env.DATABASE_URL = 'mysql://root@127.0.0.1:3306/worker_alpha';
    const queries: string[] = [];
    const fakeConn = fakeDb({
      tables: [
        { name: 'alpha_table', autoIncrement: null },
        { name: 'beta_table', autoIncrement: null },
      ],
      counts: { alpha_table: 2, beta_table: 1 },
      onQuery: (sql) => queries.push(sql),
    });

    await truncateAll({
      start: async () => ({ port: 3306, username: 'root' }),
      connect: async () => fakeConn,
    });

    // Every dirty table's TRUNCATE rides one round trip (MySQL has no
    // multi-table TRUNCATE, so the statements are joined).
    const truncateQueries = queries.filter((sql) => sql.includes('TRUNCATE TABLE'));
    expect(truncateQueries).toHaveLength(1);
    expect(truncatedTables(queries)).toEqual(['alpha_table', 'beta_table']);
    // ...while FK checks are off before any truncate and back on afterwards.
    const batch = truncateQueries[0];
    expect(batch.indexOf('TRUNCATE TABLE')).toBeGreaterThan(
      batch.indexOf('SET FOREIGN_KEY_CHECKS = 0'),
    );
    expect(batch.indexOf('SET FOREIGN_KEY_CHECKS = 1')).toBeGreaterThan(
      batch.lastIndexOf('TRUNCATE TABLE'),
    );
    // No per-table ALTER TABLE DDL (the old source of churn and deadlocks).
    expect(queries.filter((sql) => sql.includes('ALTER TABLE'))).toEqual([]);
  });

  it('skips the truncate round trip for an already-clean schema', async () => {
    process.env.DATABASE_URL = 'mysql://root@127.0.0.1:3306/worker_alpha';
    const queries: string[] = [];
    const fakeConn = fakeDb({
      tables: [
        { name: 'alpha_table', autoIncrement: '1' },
        { name: 'beta_table', autoIncrement: null },
      ],
      counts: { alpha_table: 0, beta_table: 0 },
      onQuery: (sql) => queries.push(sql),
    });

    await truncateAll({
      start: async () => ({ port: 3306, username: 'root' }),
      connect: async () => fakeConn,
    });

    expect(truncatedTables(queries)).toEqual([]);
    expect(queries.filter((sql) => sql.includes('FOREIGN_KEY_CHECKS'))).toEqual([]);
  });

  it('truncates only tables that hold rows or whose auto-increment was raised', async () => {
    process.env.DATABASE_URL = 'mysql://root@127.0.0.1:3306/worker_alpha';
    const queries: string[] = [];
    const fakeConn = fakeDb({
      tables: [
        { name: 'has_rows', autoIncrement: null },
        { name: 'emptied_but_used', autoIncrement: '42' },
        { name: 'never_used', autoIncrement: null },
      ],
      counts: { has_rows: 5, emptied_but_used: 0, never_used: 0 },
      onQuery: (sql) => queries.push(sql),
    });

    await truncateAll({
      start: async () => ({ port: 3306, username: 'root' }),
      connect: async () => fakeConn,
    });

    // `never_used` is skipped, so its (already clean) state costs no DDL;
    // `emptied_but_used` still resets its id counter for strict-id specs.
    expect(truncatedTables(queries)).toEqual(['has_rows', 'emptied_but_used']);
  });

  it('counts every table in a single batched round trip', async () => {
    process.env.DATABASE_URL = 'mysql://root@127.0.0.1:3306/worker_alpha';
    const queries: string[] = [];
    const fakeConn = fakeDb({
      tables: [
        { name: 'alpha_table', autoIncrement: null },
        { name: 'beta_table', autoIncrement: null },
        { name: 'gamma_table', autoIncrement: null },
      ],
      counts: { alpha_table: 0, beta_table: 2, gamma_table: 0 },
      onQuery: (sql) => queries.push(sql),
    });

    await truncateAll({
      start: async () => ({ port: 3306, username: 'root' }),
      connect: async () => fakeConn,
    });

    const countQueries = queries.filter((sql) => sql.includes('COUNT(*)'));
    expect(countQueries).toHaveLength(1);
    expect(countQueries[0].match(/COUNT\(\*\)/g)).toHaveLength(3);
  });
});

describe('truncateAll connection reuse', () => {
  const opts = {
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: '',
    database: 'worker_alpha',
  };

  function fakeConn(): { conn: SqlConnection; ends: () => number } {
    let ends = 0;
    return {
      conn: {
        query: async () => [[], []] as unknown as [unknown, unknown],
        end: async () => void ends++,
      },
      ends: () => ends,
    };
  }

  it('opens one connection per schema with multi-statement support and reuses it across resets', async () => {
    const { conn } = fakeConn();
    let connects = 0;
    const seen: unknown[] = [];
    const cache = createCachedConnect(async (opts) => {
      connects++;
      seen.push(opts);
      return conn;
    });

    const first = await cache.connect(opts);
    const second = await cache.connect(opts);

    expect(connects).toBe(1);
    expect(second).toBe(first);
    expect(seen).toEqual([opts]);
  });

  it('keeps separate connections for different schemas', async () => {
    const a = fakeConn();
    const b = fakeConn();
    const cache = createCachedConnect(async (o) =>
      o.database === 'worker_alpha' ? a.conn : b.conn,
    );

    expect(await cache.connect(opts)).toBe(a.conn);
    expect(await cache.connect({ ...opts, database: 'worker_beta' })).toBe(b.conn);
    expect(await cache.connect(opts)).toBe(a.conn);
  });

  it('closes cached connections once and reopens on the next reset', async () => {
    const { conn, ends } = fakeConn();
    let connects = 0;
    const cache = createCachedConnect(async () => {
      connects++;
      return conn;
    });

    await cache.connect(opts);
    await cache.close();

    expect(ends()).toBe(1);
    expect(await cache.connect(opts)).toBe(conn);
    expect(connects).toBe(2);
  });

  it('drops a failed connection attempt so the next reset retries', async () => {
    const { conn } = fakeConn();
    let attempts = 0;
    const cache = createCachedConnect(async () => {
      attempts++;
      if (attempts === 1) throw new Error('connect refused');
      return conn;
    });

    await expect(cache.connect(opts)).rejects.toThrow('connect refused');
    expect(await cache.connect(opts)).toBe(conn);
    expect(attempts).toBe(2);
  });
});
