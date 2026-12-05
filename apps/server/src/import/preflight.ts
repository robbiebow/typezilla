import type { prisma as prismaClient } from '../db';
import type { ImportOptions } from './options';
import {
  COLUMN_ALTERNATES,
  OPTIONAL_FIELDDEFS_COLUMNS,
  OPTIONAL_SOURCE_COLUMNS,
  OPTIONAL_SOURCE_TABLES,
  SOURCE_COLUMNS,
} from './source/columns';
import type { SourceReader } from './source/reader';

export interface PreflightIssue {
  code: string;
  message: string;
  entity?: string;
  ids?: number[];
  table?: string;
  column?: string;
}

export interface PreflightResult {
  ok: boolean;
  failures: PreflightIssue[];
  warnings: PreflightIssue[];
}

export class PreflightError extends Error {
  override name = 'PreflightError';
  constructor(readonly result: PreflightResult) {
    super(`Preflight failed: ${result.failures.map((f) => `${f.code}: ${f.message}`).join('; ')}`);
  }
}

const CHUNK = 1000;

async function ids(source: SourceReader, table: string, column: string): Promise<number[]> {
  const out: number[] = [];
  for await (const row of source.readTable(table)) out.push(Number(row[column]));
  return out;
}

async function existing(
  find: (chunk: number[]) => Promise<{ id: number }[]>,
  all: number[],
): Promise<Set<number>> {
  const found = new Set<number>();
  for (let i = 0; i < all.length; i += CHUNK)
    for (const r of await find(all.slice(i, i + CHUNK))) found.add(r.id);
  return found;
}

const EXPECTED_CHARSET = {
  utf8mb4: 'utf8',
  latin1: 'latin1',
  'latin1-utf8-bytes': 'latin1',
} as const;

export async function runPreflight(args: {
  source: SourceReader;
  prisma: typeof prismaClient;
  options: ImportOptions;
}): Promise<PreflightResult> {
  const { source, prisma, options } = args;
  const failures: PreflightIssue[] = [];
  const warnings: PreflightIssue[] = [];

  const schema = await source.inspectSchema();
  const present = new Map<string, Set<string>>();
  for (const c of schema.columns) {
    if (!present.has(c.table)) present.set(c.table, new Set());
    present.get(c.table)!.add(c.column);
  }
  for (const [table, columns] of Object.entries(SOURCE_COLUMNS)) {
    const have = present.get(table);
    if (!have) {
      // Optional tables: `customfields` is a fork-only fallback (real Bugzilla 5 keeps the
      // definitions in fielddefs, custom=1) and `bugs_aliases` is the 5.2 alias table.
      if (OPTIONAL_SOURCE_TABLES.has(table)) continue;
      failures.push({
        code: 'MISSING_SOURCE_TABLE',
        table,
        message: `Source table ${table} is missing`,
      });
      continue;
    }
    for (const column of columns) {
      if (have.has(column)) continue;
      if (table === 'fielddefs' && OPTIONAL_FIELDDEFS_COLUMNS.has(column)) continue;
      // Optional source columns are selected only when present, never required.
      if (OPTIONAL_SOURCE_COLUMNS[table]?.includes(column)) continue;
      // Bugzilla 5.2 alternate shapes: bugs.alias lives in bugs_aliases and fielddefs.mandatory
      // is fielddefs.is_mandatory (COLUMN_ALTERNATES).
      const alternates = COLUMN_ALTERNATES[`${table}.${column}`];
      if (
        alternates?.every((alt) =>
          present.get(alt.slice(0, alt.indexOf('.')))?.has(alt.slice(alt.indexOf('.') + 1)),
        ) === true
      )
        continue;
      failures.push({
        code: 'MISSING_SOURCE_COLUMN',
        table,
        column,
        message: `Source column ${table}.${column} is missing`,
      });
    }
  }

  /**
   * Target rows of `entity` with no ImportMap row can only collide with the source. Starting from the
   * target keeps the source untouched when everything in the target was imported by us.
   */
  const collisions = async (
    entity: string,
    table: string,
    column: string,
    targetIds: () => Promise<number[]>,
  ) => {
    if (!present.has(table)) return;
    const all = await targetIds();
    const mapped = await existing(
      async (chunk) =>
        (await prisma.importMap.findMany({ where: { entity, sourceId: { in: chunk } } })).map(
          (r) => ({ id: r.sourceId }),
        ),
      all,
    );
    const unmapped = all.filter((i) => !mapped.has(i));
    if (unmapped.length === 0) return;
    const sourceIds = new Set(await ids(source, table, column));
    const bad = unmapped.filter((i) => sourceIds.has(i)).sort((a, b) => a - b);
    if (bad.length)
      failures.push({
        code: 'ID_COLLISION',
        entity,
        ids: bad,
        message: `${entity} ids already exist in the target without an import record: ${bad.join(', ')}`,
      });
  };
  await collisions('bug', 'bugs', 'bug_id', async () =>
    (await prisma.bug.findMany({ select: { id: true } })).map((r) => r.id),
  );
  await collisions('comment', 'longdescs', 'comment_id', async () =>
    (await prisma.bugComment.findMany({ select: { id: true } })).map((r) => r.id),
  );
  await collisions('attachment', 'attachments', 'attach_id', async () =>
    (await prisma.attachment.findMany({ select: { id: true } })).map((r) => r.id),
  );

  // M1: bug_group_map rows import as BugGroup (writers/bugs.ts), so they no longer gate preflight.

  const expected = EXPECTED_CHARSET[options.sourceCharset];
  const mismatched = schema.columns.filter(
    (c) =>
      c.charset !== null &&
      SOURCE_COLUMNS[c.table]?.includes(c.column) &&
      !c.charset.startsWith(expected),
  );
  if (mismatched.length)
    warnings.push({
      code: 'CHARSET_MISMATCH',
      message: `${mismatched.length} source column(s) are not ${expected}-based but --source-charset is ${options.sourceCharset}`,
    });

  if (schema.maxAllowedPacket < options.maxAttachmentMb * 1024 * 1024)
    warnings.push({
      code: 'MAX_ALLOWED_PACKET_LOW',
      message: `max_allowed_packet (${schema.maxAllowedPacket} bytes) is below --max-attachment-mb (${options.maxAttachmentMb} MiB)`,
    });

  return { ok: failures.length === 0, failures, warnings };
}
