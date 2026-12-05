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
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { fakeSource } from '../../helpers/fakeSource';
import { loadCli, loadPreflight } from '../../helpers/importRun';

const REPORT = {
  dryRun: false,
  entities: {
    bug: { read: 4, written: 3, skipped: 1 },
    comment: { read: 6, written: 6, skipped: 0 },
  },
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
    expect(
      (
        await exec(
          ARGV,
          vi.fn(async () => REPORT),
        )
      ).code,
    ).toBe(0);
  });

  it('returns 0 for a dry-run without blockers', async () => {
    const { code } = await exec(
      [...ARGV, '--dry-run'],
      vi.fn(async () => ({ ...REPORT, dryRun: true })),
    );

    expect(code).toBe(0);
  });

  it('returns 2 for a dry-run whose preflight finds blockers', async () => {
    const report = { ...REPORT, dryRun: true, preflight: { failures: [BLOCKER], warnings: [] } };

    expect(
      (
        await exec(
          [...ARGV, '--dry-run'],
          vi.fn(async () => report),
        )
      ).code,
    ).toBe(2);
  });

  it('returns 1 when runImport rejects with a PreflightError', async () => {
    const { PreflightError } = await loadPreflight();
    const err = new PreflightError({ ok: false, failures: [BLOCKER], warnings: [] });

    expect(
      (
        await exec(
          ARGV,
          vi.fn(async () => Promise.reject(err)),
        )
      ).code,
    ).toBe(1);
  });

  it('returns 1 when runImport rejects with any other error and prints its message to stderr', async () => {
    const r = await exec(
      ARGV,
      vi.fn(async () => Promise.reject(new Error('db exploded'))),
    );

    expect([r.code, r.err()]).toEqual([1, expect.stringContaining('db exploded')]);
  });

  it('returns 1 for invalid arguments (no --source) without calling runImport', async () => {
    const runImport = vi.fn(async () => REPORT);
    const r = await exec([], runImport);

    expect([r.code, runImport.mock.calls.length, r.err()]).toEqual([
      1,
      0,
      expect.stringContaining('--source'),
    ]);
  });
});

describe('runCli wiring', () => {
  it('passes the options parsed by parseImportArgs to runImport', async () => {
    const runImport = vi.fn(async () => REPORT);
    await exec([...ARGV, '--batch-size', '7', '--dry-run'], runImport);

    expect((runImport.mock.calls[0] as any)[0].options).toMatchObject({
      source: 'mysql://ro@host/bugzilla',
      batchSize: 7,
      dryRun: true,
    });
  });

  it('passes the created source and prisma to runImport', async () => {
    const runImport = vi.fn(async () => REPORT);
    const r = await exec(ARGV, runImport);

    expect((runImport.mock.calls[0] as any)[0]).toMatchObject({
      source: await r.deps.createSource.mock.results[0]!.value,
      prisma: r.deps.prisma,
    });
  });

  it('closes the source after a successful run', async () => {
    expect(
      (
        await exec(
          ARGV,
          vi.fn(async () => REPORT),
        )
      ).close,
    ).toHaveBeenCalledTimes(1);
  });

  it('closes the source after a failed run', async () => {
    expect(
      (
        await exec(
          ARGV,
          vi.fn(async () => Promise.reject(new Error('x'))),
        )
      ).close,
    ).toHaveBeenCalledTimes(1);
  });
});

describe('runCli report output', () => {
  it('prints one table row per entity with read, written and skipped counts', async () => {
    const { out } = await exec(
      ARGV,
      vi.fn(async () => REPORT),
    );

    expect(out()).toMatch(/bug\s+4\s+3\s+1/);
    expect(out()).toMatch(/comment\s+6\s+6\s+0/);
  });

  it('prints column headings for the entity table', async () => {
    const { out } = await exec(
      ARGV,
      vi.fn(async () => REPORT),
    );

    expect(out()).toMatch(/entity\s+read\s+written\s+skipped/i);
  });

  it('prints warning codes with their counts', async () => {
    const { out } = await exec(
      ARGV,
      vi.fn(async () => REPORT),
    );

    expect(out()).toMatch(/CF_FIELD_IGNORED\s+1/);
  });

  it('prints the blockers of a dry-run', async () => {
    const report = { ...REPORT, dryRun: true, preflight: { failures: [BLOCKER], warnings: [] } };
    const { out } = await exec(
      [...ARGV, '--dry-run'],
      vi.fn(async () => report),
    );

    expect(out()).toContain('UNMAPPED_BUG_GROUPS');
  });

  it('writes the report as JSON to the --report path', async () => {
    const path = join(mkdtempSync(join(tmpdir(), 'tz-report-')), 'out.json');
    await exec(
      [...ARGV, '--report', path],
      vi.fn(async () => REPORT),
    );

    expect(JSON.parse(readFileSync(path, 'utf8'))).toEqual(REPORT);
  });

  it('still writes the --report JSON for a dry-run that exits 2', async () => {
    const path = join(mkdtempSync(join(tmpdir(), 'tz-report-')), 'out.json');
    const report = { ...REPORT, dryRun: true, preflight: { failures: [BLOCKER], warnings: [] } };
    await exec(
      [...ARGV, '--dry-run', '--report', path],
      vi.fn(async () => report),
    );

    expect(JSON.parse(readFileSync(path, 'utf8')).preflight.failures).toEqual([BLOCKER]);
  });
});

/**
 * M2 task 36: --from-xml mode. `--source` names a Bugzilla XML export file; the CLI builds an
 * XML-backed SourceReader (parseBugzillaXml in @typezilla/shared + a small M2-table adapter) and
 * hands it to the unchanged runImport, so the M2 writers and ImportMap idempotency do the work.
 */
const XML_DUMP = `<?xml version="1.0"?>
<bugzilla>
  <bug>
    <bug_id>3</bug_id>
    <assigned_to>2</assigned_to>
    <bug_status>RESOLVED</bug_status>
    <resolution>FIXED</resolution>
    <short_desc>Third</short_desc>
    <op_sys>Windows</op_sys>
    <rep_platform>Mac</rep_platform>
    <priority>P1</priority>
    <bug_severity>critical</bug_severity>
    <product_id>2</product_id>
    <component_id>2</component_id>
    <version>2.0</version>
    <target_milestone>M1</target_milestone>
    <reporter>2</reporter>
    <everconfirmed>1</everconfirmed>
    <creation_ts>2020-06-17 12:00:00</creation_ts>
    <delta_ts>2020-06-18 12:00:00</delta_ts>
    <long_desc><comment_id>6</comment_id><who>3</who><bug_when>2020-06-17 12:30:00</bug_when><thetext>Hi</thetext></long_desc>
    <keywords>regression</keywords>
  </bug>
</bugzilla>`;

const xmlFile = (content: string): string => {
  const path = join(mkdtempSync(join(tmpdir(), 'tz-xml-')), 'dump.xml');
  writeFileSync(path, content);
  return path;
};

const execXml = async (argv: string[], runImport: unknown) => {
  const { runCli } = await loadCli();
  const out: string[] = [];
  const err: string[] = [];
  // No createSource dep: the CLI must build the XML-backed source itself.
  const deps = {
    runImport,
    prisma: {},
    stdout: { write: (s: string) => out.push(s) },
    stderr: { write: (s: string) => err.push(s) },
  };
  const code = await runCli(argv, deps);
  return { code, out: () => out.join(''), err: () => err.join('') };
};

const collect = async (source: { readTable(t: string): AsyncIterable<unknown> }, table: string) => {
  const rows: unknown[] = [];
  for await (const row of source.readTable(table)) rows.push(row);
  return rows;
};

describe('runCli --from-xml', () => {
  it('parses the XML file at --source into M2 source rows and passes them to runImport', async () => {
    const runImport = vi.fn(async () => REPORT);
    const r = await execXml(['--from-xml', '--source', xmlFile(XML_DUMP)], runImport);

    expect(r.code).toBe(0);
    const source = (runImport.mock.calls[0] as any)[0].source;
    expect(await collect(source, 'bugs')).toEqual([
      {
        bug_id: 3,
        assigned_to: 2,
        bug_status: 'RESOLVED',
        resolution: 'FIXED',
        short_desc: 'Third',
        op_sys: 'Windows',
        rep_platform: 'Mac',
        priority: 'P1',
        bug_severity: 'critical',
        product_id: 2,
        component_id: 2,
        version: '2.0',
        target_milestone: 'M1',
        reporter: 2,
        qa_contact: null,
        status_whiteboard: null,
        everconfirmed: 1,
        deadline: null,
        alias: null,
        creation_ts: new Date('2020-06-17T12:00:00.000Z'),
        delta_ts: new Date('2020-06-18T12:00:00.000Z'),
      },
    ]);
    expect(await collect(source, 'longdescs')).toEqual([
      {
        comment_id: 6,
        bug_id: 3,
        who: 3,
        bug_when: new Date('2020-06-17T12:30:00.000Z'),
        thetext: 'Hi',
        isprivate: 0,
        type: 0,
      },
    ]);
    expect(await collect(source, 'keywords')).toEqual([{ bug_id: 3, keywordid: 1 }]);
  });

  it('serves keyworddefs for the keyword ids the XML references (writer/ImportMap adapter)', async () => {
    const runImport = vi.fn(async () => REPORT);
    await execXml(['--from-xml', '--source', xmlFile(XML_DUMP)], runImport);
    const source = (runImport.mock.calls[0] as any)[0].source;

    expect(await collect(source, 'keyworddefs')).toEqual([{ id: 1, name: 'regression' }]);
  });

  it('serves cc, dependency, attachment and flag rows in the M2 source-table shapes', async () => {
    const runImport = vi.fn(async () => REPORT);
    const xml = XML_DUMP.replace(
      '<keywords>regression</keywords>',
      `<cc>5</cc>
    <dependson>1</dependson>
    <blocked>4</blocked>
    <attachment>
      <attach_id>2</attach_id>
      <description>Dump</description>
      <mimetype>application/octet-stream</mimetype>
      <filename>dump.bin</filename>
      <submitter_id>1</submitter_id>
      <creation_ts>2020-06-17 12:30:00</creation_ts>
      <isobsolete>1</isobsolete>
      <isprivate>0</isprivate>
      <flag id="7"><type_id>1</type_id><status>+</status><creation_date>2020-06-17 12:31:00</creation_date>
        <modification_date>2020-06-17 12:31:00</modification_date><setter_id>2</setter_id><requestee_id>4</requestee_id></flag>
    </attachment>
    <keywords>regression</keywords>`,
    );
    await execXml(['--from-xml', '--source', xmlFile(xml)], runImport);
    const source = (runImport.mock.calls[0] as any)[0].source;

    expect(await collect(source, 'cc')).toEqual([{ bug_id: 3, who: 5 }]);
    // dependencies table rows carry both sides: the null side of the parse shape is the owning bug.
    expect(await collect(source, 'dependencies')).toEqual([
      { blocked: 3, dependson: 1 },
      { blocked: 4, dependson: 3 },
    ]);
    expect(await collect(source, 'attachments')).toHaveLength(1);
    expect(await collect(source, 'flags')).toEqual([
      expect.objectContaining({ id: 7, bug_id: 3, attach_id: 2, requestee_id: 4 }),
    ]);
  });

  it('serves empty tables for source tables the XML dump does not carry', async () => {
    const runImport = vi.fn(async () => REPORT);
    await execXml(['--from-xml', '--source', xmlFile(XML_DUMP)], runImport);
    const source = (runImport.mock.calls[0] as any)[0].source;

    expect(await collect(source, 'profiles')).toEqual([]);
    expect(await collect(source, 'bugs_activity')).toEqual([]);
  });

  it('passes fromXml through to runImport options', async () => {
    const runImport = vi.fn(async () => REPORT);
    await execXml(['--from-xml', '--source', xmlFile(XML_DUMP)], runImport);

    expect((runImport.mock.calls[0] as any)[0].options.fromXml).toBe(true);
  });

  it('returns 1 and prints the parse issues for malformed XML without calling runImport', async () => {
    const runImport = vi.fn(async () => REPORT);
    const r = await execXml(
      ['--from-xml', '--source', xmlFile('<bugzilla><bug></bugzilla>')],
      runImport,
    );

    expect([r.code, runImport.mock.calls.length]).toEqual([1, 0]);
    expect(r.err()).toMatch(/bugzilla|bug/);
  });

  it('returns 1 with a message when the XML file is missing', async () => {
    const missing = join(tmpdir(), 'no-such-dump.xml');
    const r = await execXml(
      ['--from-xml', '--source', missing],
      vi.fn(async () => REPORT),
    );

    expect(r.code).toBe(1);
    expect(r.err()).toContain(missing);
  });
});
