/**
 * Shared harness for the M2 wave 2b writer integration tests (tasks 21-27).
 *
 * WRITER API CONTRACT (src/import/writers/*.ts). Every writer takes a context first:
 *
 *   interface WriterContext {
 *     prisma: typeof import('../db').prisma;   // the app's Prisma client (the target)
 *     report: ReportBuilder;                   // src/import/report.ts; counts and warnings go here
 *   }
 *
 * Writers take already-read SOURCE ROWS (arrays, in the exact shape MysqlSourceReader yields; the row
 * types are the transform input types). They map them with the src/import/transform/* functions. They
 * read and write ImportMap through the ImportMap TABLE (ctx.prisma.importMap), not the in-memory class,
 * so ImportMap rows are part of the same transaction as the data they describe.
 *
 * ImportMap entity names: 'user' | 'group' | 'classification' | 'product' | 'component' | 'version' |
 * 'milestone' | 'keyword' | 'bug' | 'comment' | 'attachment' | 'flagtype' | 'flag' | 'savedSearch'.
 * sourceId is the Bugzilla id. targetId is the Typezilla id (equal for bug, comment, attachment, flag).
 * Report entity names are the same strings, plus 'membership', 'groupControl', 'cc', 'bugKeyword',
 * 'activity', 'dependency', 'duplicate'. Each written row calls report.written(entity), each skipped
 * (already in ImportMap / already present) row calls report.skipped(entity).
 *
 * See each test file header for the per-writer signature.
 */
import { MysqlSourceReader } from '../../src/import/source/mysqlReader';
import { SOURCE_COLUMNS } from '../../src/import/source/columns';
import { ReportBuilder } from '../../src/import/report';
import { prisma } from '../../src/db';
import { loadBugzillaFixture } from './bugzillaFixture';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Row = Record<string, any>;
export type Source = Record<string, Row[]> & {
  userEmail: (id: number) => string | null;
  fieldName: (id: number) => string | undefined;
};

/** Writers are imported by a computed path so a missing module fails each test, not the whole file. */
export const writer = <T = any>(name: string): Promise<T> =>
  import(/* @vite-ignore */ `../../src/import/writers/${name}`) as Promise<T>;

export const newCtx = () => ({ prisma, report: new ReportBuilder({ dryRun: false }) });
export type Ctx = ReturnType<typeof newCtx>;

/** Loads the Bugzilla fixture, reads every table into memory via MysqlSourceReader, then drops it. */
export async function readSource(): Promise<Source> {
  const fixture = await loadBugzillaFixture();
  const reader = new MysqlSourceReader(fixture.config, { charset: 'utf8mb4' });
  await reader.open();
  const tables: Record<string, Row[]> = {};
  try {
    for (const table of Object.keys(SOURCE_COLUMNS)) {
      if (table === 'attach_data') continue; // blobs are fetched one at a time via fetchBlob
      if (table === 'customfields') continue; // fork-only fallback table, absent from the real-Bugzilla fixture
      tables[table] = [];
      for await (const row of reader.readTable(table)) tables[table]!.push(row);
    }
  } finally {
    await reader.close();
    await fixture.drop();
  }
  const emails = new Map(tables.profiles!.map((p) => [p.userid as number, p.login_name as string]));
  const fields = new Map(tables.fielddefs!.map((f) => [f.id as number, f.name as string]));
  return Object.assign(tables, {
    userEmail: (id: number) => emails.get(id) ?? null,
    fieldName: (id: number) => fields.get(id),
  }) as Source;
}

/** The blob of an attachment as stored in the fixture (bytes asserted by the attachment tests). */
export const FIXTURE_BLOBS: Record<number, Buffer> = {
  1: Buffer.from('hello'),
  2: Buffer.from('00FF80410A00C3A9FE', 'hex'),
};
export const fetchFixtureBlob = async (attachId: number): Promise<Buffer | null> =>
  FIXTURE_BLOBS[attachId] ?? null;

// ---- Stage helpers: run earlier writers so a later writer has its prerequisites. ----

export async function importTaxonomy(ctx: Ctx, s: Source) {
  const { writeTaxonomy } = await writer('taxonomy');
  await writeTaxonomy(ctx, {
    classifications: s.classifications!,
    products: s.products!,
    components: s.components!,
    componentCcs: s.component_cc!,
    versions: s.versions!,
    milestones: s.milestones!,
    keywords: s.keyworddefs!,
    lookups: { userEmail: s.userEmail },
  });
}

export async function importUsers(ctx: Ctx, s: Source) {
  const { writeUsersAndGroups } = await writer('users');
  await writeUsersAndGroups(ctx, {
    profiles: s.profiles!,
    groups: s.groups!,
    userGroups: s.user_group_map!,
    groupGroups: s.group_group_map!,
    insiderGroup: 'insidergroup',
  });
}

export async function importBugs(ctx: Ctx, s: Source) {
  const { writeBugBatch } = await writer('bugs');
  return writeBugBatch(ctx, bugBatch(s, s.bugs!));
}

export const bugBatch = (s: Source, bugs: Row[]) => ({
  bugs,
  comments: s.longdescs!,
  cc: s.cc!,
  keywords: s.keywords!,
  activity: s.bugs_activity!,
  lookups: { userEmail: s.userEmail, fieldName: s.fieldName },
});

export async function importAttachments(ctx: Ctx, s: Source) {
  const { writeAttachment } = await writer('attachments');
  for (const row of s.attachments!)
    await writeAttachment(ctx, {
      row,
      fetchBlob: fetchFixtureBlob,
      lookups: { userEmail: s.userEmail },
    });
}

/** Taxonomy, users and bugs: the prerequisites of everything after the bug stage. */
export async function importThroughBugs(ctx: Ctx, s: Source) {
  await importUsers(ctx, s);
  await importTaxonomy(ctx, s);
  await importBugs(ctx, s);
}

export const warningCodes = (ctx: Ctx) => ctx.report.build().warnings.map((w) => w.code);
