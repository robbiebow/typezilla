/**
 * Shared harness for the M2 wave 3 integration tests.
 *
 * runImport API (src/import/run.ts), decided by these tests:
 *   runImport({ source: SourceReader, prisma: typeof import('../src/db').prisma, options: ImportOptions })
 *     : Promise<ImportReport & { preflight: { failures: PreflightIssue[]; warnings: PreflightIssue[] } }>
 *   - the caller opens/closes the source; `options.source` (the URL string) is informational only.
 *   - preflight failures, not dry-run: rejects with PreflightError (src/import/preflight.ts, name 'PreflightError',
 *     `.result`), zero writes. Dry-run: resolves, report.preflight.failures lists the blockers.
 *   - a stage error: rejects with ImportStageError (run.ts; `.stage`, `.report` = report so far, message contains the cause's).
 *   - preflight warnings are copied into report.warnings (entity 'source', sourceId 0).
 */
import { createConnection } from 'mysql2/promise';
import type { ConnectionOptions } from 'mysql2/promise';
import { prisma } from '../../src/db';
import { MysqlSourceReader } from '../../src/import/source/mysqlReader';

/* eslint-disable @typescript-eslint/no-explicit-any */
export const loadRun = (): Promise<any> => import(/* @vite-ignore */ '../../src/import/run');
export const loadPreflight = (): Promise<any> =>
  import(/* @vite-ignore */ '../../src/import/preflight');
export const loadCli = (): Promise<any> => import(/* @vite-ignore */ '../../src/import/cli');

export const importOptions = (over: Record<string, unknown> = {}) => ({
  source: 'mysql://fixture',
  dryRun: false,
  sourceCharset: 'utf8mb4',
  insiderGroup: 'insidergroup',
  allowUnmappedBugGroups: false,
  batchSize: 500,
  maxAttachmentMb: 64,
  ...over,
});

/** Opens a real MysqlSourceReader on the fixture, runs the import, closes the reader. */
export async function runFixtureImport(
  config: ConnectionOptions,
  over: Record<string, unknown> = {},
  wrap: (reader: MysqlSourceReader) => unknown = (r) => r,
): Promise<any> {
  const { runImport } = await loadRun();
  const reader = new MysqlSourceReader(config, {
    charset: (over.sourceCharset as any) ?? 'utf8mb4',
  });
  await reader.open();
  try {
    return await runImport({ source: wrap(reader), prisma, options: importOptions(over) });
  } finally {
    await reader.close();
  }
}

/** Runs arbitrary SQL against the fixture database (a separate, writable connection). */
export async function fixtureSql(config: ConnectionOptions, sql: string): Promise<void> {
  const c = await createConnection({ ...config, multipleStatements: true });
  try {
    await c.query(sql);
  } finally {
    await c.end();
  }
}

const tableNames = async (): Promise<string[]> => {
  const rows = await prisma.$queryRawUnsafe<{ n: string }[]>(
    `SELECT TABLE_NAME AS n FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME <> '_prisma_migrations' ORDER BY TABLE_NAME`,
  );
  return rows.map((r) => r.n);
};

/** Row count of every application table. */
export async function tableCounts(): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const t of await tableNames()) {
    const rows = await prisma.$queryRawUnsafe<{ c: bigint }[]>(
      `SELECT COUNT(*) AS c FROM \`${t}\``,
    );
    out[t] = Number(rows[0]!.c);
  }
  return out;
}

/** Tables whose timestamps the importer takes from the source (frozen). Others use now() and are stripped. */
const FROZEN = new Set([
  'Bug',
  'BugComment',
  'Attachment',
  'BugActivity',
  'Flag',
  'BugCustomValue',
]);

/** Normalized dump of every application table: rows sorted, bytes as hex, volatile dates removed. */
export async function snapshotTarget(): Promise<Record<string, unknown[]>> {
  const out: Record<string, unknown[]> = {};
  for (const t of await tableNames()) {
    const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM \`${t}\``);
    const norm = rows.map((row) => {
      const o: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(row).sort(([a], [b]) => a.localeCompare(b))) {
        if (v instanceof Date) {
          if (FROZEN.has(t)) o[k] = v.toISOString();
        } else if (typeof v === 'bigint') o[k] = Number(v);
        else if (v instanceof Uint8Array) o[k] = Buffer.from(v).toString('hex');
        else o[k] = v;
      }
      return o;
    });
    out[t] = norm.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  return out;
}
