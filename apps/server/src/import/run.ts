import type { prisma as prismaClient } from '../db';
import type { ImportOptions } from './options';
import { PreflightError, runPreflight, type PreflightIssue } from './preflight';
import { ReportBuilder, type ImportReport } from './report';
import type { SourceReader } from './source/reader';
import { writeAttachment } from './writers/attachments';
import { bumpAutoIncrement } from './writers/autoIncrement';
import { writeBugBatch } from './writers/bugs';
import { planCustomFields, writeCustomFields } from './writers/customFields';
import { writeFlags } from './writers/flags';
import { writeCommentTags } from './writers/commentTags';
import { writeRelations, writeSeeAlso } from './writers/relations';
import { writeSavedSearches } from './writers/savedSearches';
import { writeM4 } from './writers/m4';
import { writeM5 } from './writers/m5';
import { writeGroupInheritance } from './writers/groups';
import { writeParameters } from './writers/params';
import { writeGroupControls, writeTaxonomy } from './writers/taxonomy';
import { writeUsersAndGroups } from './writers/users';
import { writeFieldValues, writeWorkflowTransitions } from './writers/values';
import { mapGroupInheritance } from './transform/groups';
import { mapFlagTarget } from './transform/flag';
import { mapSeeAlso } from './transform/seeAlso';
import { mapCommentTags } from './transform/comment';
import { planParameters } from './transform/params';
import {
  mapStatusWorkflow,
  mapValueListRow,
  VALUE_LIST_TABLES,
  type ValueListRow,
} from './transform/values';

export type RunReport = ImportReport & {
  preflight: { failures: PreflightIssue[]; warnings: PreflightIssue[] };
};

export class ImportStageError extends Error {
  override name = 'ImportStageError';
  constructor(
    readonly stage: string,
    readonly report: RunReport,
    cause: unknown,
  ) {
    super(
      `Import stage '${stage}' failed: ${cause instanceof Error ? cause.message : String(cause)}`,
      { cause },
    );
  }
}

/** Source table -> report entity, for the dry-run read counts. */
const DRY_RUN_TABLES: Record<string, string> = {
  profiles: 'user',
  groups: 'group',
  products: 'product',
  components: 'component',
  bugs: 'bug',
  longdescs: 'comment',
  attachments: 'attachment',
  flagtypes: 'flagtype',
  flags: 'flag',
  namedqueries: 'savedSearch',
  bug_group_map: 'bugGroup',
  bug_see_also: 'seeAlso',
  longdescs_tags: 'commentTag',
  // M4: charts/series, settings, saved-search metadata and last visits.
  series_categories: 'seriesCategory',
  series: 'series',
  series_data: 'seriesData',
  series_subscriptions: 'seriesSubscription',
  category_group_map: 'categoryGroupMap',
  setting: 'setting',
  setting_value: 'settingValue',
  profile_setting: 'userSetting',
  namedquery_group_map: 'savedSearchShare',
  namedqueries_link_in_footer: 'footerLink',
  bug_user_last_visit: 'bugUserLastVisit',
  // M5: enabled bugmail cells, component watches and the whine graph.
  email_setting: 'emailPreference',
  component_watch: 'componentWatch',
  whine_events: 'whineEvent',
  whine_queries: 'whineQuery',
  whine_schedules: 'whineSchedule',
  watch: 'watchUser',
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
  for (const w of pre.warnings)
    report.warn({ code: w.code, entity: 'source', sourceId: 0, message: w.message });
  const custom = await planCustomFields(source, (w) => report.warn(w));
  // CF_FIELD_IGNORED stays only for cf_* columns that are not imported (no metadata and no values).
  for (const column of custom.unimported)
    report.warn({
      code: 'CF_FIELD_IGNORED',
      entity: 'bug',
      sourceId: 0,
      message: `Custom field ${column} is not imported (no metadata and no readable values)`,
    });
  const preflight = { failures: pre.failures, warnings: pre.warnings };
  const build = (): RunReport => ({ ...report.build(), preflight });

  if (options.dryRun) {
    for (const [table, entity] of Object.entries(DRY_RUN_TABLES))
      for await (const _row of source.readTable(table)) report.read(entity);
    report.read('customfield', custom.definitions.length);
    report.read('customFieldValue', custom.values.length);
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
  // Bugzilla 5.2: bugs_aliases (bug_id, alias) replaces the bugs.alias column.
  const schema = await source.inspectSchema();
  const hasBugsAliases = schema.columns.some((c) => c.table === 'bugs_aliases');
  const bugAliases = new Map<number, string>(
    hasBugsAliases
      ? (await rows('bugs_aliases')).map((r) => [Number(r.bug_id), String(r.alias)])
      : [],
  );

  await stage('users', async () =>
    writeUsersAndGroups(ctx, {
      profiles,
      groups: await rows('groups'),
      userGroups: await rows('user_group_map'),
      groupGroups: await rows('group_group_map'),
      insiderGroup: options.insiderGroup,
    }),
  );

  await stage('taxonomy', async () =>
    writeTaxonomy(ctx, {
      classifications: await rows('classifications'),
      products: await rows('products'),
      components: await rows('components'),
      componentCcs: await rows('component_cc'),
      versions: await rows('versions'),
      milestones: await rows('milestones'),
      keywords: await rows('keyworddefs'),
      lookups: userLookups,
    }),
  );

  await stage('groupInheritance', async () =>
    writeGroupInheritance(ctx, { rows: mapGroupInheritance(await rows('group_group_map')) }),
  );

  await stage('groupControls', async () =>
    writeGroupControls(ctx, { controls: await rows('group_control_map') }),
  );

  await stage('parameters', async () => {
    const raw = await source.readParameters?.();
    if (!raw) return;
    const { parameters, unknown } = planParameters(raw);
    for (const name of unknown)
      report.warn({
        code: 'PARAM_UNKNOWN',
        entity: 'parameter',
        sourceId: 0,
        message: `Parameter '${name}' is not in the parameter registry; not imported`,
      });
    await writeParameters(ctx, { parameters });
  });

  await stage('values', async () => {
    const warn = (w: Parameters<typeof report.warn>[0]) => report.warn(w);
    let statusRows: ValueListRow[] = [];
    for (const [table, field] of Object.entries(VALUE_LIST_TABLES)) {
      const list: ValueListRow[] = await rows(table);
      if (field === 'status') statusRows = list;
      const valueById = new Map(list.map((r) => [r.id, r.value]));
      await writeFieldValues(
        ctx,
        list.map((r) => mapValueListRow(field, r, (id) => valueById.get(id) ?? null, warn)),
      );
    }
    const statusById = new Map(statusRows.map((r) => [r.id, r.value]));
    await writeWorkflowTransitions(
      ctx,
      mapStatusWorkflow(
        await rows('status_workflow'),
        (id) => (id === null ? '' : (statusById.get(id) ?? null)),
        warn,
      ),
    );
  });

  await stage('customFields', async () => writeCustomFields(ctx, custom.definitions));

  // Creation-comment -> attachment links collected during the bug stage; applied
  // after the attachment stage (BugComment.attachId has a FK to Attachment).
  const commentAttachLinks: { commentId: number; attachId: number }[] = [];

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
    const bugGroups = byBug(await rows('bug_group_map'), 'bug_id');
    // Group the planned custom-field values by bug once; each batch then takes only its own rows
    // (the alternative filters the full list per batch).
    const customValues = byBug(custom.values, 'bugId');
    const lookups = {
      userEmail: userLookups.userEmail,
      fieldName: (id: number) => fields.get(id),
      importedCustomFields: new Set(custom.definitions.map((d) => d.name)),
      bugAlias: (bugId: number) => bugAliases.get(bugId) ?? null,
    };

    let batch: any[] = [];
    const flush = async () => {
      if (batch.length === 0) return;
      const of = (m: Map<number, any[]>) => batch.flatMap((b) => m.get(b.bug_id) ?? []);
      await writeBugBatch(ctx, {
        bugs: batch,
        comments: of(comments),
        cc: of(cc),
        keywords: of(keywords),
        activity: of(activity),
        bugGroups: of(bugGroups),
        customValues: of(customValues),
        lookups,
        commentAttachLinks,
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
      await writeAttachment(ctx, {
        row: row as any,
        fetchBlob: (id) => source.fetchBlob(id),
        lookups: userLookups,
      });
  });

  // BugComment.attachId links the attachment-creation comments announced in
  // longdescs.extra_data to their (now imported) attachments — the same
  // explicit relation the runtime writes for createAttachment. A private
  // attachment flips its creation comment private in the same backfill, so a
  // privacy change always reaches the comment through the relation, never
  // through text matching.
  if (commentAttachLinks.length > 0) {
    await stage('commentAttachLink', async () => {
      const byAttachment = new Map<number, number[]>();
      for (const link of commentAttachLinks) {
        const ids = byAttachment.get(link.attachId) ?? [];
        ids.push(link.commentId);
        byAttachment.set(link.attachId, ids);
      }
      for (const [attachId, commentIds] of byAttachment) {
        const attachment = await prisma.attachment.findUnique({
          where: { id: attachId },
          select: { isPrivate: true },
        });
        if (!attachment) {
          report.warn({
            code: 'COMMENT_ATTACH_MISSING',
            entity: 'comment',
            sourceId: attachId,
            message: `Comment attachment link references missing attachment ${attachId}; link dropped`,
          });
          continue;
        }
        await prisma.bugComment.updateMany({
          where: { id: { in: commentIds } },
          data: attachment.isPrivate ? { attachId, isPrivate: true } : { attachId },
        });
      }
    });
  }

  // M3: see-also links and comment tags. Both run after the bugs stage so the
  // 'bug'/'comment' ImportMap is populated; sources without the tables (M0-M2
  // fixtures) read as empty and the stages are no-ops.
  await stage('seeAlso', async () => {
    const raw = await rows('bug_see_also');
    if (raw.length === 0) return;
    const mapped = mapSeeAlso(raw, (w) => report.warn(w));
    if (mapped.length === 0) return;
    await writeSeeAlso(ctx, { rows: mapped });
  });

  await stage('commentTags', async () => {
    const raw = await rows('longdescs_tags');
    if (raw.length === 0) return;
    const mapped = mapCommentTags(raw, (w) => report.warn(w));
    if (mapped.length === 0) return;
    await writeCommentTags(ctx, { rows: mapped });
  });

  await stage('flags', async () => {
    const productNames = new Map<number, string>(
      (await rows('products')).map((p) => [p.id, p.name]),
    );
    const componentNames = new Map<number, string>(
      (await rows('components')).map((c) => [c.id, c.name]),
    );
    const targetLookups = {
      productName: (id: number) => productNames.get(id) ?? null,
      componentName: (id: number) => componentNames.get(id) ?? null,
    };
    const targets = async (table: string) =>
      (await rows(table)).flatMap(
        (r) => mapFlagTarget(r, targetLookups, (w) => report.warn(w)) ?? [],
      );
    await writeFlags(ctx, {
      flagTypes: await rows('flagtypes'),
      flags: await rows('flags'),
      lookups: userLookups,
      targets: {
        inclusions: await targets('flaginclusions'),
        exclusions: await targets('flagexclusions'),
      },
    });
  });

  await stage('relations', async () =>
    writeRelations(ctx, {
      dependencies: await rows('dependencies'),
      duplicates: await rows('duplicates'),
    }),
  );

  await stage('savedSearches', async () =>
    writeSavedSearches(ctx, { queries: await rows('namedqueries'), lookups: userLookups }),
  );

  await stage('m4', async () =>
    writeM4(ctx, {
      seriesCategories: await rows('series_categories'),
      series: await rows('series'),
      seriesData: await rows('series_data'),
      seriesSubscriptions: await rows('series_subscriptions'),
      categoryGroupMap: await rows('category_group_map'),
      settings: await rows('setting'),
      settingValues: await rows('setting_value'),
      profileSettings: await rows('profile_setting'),
      namedqueryGroupMap: await rows('namedquery_group_map'),
      namedqueriesLinkInFooter: await rows('namedqueries_link_in_footer'),
      bugUserLastVisit: await rows('bug_user_last_visit'),
      lookups: userLookups,
    }),
  );

  // M5: enabled bugmail cells, component watches and the whine graph. Runs after
  // the savedSearches stage so the savedSearch ImportMap (and the owner's
  // imported searches) is available for whine query resolution.
  // An ABSENT email_setting table (hasTable false) means the source carries no
  // preference information: import nothing and materialize nothing. A PRESENT
  // but empty table means every user deleted all rows: the writer materializes
  // the full opt-out.
  const emailSettings =
    source.hasTable && !(await source.hasTable('email_setting'))
      ? undefined
      : await rows('email_setting');
  await stage('m5', async () =>
    writeM5(ctx, {
      emailSettings,
      componentWatches: await rows('component_watch'),
      watches: await rows('watch'),
      namedQueries: await rows('namedqueries'),
      namedqueryGroupMap: await rows('namedquery_group_map'),
      userGroups: await rows('user_group_map'),
      whineEvents: await rows('whine_events'),
      whineQueries: await rows('whine_queries'),
      whineSchedules: await rows('whine_schedules'),
    }),
  );

  await stage('autoIncrement', () => bumpAutoIncrement({ prisma }));

  return build();
}
