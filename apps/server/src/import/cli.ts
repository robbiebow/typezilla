import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { prisma as prismaClient } from '../db';
import { DtdXmlSourceReader } from './importxml';
import { parseImportArgs, type ImportOptions } from './options';
import { PreflightError, type PreflightIssue } from './preflight';
import { runImport as realRunImport, type RunReport } from './run';
import { MysqlSourceReader } from './source/mysqlReader';
import type { SourceReader } from './source/reader';
import { XmlSourceReader } from './source/xmlReader';

type Source = SourceReader & { open?(): Promise<void>; close(): Promise<void> };
type Out = { write(s: string): unknown };

export interface CliDeps {
  runImport?: typeof realRunImport;
  createSource?: (options: ImportOptions, prisma: typeof prismaClient) => Promise<Source>;
  prisma?: typeof prismaClient;
  stdout?: Out;
  stderr?: Out;
}

/** Detect the XML export format: the legacy M2 dump carries `<product_id>`/`<attach_id>`;
 * the 5.2 DTD export is name/email-keyed. */
const legacyXml = (text: string): boolean => /<product_id>|<attach_id>/.test(text);

const defaultSource = async (o: ImportOptions, prisma: typeof prismaClient): Promise<Source> => {
  if (!o.fromXml)
    return new MysqlSourceReader(
      { uri: o.source },
      { charset: o.sourceCharset, paramsFile: o.paramsFile },
    );
  const text = readFileSync(o.source, 'utf8');
  return legacyXml(text) ? new XmlSourceReader(o.source) : new DtdXmlSourceReader(o.source, prisma);
};

const issueLines = (issues: PreflightIssue[]) =>
  issues.map((i) => `  ${i.code}: ${i.message}\n`).join('');

/** Zod-style errors (XML parsing) print one line per issue with its path. */
const errorText = (err: unknown): string => {
  const issues = (err as { issues?: { path: (string | number)[]; message: string }[] }).issues;
  if (Array.isArray(issues) && issues.length > 0 && typeof issues[0]?.message === 'string')
    return issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
  return err instanceof Error ? err.message : String(err);
};

const printWarnings = (out: Out, source: Source) => {
  const warnings = (source as { warnings?: { code: string; message: string }[] }).warnings;
  if (!Array.isArray(warnings) || warnings.length === 0) return;
  out.write('Source warnings:\n');
  for (const w of warnings) out.write(`  ${w.code}: ${w.message}\n`);
};

function printReport(out: Out, report: RunReport): void {
  out.write(`${report.dryRun ? 'Dry run: nothing was written.\n' : ''}`);
  out.write(
    `${'entity'.padEnd(16)}${'read'.padStart(8)}${'written'.padStart(10)}${'skipped'.padStart(10)}\n`,
  );
  for (const [name, c] of Object.entries(report.entities))
    out.write(
      `${name.padEnd(16)}${String(c.read).padStart(8)}${String(c.written).padStart(10)}${String(c.skipped).padStart(10)}\n`,
    );
  const codes = Object.entries(report.warningCounts);
  if (codes.length) {
    out.write('Warnings:\n');
    for (const [code, n] of codes) out.write(`  ${code.padEnd(24)}${n}\n`);
  }
  if (report.preflight.failures.length)
    out.write(`Blockers:\n${issueLines(report.preflight.failures)}`);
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
    const prisma = deps.prisma ?? (await import('../db')).prisma;
    source = await (deps.createSource ?? defaultSource)(options, prisma);
    await source.open?.();
    const report = await (deps.runImport ?? realRunImport)({ source, prisma, options });
    printReport(stdout, report);
    printWarnings(stdout, source);
    if (options.report) writeFileSync(options.report, `${JSON.stringify(report, null, 2)}\n`);
    return options.dryRun && report.preflight.failures.length > 0 ? 2 : 0;
  } catch (err) {
    if (err instanceof PreflightError)
      stderr.write(`${err.message}\n${issueLines(err.result.failures)}`);
    else stderr.write(`${errorText(err)}\n`);
    return 1;
  } finally {
    await source?.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli(process.argv.slice(2)).then((code) => process.exit(code));
}
