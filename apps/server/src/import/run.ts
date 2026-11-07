import type { prisma as prismaClient } from '../db';
import type { ImportOptions } from './options';
import { PreflightError, runPreflight, type PreflightIssue } from './preflight';
import { ReportBuilder, type ImportReport } from './report';
import type { SourceReader } from './source/reader';
import { writeAttachment } from './writers/attachments';
import { bumpAutoIncrement } from './writers/autoIncrement';
import { writeBugBatch } from './writers/bugs';
import { writeFlags } from './writers/flags';
import { writeRelations } from './writers/relations';
import { writeSavedSearches } from './writers/savedSearches';
import { writeGroupControls, writeTaxonomy } from './writers/taxonomy';
import { writeUsersAndGroups } from './writers/users';

export type RunReport = ImportReport & { preflight: { failures: PreflightIssue[]; warnings: PreflightIssue[] } };

export class ImportStageError extends Error {
  override name = 'ImportStageError';
  constructor(readonly stage: string, readonly report: RunReport, cause: unknown) {
    super(`Import stage '${stage}' failed: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
  }
}

/** Source table -> report entity, for the dry-run read counts. */
const DRY_RUN_TABLES: Record<string, string> = {
  profiles: 'user', groups: 'group', products: 'product', components: 'component', bugs: 'bug',
  longdescs: 'comment', attachments: 'attachment', flagtypes: 'flagtype', flags: 'flag', namedqueries: 'savedSearch',
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function runImport(args: {
  source: SourceReader;
  prisma: typeof prismaClient;
  options: ImportOptions;
}): Promise<RunReport> {
  const { source, prisma, options } = args;

  const pre = await runPreflight({ source, prisma, options });
  if (!pre.ok && !options.dryRun) throw new PreflightError(pre);

  const report = new ReportBuilder({ dryRun: options.dryRun });
  for (const w of pre.warnings) report.warn({ code: w.code, entity: 'source', sourceId: 0, message: w.message });
  await reportCfFields(source, report);
  const preflight = { failures: pre.failures, warnings: pre.warnings };
  const build = (): RunReport => ({ ...report.build(), preflight });

  if (options.dryRun) {
    for (const [table, entity] of Object.entries(DRY_RUN_TABLES))
      for await (const _row of source.readTable(table)) report.read(entity);
    return build();
  }

  const ctx = { prisma, report };
  const rows = async (table: string): Promise<any[]> => {
    const out: any[] = [];
    for await (const row of source.readTable(table)) out.push(row);
    return out;
  };
  const stage = async (name: string, fn: () => Promise<void>): Promise<void> => {
    try {
      await fn();
    } catch (err) {
      throw new ImportStageError(name, build(), err);
    }
  };

  const profiles = await rows('profiles');
  const fielddefs = await rows('fielddefs');
  const emails = new Map<number, string>(profiles.map((p) => [p.userid, p.login_name]));
  const fields = new Map<number, string>(fielddefs.map((f) => [f.id, f.name]));
  const userLookups = { userEmail: (id: number) => emails.get(id) ?? null };

  await stage('users', async () =>
    writeUsersAndGroups(ctx, {
      profiles, groups: await rows('groups'), userGroups: await rows('user_group_map'),
      groupGroups: await rows('group_group_map'), insiderGroup: options.insiderGroup,
    }));

  await stage('taxonomy', async () =>
    writeTaxonomy(ctx, {
      classifications: await rows('classifications'), products: await rows('products'),
      components: await rows('components'), componentCcs: await rows('component_cc'),
      versions: await rows('versions'), milestones: await rows('milestones'),
      keywords: await rows('keyworddefs'), lookups: userLookups,
    }));

  await stage('groupControls', async () => writeGroupControls(ctx, { controls: await rows('group_control_map') }));

  await stage('bugs', async () => {
    const byBug = (all: any[], key: string) => {
      const m = new Map<number, any[]>();
      for (const r of all) (m.get(r[key]) ?? m.set(r[key], []).get(r[key])!).push(r);
      return m;
    };
    const comments = byBug(await rows('longdescs'), 'bug_id');
    const cc = byBug(await rows('cc'), 'bug_id');
    const keywords = byBug(await rows('keywords'), 'bug_id');
    const activity = byBug(await rows('bugs_activity'), 'bug_id');
    const lookups = { userEmail: userLookups.userEmail, fieldName: (id: number) => fields.get(id) };

    let batch: any[] = [];
    const flush = async () => {
      if (batch.length === 0) return;
      const of = (m: Map<number, any[]>) => batch.flatMap((b) => m.get(b.bug_id) ?? []);
      await writeBugBatch(ctx, {
        bugs: batch, comments: of(comments), cc: of(cc), keywords: of(keywords), activity: of(activity), lookups,
      });
      batch = [];
    };
    for await (const bug of source.readTable('bugs')) {
      batch.push(bug);
      if (batch.length >= options.batchSize) await flush();
    }
    await flush();
  });

  await stage('attachment', async () => {
    for await (const row of source.readTable('attachments'))
      await writeAttachment(ctx, { row: row as any, fetchBlob: (id) => source.fetchBlob(id), lookups: userLookups });
  });

  await stage('flags', async () =>
    writeFlags(ctx, { flagTypes: await rows('flagtypes'), flags: await rows('flags'), lookups: userLookups }));

  await stage('relations', async () =>
    writeRelations(ctx, { dependencies: await rows('dependencies'), duplicates: await rows('duplicates') }));

  await stage('savedSearches', async () =>
    writeSavedSearches(ctx, { queries: await rows('namedqueries'), lookups: userLookups }));

  await stage('autoIncrement', () => bumpAutoIncrement({ prisma }));

  return build();
}

/** Warns once per `cf_*` column of bugs: custom fields are never imported. */
async function reportCfFields(source: SourceReader, report: ReportBuilder): Promise<void> {
  const { columns } = await source.inspectSchema();
  for (const c of columns.filter((c) => c.table === 'bugs' && c.column.startsWith('cf_'))) {
    const n = source.countNonNull ? await source.countNonNull('bugs', c.column) : undefined;
    report.warn({
      code: 'CF_FIELD_IGNORED', entity: 'bug', sourceId: 0,
      message: `Custom field ${c.column} is not imported${n === undefined ? '' : ` (${n} non-null value${n === 1 ? '' : 's'})`}`,
    });
  }
}
