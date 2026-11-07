import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { prisma as prismaClient } from '../db';
import { parseImportArgs, type ImportOptions } from './options';
import { PreflightError, type PreflightIssue } from './preflight';
import { runImport as realRunImport, type RunReport } from './run';
import { MysqlSourceReader } from './source/mysqlReader';
import type { SourceReader } from './source/reader';

type Source = SourceReader & { open?(): Promise<void>; close(): Promise<void> };
type Out = { write(s: string): unknown };

export interface CliDeps {
  runImport?: typeof realRunImport;
  createSource?: (options: ImportOptions) => Promise<Source>;
  prisma?: typeof prismaClient;
  stdout?: Out;
  stderr?: Out;
}

const defaultSource = async (o: ImportOptions): Promise<Source> =>
  new MysqlSourceReader({ uri: o.source }, { charset: o.sourceCharset });

const issueLines = (issues: PreflightIssue[]) => issues.map((i) => `  ${i.code}: ${i.message}\n`).join('');

function printReport(out: Out, report: RunReport): void {
  out.write(`${report.dryRun ? 'Dry run: nothing was written.\n' : ''}`);
  out.write(`${'entity'.padEnd(16)}${'read'.padStart(8)}${'written'.padStart(10)}${'skipped'.padStart(10)}\n`);
  for (const [name, c] of Object.entries(report.entities))
    out.write(`${name.padEnd(16)}${String(c.read).padStart(8)}${String(c.written).padStart(10)}${String(c.skipped).padStart(10)}\n`);
  const codes = Object.entries(report.warningCounts);
  if (codes.length) {
    out.write('Warnings:\n');
    for (const [code, n] of codes) out.write(`  ${code.padEnd(24)}${n}\n`);
  }
  if (report.preflight.failures.length) out.write(`Blockers:\n${issueLines(report.preflight.failures)}`);
}

export async function runCli(argv: string[], deps: CliDeps = {}): Promise<0 | 1 | 2> {
  const stdout = deps.stdout ?? process.stdout;
  const stderr = deps.stderr ?? process.stderr;
  let options: ImportOptions;
  try {
    options = parseImportArgs(argv);
  } catch (err) {
    stderr.write(`${(err as Error).message}\n`);
    return 1;
  }
  let source: Source | undefined;
  try {
    source = await (deps.createSource ?? defaultSource)(options);
    await source.open?.();
    const prisma = deps.prisma ?? (await import('../db')).prisma;
    const report = await (deps.runImport ?? realRunImport)({ source, prisma, options });
    printReport(stdout, report);
    if (options.report) writeFileSync(options.report, `${JSON.stringify(report, null, 2)}\n`);
    return options.dryRun && report.preflight.failures.length > 0 ? 2 : 0;
  } catch (err) {
    if (err instanceof PreflightError) stderr.write(`${err.message}\n${issueLines(err.result.failures)}`);
    else stderr.write(`${err instanceof Error ? err.message : String(err)}\n`);
    return 1;
  } finally {
    await source?.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli(process.argv.slice(2)).then((code) => process.exit(code));
}
