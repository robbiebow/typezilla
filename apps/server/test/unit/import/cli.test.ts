/**
 * M2 task 35: the CLI wrapper maps outcomes to exit codes (returned, never process.exit), prints the report
 * table and writes --report JSON.
 *
 *   runCli(argv: string[], deps?: {
 *     runImport?: typeof runImport;                                  // default: the real one
 *     createSource?: (options: ImportOptions) => Promise<SourceReader & { open?(): Promise<void>; close(): Promise<void> }>;
 *     prisma?: PrismaClient;                                         // default: ../db prisma
 *     stdout?: { write(s: string): unknown };                        // default: process.stdout
 *     stderr?: { write(s: string): unknown };                        // default: process.stderr
 *   }): Promise<0 | 1 | 2>
 * The CLI closes the source it created, on every outcome.
 */
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { fakeSource } from '../../helpers/fakeSource';
import { loadCli, loadPreflight } from '../../helpers/importRun';

const REPORT = {
  dryRun: false,
  entities: { bug: { read: 4, written: 3, skipped: 1 }, comment: { read: 6, written: 6, skipped: 0 } },
  warnings: [{ code: 'CF_FIELD_IGNORED', entity: 'bug', sourceId: 0, message: 'cf_foo ignored' }],
  warningCounts: { CF_FIELD_IGNORED: 1 },
  preflight: { failures: [], warnings: [] },
};
const BLOCKER = { code: 'UNMAPPED_BUG_GROUPS', message: 'bugs 1 have bug groups', ids: [1] };
const ARGV = ['--source', 'mysql://ro@host/bugzilla'];

const harness = (runImport: unknown) => {
  const out: string[] = [];
  const err: string[] = [];
  const close = vi.fn(async () => {});
  const deps = {
    runImport,
    createSource: vi.fn(async () => Object.assign(fakeSource(), { close })),
    prisma: {},
    stdout: { write: (s: string) => out.push(s) },
    stderr: { write: (s: string) => err.push(s) },
  };
  return { deps, out: () => out.join(''), err: () => err.join(''), close };
};
const exec = async (argv: string[], runImport: unknown) => {
  const { runCli } = await loadCli();
  const h = harness(runImport);
  const code = await runCli(argv, h.deps);
  return { code, ...h };
};

describe('runCli exit codes', () => {
  it('returns 0 when the import succeeds', async () => {
    expect((await exec(ARGV, vi.fn(async () => REPORT))).code).toBe(0);
  });

  it('returns 0 for a dry-run without blockers', async () => {
    const { code } = await exec([...ARGV, '--dry-run'], vi.fn(async () => ({ ...REPORT, dryRun: true })));

    expect(code).toBe(0);
  });

  it('returns 2 for a dry-run whose preflight finds blockers', async () => {
    const report = { ...REPORT, dryRun: true, preflight: { failures: [BLOCKER], warnings: [] } };

    expect((await exec([...ARGV, '--dry-run'], vi.fn(async () => report))).code).toBe(2);
  });

  it('returns 1 when runImport rejects with a PreflightError', async () => {
    const { PreflightError } = await loadPreflight();
    const err = new PreflightError({ ok: false, failures: [BLOCKER], warnings: [] });

    expect((await exec(ARGV, vi.fn(async () => Promise.reject(err)))).code).toBe(1);
  });

  it('returns 1 when runImport rejects with any other error and prints its message to stderr', async () => {
    const r = await exec(ARGV, vi.fn(async () => Promise.reject(new Error('db exploded'))));

    expect([r.code, r.err()]).toEqual([1, expect.stringContaining('db exploded')]);
  });

  it('returns 1 for invalid arguments (no --source) without calling runImport', async () => {
    const runImport = vi.fn(async () => REPORT);
    const r = await exec([], runImport);

    expect([r.code, runImport.mock.calls.length, r.err()]).toEqual([1, 0, expect.stringContaining('--source')]);
  });
});

describe('runCli wiring', () => {
  it('passes the options parsed by parseImportArgs to runImport', async () => {
    const runImport = vi.fn(async () => REPORT);
    await exec([...ARGV, '--batch-size', '7', '--dry-run'], runImport);

    expect((runImport.mock.calls[0] as any)[0].options).toMatchObject({
      source: 'mysql://ro@host/bugzilla', batchSize: 7, dryRun: true,
    });
  });

  it('passes the created source and prisma to runImport', async () => {
    const runImport = vi.fn(async () => REPORT);
    const r = await exec(ARGV, runImport);

    expect((runImport.mock.calls[0] as any)[0]).toMatchObject({ source: await r.deps.createSource.mock.results[0]!.value, prisma: r.deps.prisma });
  });

  it('closes the source after a successful run', async () => {
    expect((await exec(ARGV, vi.fn(async () => REPORT))).close).toHaveBeenCalledTimes(1);
  });

  it('closes the source after a failed run', async () => {
    expect((await exec(ARGV, vi.fn(async () => Promise.reject(new Error('x'))))).close).toHaveBeenCalledTimes(1);
  });
});

describe('runCli report output', () => {
  it('prints one table row per entity with read, written and skipped counts', async () => {
    const { out } = await exec(ARGV, vi.fn(async () => REPORT));

    expect(out()).toMatch(/bug\s+4\s+3\s+1/);
    expect(out()).toMatch(/comment\s+6\s+6\s+0/);
  });

  it('prints column headings for the entity table', async () => {
    const { out } = await exec(ARGV, vi.fn(async () => REPORT));

    expect(out()).toMatch(/entity\s+read\s+written\s+skipped/i);
  });

  it('prints warning codes with their counts', async () => {
    const { out } = await exec(ARGV, vi.fn(async () => REPORT));

    expect(out()).toMatch(/CF_FIELD_IGNORED\s+1/);
  });

  it('prints the blockers of a dry-run', async () => {
    const report = { ...REPORT, dryRun: true, preflight: { failures: [BLOCKER], warnings: [] } };
    const { out } = await exec([...ARGV, '--dry-run'], vi.fn(async () => report));

    expect(out()).toContain('UNMAPPED_BUG_GROUPS');
  });

  it('writes the report as JSON to the --report path', async () => {
    const path = join(mkdtempSync(join(tmpdir(), 'tz-report-')), 'out.json');
    await exec([...ARGV, '--report', path], vi.fn(async () => REPORT));

    expect(JSON.parse(readFileSync(path, 'utf8'))).toEqual(REPORT);
  });

  it('still writes the --report JSON for a dry-run that exits 2', async () => {
    const path = join(mkdtempSync(join(tmpdir(), 'tz-report-')), 'out.json');
    const report = { ...REPORT, dryRun: true, preflight: { failures: [BLOCKER], warnings: [] } };
    await exec([...ARGV, '--dry-run', '--report', path], vi.fn(async () => report));

    expect(JSON.parse(readFileSync(path, 'utf8')).preflight.failures).toEqual([BLOCKER]);
  });
});
