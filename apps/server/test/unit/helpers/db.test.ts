/**
 * pv1-016 unit contracts for test/helpers/db.ts worker naming.
 * Each parallel worker runs against its own schema on the shared MySQL server,
 * so the name must be a pure function of the worker id: distinct ids give
 * distinct schemas, and the same id always resolves to the same name.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { scratchDbName, schemaNameForWorker, truncateAll, type SqlConnection } from '../../helpers/db';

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
    expect(scratchDbName('migration22_scratch', '2')).toBe(scratchDbName('migration22_scratch', '2'));
  });

  it('keeps different scratch bases distinct for the same worker', () => {
    expect(scratchDbName('migration20_scratch', '1')).not.toBe(scratchDbName('migration22_scratch', '1'));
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
    const fakeConn: SqlConnection = {
      query: async (sql: string, params?: unknown[]) => {
        queries.push({ sql, params });
        if (sql.includes('information_schema.TABLES')) {
          return [[{ name: 'alpha_table', nextId: null }], []] as unknown as [unknown, unknown];
        }
        return [[], []] as unknown as [unknown, unknown];
      },
      end: async () => {},
    };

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
    const truncates = queries.filter((q) => q.sql.startsWith('TRUNCATE')).map((q) => q.sql);
    expect(truncates).toEqual(['TRUNCATE TABLE `alpha_table`']);
  });
});

describe('truncateAll cleanup mechanism', () => {
  const savedUrl = process.env.DATABASE_URL;
  afterEach(() => {
    if (savedUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = savedUrl;
  });

  it('resets auto-increment via TRUNCATE without any ALTER TABLE', async () => {
    process.env.DATABASE_URL = 'mysql://root@127.0.0.1:3306/worker_alpha';
    const queries: string[] = [];
    const fakeConn: SqlConnection = {
      query: async (sql: string) => {
        queries.push(sql);
        if (sql.includes('information_schema.TABLES')) {
          return [[{ name: 'alpha_table' }, { name: 'beta_table' }], []] as unknown as [unknown, unknown];
        }
        return [[], []] as unknown as [unknown, unknown];
      },
      end: async () => {},
    };

    await truncateAll({
      start: async () => ({ port: 3306, username: 'root' }),
      connect: async () => fakeConn,
    });

    // Every listed table is truncated; TRUNCATE resets its auto-increment counter.
    expect(queries.filter((sql) => sql.startsWith('TRUNCATE TABLE')).sort()).toEqual(
      ['TRUNCATE TABLE `alpha_table`', 'TRUNCATE TABLE `beta_table`'].sort(),
    );
    // ...while FK checks are off, so truncation order is irrelevant across foreign keys.
    const offAt = queries.findIndex((sql) => sql.includes('SET FOREIGN_KEY_CHECKS = 0'));
    const onAt = queries.findIndex((sql) => sql.includes('SET FOREIGN_KEY_CHECKS = 1'));
    expect(offAt).toBeGreaterThanOrEqual(0);
    expect(onAt).toBeGreaterThan(offAt);
    // No per-table ALTER TABLE DDL (the old source of churn and deadlocks).
    expect(queries.filter((sql) => sql.includes('ALTER TABLE'))).toEqual([]);
  });
});
