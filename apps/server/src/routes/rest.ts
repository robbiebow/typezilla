import {
  BugStatus,
  booleanChartSchema,
  bugsToCSV,
  castVoteSchema,
  createBugSchema,
  createFlagTypeSchema,
  customFieldInputSchema,
  editCommentSchema,
  NOTIFICATION_EVENTS,
  type NotificationEvent,
  paginated,
  MAX_PAGE_SIZE,
  paginationSchema,
  Resolution,
  setFlagSchema,
  sortColumnsQuerySchema,
  sortDirectionsQuerySchema,
  timeInputSchema,
  type BooleanChart,
} from '@typezilla/shared';
import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { NotFoundError, ValidationError, CodedHttpError, ForbiddenError } from '../errors';
import { readAttachmentUpload } from './attachmentUpload';
import { buildAttachmentBaseRedirect } from './attachmentBase';
import { requireAuth, resolveUser } from '../middleware/auth';
import {
  createAttachment,
  getAttachment,
  isInsider as isInsiderMember,
  listAttachments,
  markObsolete,
  unmarkObsolete,
} from '../repositories/attachmentRepository';
import {
  getSystemParameterValues,
  getSystemParameterValuesFresh,
  isParamOn,
} from '../repositories/systemParameterRepository';
import {
  cloneCustomFieldValues,
  createBug,
  DEFAULT_COLUMNS,
  getBug,
  getBugVersion,
  listActivity,
  listBugs,
  midairCollision,
  updateBug,
  withCustomFields,
  withKeywords,
  withMyVote,
  withSeeAlso,
} from '../repositories/bugRepository';
import { issueMassToken, issueUpdateToken, verifyMassToken, verifyUpdateToken } from '../bugTokens';
import { addComment, editComment, listComments } from '../repositories/commentRepository';
import { withTimeTracking, isTimeTrackingMember } from '../repositories/timeTrackingRepository';
import {
  clearFlag,
  createFlagType,
  listFlags,
  listFlagTypes,
  setFlag,
} from '../repositories/flagRepository';
import { runReport } from '../repositories/reportRepository';
import { prisma } from '../db';
import { addCc, listCc, removeCc } from '../repositories/bugCcRepository';
import { addSeeAlsoUrl, listSeeAlso, removeSeeAlsoUrl } from '../repositories/seeAlsoRepository';
import { castVote, getVoteState, removeVote } from '../repositories/voteRepository';
import {
  addDependency,
  getDependencies,
  removeDependency,
} from '../repositories/dependencyRepository';
import { getPreferences, setPreference } from '../repositories/emailPreferenceRepository';
import {
  createSavedSearch,
  deleteSavedSearch,
  getSavedSearch,
  listSavedSearches,
  runSavedSearch,
  shareSavedSearchWithGroup,
  unshareSavedSearchFromGroup,
} from '../repositories/savedSearchRepository';
import { createWhine, deleteWhine, listWhines } from '../repositories/whineRepository';
import {
  createFieldValue,
  deleteFieldValue,
  listFieldValues,
  updateFieldValue,
} from '../repositories/fieldValueRepository';
import { getWorkflowDefinition, saveWorkflowDefinition } from '../repositories/workflowRepository';
import {
  editableFieldNameSchema,
  fieldValueInputSchema,
  type WorkflowDefinition,
} from '@typezilla/shared';
import { createKeyword, listKeywords, removeKeyword } from '../repositories/keywordRepository';
import {
  getVisibleProductIds,
  getProductControls,
  getUserGroupIds,
  isInsider,
} from '../repositories/permissionRepository';
import { canEnterBug, canSeeProduct } from '@typezilla/shared';
import { paramFlag } from '../repositories/paramEffects';
import { seeAlsoMutationBodySchema, seeAlsoReplacementSchema } from '@typezilla/shared/seeAlso';
import {
  addCustomFieldOption,
  createCustomField,
  listApplicableCustomFields,
  listCustomFields,
  removeCustomField,
  removeCustomFieldOption,
  updateCustomField,
  updateCustomFieldOption,
} from '../repositories/customFieldRepository';
import { HIDDEN, requireAdmin } from './adminGuard';
import { addWatch, getWatching, removeWatch } from '../repositories/watchUserRepository';
import {
  addComponentWatch,
  listComponentWatches,
  removeComponentWatch,
} from '../repositories/componentWatchRepository';
import {
  attachmentCreatedSchema,
  activitySchema,
  attachmentMetaSchema,
  bugRowSchema,
  bugSchema,
  commentSchema,
  dependencySchema,
  flagSchema,
  flagTypeSchema,
  paginatedResponseSchema,
  preferencesSchema,
  reportSchema,
  savedSearchSchema,
  seeAlsoListSchema,
  userSchema,
  whineSchema,
} from './schemas';

const id = z.string().regex(/^\d+$/, 'id must be a positive integer').transform(Number);
const idParams = z.object({ id });
const optionIdParams = z.object({ id, optionId: id });
const savedSearchGroupParams = z.object({ id, groupId: id });
/** Numeric strings are bug ids; anything else is an alias. */
const idOrAliasParams = z.object({
  id: z
    .string()
    .min(1)
    .transform((v) => (/^\d+$/.test(v) ? Number(v) : v)),
});
const listBugsQuery = paginationSchema.extend({
  // No default: an omitted limit falls back to the `default_search_limit` parameter.
  limit: z.coerce.number().int().min(0).max(MAX_PAGE_SIZE).optional(),
  quicksearch: z.string().optional(),
  columns: z.string().optional(),
  chart: z.string().optional(),
  sort: sortColumnsQuerySchema,
  dir: sortDirectionsQuerySchema,
});

/**
 * Row cap for CSV export (M4 decision 4): `bugsToCSV` buffers the whole body, so the
 * export is capped at 10k rows. The route raises `listBugs`'s 250-row clamp via its
 * `maxLimit` option; a caller-supplied `limit` can only lower the row count.
 */
const CSV_ROW_CAP = 10_000;

/** CSV export accepts the listBugsQuery plus savedSearchId; `limit` is optional (default: the cap). */
const csvExportQuery = listBugsQuery.extend({
  savedSearchId: id.optional(),
  limit: z.coerce.number().int().min(0).max(CSV_ROW_CAP).optional(),
});

/**
 * Grouped-count report (M4 decision 6): `groupBy` plus exactly one of `chart`
 * (JSON string), `savedSearchId` or `quicksearch`.
 */
const reportQuery = z.object({
  groupBy: z.string().min(1),
  chart: z.string().optional(),
  savedSearchId: id.optional(),
  quicksearch: z.string().optional(),
});

/**
 * "Add a bug field" checklist (generalised in M3): schema.prisma + migration;
 * `createBugSchema` (shared); UPDATABLE_FIELDS (bugRepository); this body;
 * `bugSchema`/`bugRowSchema` (routes/schemas.ts); SCALAR_COLUMNS/COLUMNS
 * (bugRepository); CHART_FIELDS (shared search). Activity goes through recordActivity.
 */
/** Exported for the Bugzilla compat layer (routes/compat.ts), which validates its mapped patch with it. */
export const updateBugBody = z.object({
  summary: z.string().min(1).optional(),
  status: z.enum(Object.values(BugStatus) as [string, ...string[]]).optional(),
  resolution: z
    .enum(Object.values(Resolution) as [string, ...string[]])
    .nullable()
    .optional(),
  duplicateOfId: z.number().int().nullable().optional(),
  /** Taxonomy move: the effective (product, component, version) tuple. */
  productId: z.number().int().optional(),
  componentId: z.number().int().optional(),
  versionId: z.number().int().optional(),
  severity: z.string().optional(),
  priority: z.string().optional(),
  assigneeEmail: z.email().nullable().optional(),
  qaContactEmail: z.email().nullable().optional(),
  alias: createBugSchema.shape.alias,
  whiteboard: z.string().max(255).nullable().optional(),
  targetMilestoneId: z.number().int().nullable().optional(),
  deadline: createBugSchema.shape.deadline,
  /** Time-tracking fields; rejected with 403 for non-members of `timetrackinggroup`. */
  estimatedTime: timeInputSchema.nullable().optional(),
  remainingTime: timeInputSchema.nullable().optional(),
  keywords: createBugSchema.shape.keywords,
  /** Full replacement of the see-also collection (M3). */
  see_also: seeAlsoReplacementSchema.optional(),
  groups: z.array(z.string()).optional(),
  customFields: createBugSchema.shape.customFields,
  /** Comment stored with the update; required by comment-required transitions. */
  comment: z.string().optional(),
  /** Mid-air protection: the rendered version's delta_ts and signed token, sent together. */
  delta_ts: z.string().optional(),
  token: z.string().optional(),
});

const addCommentBody = z.object({
  text: z.string().min(1),
  isPrivate: z.boolean().optional(),
  isMarkdown: z.boolean().optional(),
  /** Hours worked, logged against the comment; member-only. */
  workTime: timeInputSchema.optional(),
});

/** Admin custom-field create body (M3); the repository re-validates and owns the errors. */
const customFieldBody = customFieldInputSchema;

const setFlagBody = setFlagSchema.omit({ requesteeEmail: true }).extend({
  attachmentId: z.number().int().nullable().optional(),
  flagTypeId: z.number().int(),
  requestee: z.email().optional(),
});

/** Whine create body (M4 decision 16, M5 parity fields); the repository owns the validation and errors. */
export const createWhineBody = z.object({
  savedSearchId: z.number().int(),
  recipients: z.array(z.string()).min(1),
  cadence: z.enum(['daily', 'weekly']),
  dayOfWeek: z.number().int().nullable().optional(),
  hourUtc: z.number().int().optional(),
  recipientGroupIds: z.array(z.number().int()).optional(),
  savedSearchIds: z.array(z.number().int()).optional(),
  onlyIfResults: z.boolean().optional(),
});

function parseChart(raw: string): BooleanChart {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ValidationError('chart must be valid JSON');
  }
  const result = booleanChartSchema.safeParse(parsed);
  // The 400 envelope names the first schema issue so callers can tell exactly
  // what was wrong with their chart condition.
  if (!result.success)
    throw new ValidationError(result.error.issues[0]?.message ?? 'invalid chart');
  return result.data;
}

function page<T>(items: T[], { limit, offset }: { limit: number; offset: number }) {
  return paginated(items.slice(offset, offset + limit), items.length, { limit, offset });
}

export async function restRoutes(fastify: FastifyInstance) {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });
  app.addHook('onRequest', (request, reply, done) => {
    const anonymousBugList =
      request.method === 'GET' &&
      request.routeOptions.url === '/rest/bug' &&
      !isParamOn(request.siteParams?.requirelogin);
    if (anonymousBugList) {
      resolveUser(request).then((resolved) => {
        request.user = resolved ?? undefined;
        done();
      }, done);
      return;
    }
    return requireAuth(request, reply, done);
  });

  const user = (request: { user?: { id: number; email: string } }) => request.user!;
  /** Returns the caller after checking they can see the bug (404 otherwise). */
  const authorizeBug = async (request: {
    params: { id: number };
    user?: { id: number; email: string };
  }) => {
    const u = user(request);
    await getBug(request.params.id, u.id, u.email);
    return u;
  };
  /**
   * Stamps the bug's current version (delta_ts plus a credential-bound
   * updateToken) onto a serialized bug. Version stamping is response
   * enrichment: if the high-water read fails, the bug is served without a
   * version and clients fall back to the legacy (unversioned) update path.
   */
  const withVersion = async <T extends { id: number }>(
    request: { log: { warn: (message: string) => void } },
    bug: T,
    credential: string,
  ): Promise<T & { delta_ts?: string; updateToken?: string }> => {
    try {
      const version = await getBugVersion(bug.id);
      return {
        ...bug,
        delta_ts: version.deltaTs,
        updateToken: issueUpdateToken({ credential, bugId: bug.id, ...version }, new Date()),
      };
    } catch (err) {
      request.log.warn(`failed to stamp version on bug ${bug.id}: ${String(err)}`);
      return bug;
    }
  };

  app.get(
    '/rest/bug',
    {
      schema: {
        tags: ['bugs'],
        querystring: listBugsQuery,
        response: {
          200: paginatedResponseSchema(bugRowSchema).extend({
            bugs: z.array(bugRowSchema),
            columns: z.array(z.string()).optional(),
          }),
        },
      },
    },
    async (request) => {
      const { quicksearch, columns, chart, limit, offset, sort, dir } = request.query;
      // listBugs applies the query-panel defaults (search_allow_no_criteria, defaultquery).
      const {
        bugs,
        total,
        limit: effectiveLimit,
      } = await listBugs(request.user?.id ?? 0, {
        quickSearch: quicksearch,
        columns: columns?.split(','),
        chart: chart === undefined ? undefined : parseChart(chart),
        sort,
        dir,
        limit,
        offset,
      });
      const result = paginated(bugs, total, { limit: effectiveLimit, offset });
      // Bugzilla's /rest/bug envelope names the array `bugs`; keep `data` for the
      // paginated envelope used across the rest of the API.
      return { ...result, bugs: result.data, columns: columns?.split(',') };
    },
  );

  app.get(
    '/rest/bug/:id',
    { schema: { tags: ['bugs'], params: idOrAliasParams, response: { 200: bugSchema } } },
    async (request) => {
      const u = user(request);
      const bug = await getBug(request.params.id, u.id, u.email);
      // Time-tracking fields are shown only to members of `timetrackinggroup`
      // (non-member responses carry all three as null).
      const versioned = await withTimeTracking(bug, u.id);
      // The rendered version: ISO delta_ts plus a credential-bound token the
      // edit form returns with the next update (mid-air protection).
      return withVersion(request, versioned, u.email);
    },
  );

  // Hidden from the OpenAPI document: it returns text/csv, not a schema-able JSON body.
  app.get(
    '/rest/bug.csv',
    { schema: { hide: true, querystring: csvExportQuery } },
    async (request, reply) => {
      const { quicksearch, columns, chart, limit, offset, savedSearchId, sort, dir } =
        request.query;
      const cols = columns === undefined ? DEFAULT_COLUMNS : columns.split(',');
      const query = { columns: cols, limit: limit ?? CSV_ROW_CAP, offset, sort, dir };
      const { bugs, total } =
        savedSearchId === undefined
          ? await listBugs(
              user(request).id,
              {
                ...query,
                quickSearch: quicksearch,
                chart: chart === undefined ? undefined : parseChart(chart),
              },
              { maxLimit: CSV_ROW_CAP },
            )
          : await runSavedSearch(savedSearchId, user(request).id, query, { maxLimit: CSV_ROW_CAP });
      if (total > CSV_ROW_CAP) reply.header('X-Truncated-At', String(CSV_ROW_CAP));
      return reply
        .header('Content-Type', 'text/csv; charset=utf-8')
        .header('Content-Disposition', 'attachment; filename="bugs.csv"')
        .send(bugsToCSV(bugs, cols));
    },
  );

  app.get(
    '/rest/report',
    { schema: { tags: ['bugs'], querystring: reportQuery, response: { 200: reportSchema } } },
    async (request) => {
      const { groupBy, chart, savedSearchId, quicksearch } = request.query;
      return runReport(user(request).id, {
        groupBy,
        chart: chart === undefined ? undefined : parseChart(chart),
        savedSearchId,
        quicksearch,
      });
    },
  );

  app.post(
    '/rest/bug',
    { schema: { tags: ['bugs'], body: createBugSchema, response: { 201: bugSchema } } },
    async (request, reply) =>
      reply
        .code(201)
        .send(
          await withTimeTracking(
            await withMyVote(
              await withCustomFields(
                await withKeywords(await createBug(request.body, user(request).id)),
              ),
              user(request).email,
            ),
            user(request).id,
          ),
        ),
  );

  app.put(
    '/rest/bug/:id',
    {
      schema: {
        tags: ['bugs'],
        params: idParams,
        body: updateBugBody,
        response: { 200: bugSchema },
      },
    },
    async (request) => {
      const u = user(request);
      const { delta_ts, token, ...patch } = request.body as Parameters<typeof updateBug>[1] & {
        delta_ts?: string;
        token?: string;
      };
      // Legacy (tokenless) updates keep the old behavior; versioned updates
      // require delta_ts and token together.
      if ((delta_ts === undefined) !== (token === undefined)) {
        throw new ValidationError('delta_ts and token must be sent together');
      }
      let version: ReturnType<typeof verifyUpdateToken> = null;
      if (token !== undefined) {
        version = verifyUpdateToken(
          token,
          { credential: u.email, bugId: request.params.id },
          new Date(),
        );
        if (version === null) {
          throw new CodedHttpError(403, 'invalid_token', 'invalid or expired form token');
        }
      }
      // Mid-air check, before any mutation: intervening activity/comments
      // since the rendered version are a conflict unless they are CC-only.
      // The authoritative re-check runs inside the update transaction (see
      // applyBugUpdate); this pre-check is the fast path.
      if (version !== null) {
        const collision = await midairCollision(prisma, request.params.id, version, {
          actorEmail: u.email,
          actorUserId: u.id,
        });
        if (collision) throw collision;
      }
      const bug = await updateBug(request.params.id, patch, u.email, u.id, version ?? undefined);
      // The PUT response always carries the current see-also set, even when the
      // patch omitted it, plus the time-tracking view for this caller and the
      // bug's fresh version for the next render.
      const serialized = await withTimeTracking(
        await withMyVote(
          await withCustomFields(await withKeywords(await withSeeAlso(bug))),
          u.email,
        ),
        u.id,
      );
      return withVersion(request, serialized, u.email);
    },
  );

  // Visibility-safe clone draft: pre-fills a new-bug form from a bug the
  // actor may see, redacting private comments and time fields for callers
  // who may not view them. A cross-product draft targets another product the
  // actor must be able to enter (403), and drops component/version.
  const cloneDraftSchema = z.object({
    productId: z.number().int(),
    componentId: z.number().int().optional(),
    versionId: z.number().int().optional(),
    summary: z.string(),
    severity: z.string(),
    priority: z.string(),
    hardware: z.string().nullable().optional(),
    os: z.string().nullable().optional(),
    whiteboard: z.string().nullable().optional(),
    keywords: z.array(z.string()),
    cc: z.array(z.string()),
    dependsOn: z.array(z.number().int()),
    blocks: z.array(z.number().int()),
    customFields: z.record(z.string(), z.unknown()),
    deadline: z.string().optional(),
    estimatedTime: z.number().optional(),
    remainingTime: z.number().optional(),
    description: z.string(),
    commentIsPrivate: z.boolean(),
  });
  app.get(
    '/rest/bug/:id/clone',
    {
      schema: {
        tags: ['bugs'],
        params: idParams,
        querystring: z.object({ productId: id.optional() }),
        response: { 200: z.object({ clonedBugId: z.number().int(), draft: cloneDraftSchema }) },
      },
    },
    async (request) => {
      const u = user(request);
      const source = await getBug(request.params.id, u.id, u.email);
      const targetProductId = request.query.productId ?? source.productId;
      const crossProduct = targetProductId !== source.productId;
      if (crossProduct) {
        const [groupIds, controls] = await Promise.all([
          getUserGroupIds(u.id),
          getProductControls(targetProductId),
        ]);
        if (!canSeeProduct(groupIds, controls) || !canEnterBug(groupIds, controls)) {
          throw new ForbiddenError('not allowed to enter bugs in that product');
        }
      }
      // Private first comments stay out of the draft for non-insiders. Time
      // fields are subject to strict timetrackinggroup membership (the registry
      // default `editbugs` applies while the parameter is unset), so a
      // non-member never receives times in the draft.
      const insider = await isInsider(u.id);
      const canSeeTime = await isTimeTrackingMember(u.id);
      const [deps, directCc, componentCc, firstComment, customRows] = await Promise.all([
        getDependencies(source.id, u.id),
        listCc(source.id),
        prisma.componentCc.findMany({
          where: { componentId: source.componentId },
          select: { email: true },
        }),
        prisma.bugComment.findFirst({
          where: { bugId: source.id, ...(insider ? {} : { isPrivate: false }) },
          orderBy: { id: 'asc' },
        }),
        prisma.bugCustomValue.findMany({
          where: { bugId: source.id },
          include: { option: { select: { value: true } } },
          orderBy: { id: 'asc' },
        }),
      ]);
      const draft: z.infer<typeof cloneDraftSchema> = {
        productId: targetProductId,
        // A cross-product clone cannot keep the source taxonomy triple.
        ...(crossProduct ? {} : { componentId: source.componentId, versionId: source.versionId }),
        summary: source.summary,
        severity: source.severity,
        priority: source.priority,
        ...(source.hardware !== null ? { hardware: source.hardware } : {}),
        ...(source.os !== null ? { os: source.os } : {}),
        ...(source.whiteboard !== null ? { whiteboard: source.whiteboard } : {}),
        keywords: source.keywords,
        cc: [...new Set([...directCc, ...componentCc.map((c) => c.email)])],
        // The clone depends on the source bug itself, prefixed before the
        // source's own visible blockers.
        dependsOn: [...new Set([source.id, ...deps.dependsOn])],
        blocks: deps.blocks,
        // The in-process definitions cache may predate fields created outside
        // the admin surface, so the draft reads the definitions fresh.
        customFields: cloneCustomFieldValues(
          await listCustomFields({ includeInactive: true }),
          source.productId,
          customRows,
        ),
        ...(source.deadline !== null
          ? { deadline: source.deadline.toISOString().slice(0, 10) }
          : {}),
        ...(canSeeTime
          ? {
              ...(source.estimatedTime !== null ? { estimatedTime: source.estimatedTime } : {}),
              ...(source.remainingTime !== null ? { remainingTime: source.remainingTime } : {}),
            }
          : {}),
        description: `+++ This bug was initially created as a clone of Bug #${source.id} +++${firstComment ? `\n\n${firstComment.text}` : ''}`,
        commentIsPrivate: false,
      };
      return { clonedBugId: source.id, draft };
    },
  );

  app.get(
    '/rest/bug/:id/comment',
    {
      schema: {
        tags: ['comments'],
        params: idParams,
        querystring: paginationSchema,
        response: {
          200: paginatedResponseSchema(commentSchema).extend({ comments: z.array(commentSchema) }),
        },
      },
    },
    async (request) => {
      const u = await authorizeBug(request);
      const { comments, total } = await listComments(request.params.id, request.query, u.id);
      const result = paginated(comments, total, request.query);
      return { ...result, comments: result.data };
    },
  );

  app.post(
    '/rest/bug/:id/comment',
    {
      schema: {
        tags: ['comments'],
        params: idParams,
        body: addCommentBody,
        response: { 201: commentSchema },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const { text, isPrivate, workTime, isMarkdown } = request.body;
      return reply
        .code(201)
        .send(
          await addComment(request.params.id, u.email, text, isPrivate, workTime, u.id, isMarkdown),
        );
    },
  );

  app.put(
    '/rest/bug/:id/comment/:commentId',
    {
      schema: {
        tags: ['comments'],
        params: z.object({ id, commentId: id }),
        body: editCommentSchema,
        response: { 200: commentSchema },
      },
    },
    async (request) => {
      const u = await authorizeBug(request);
      return editComment(request.params.commentId, u.id, request.body, request.params.id);
    },
  );

  app.get(
    '/rest/flag-type',
    {
      schema: {
        tags: ['flag-types'],
        querystring: paginationSchema,
        response: { 200: paginatedResponseSchema(flagTypeSchema) },
      },
    },
    async (request) => page(await listFlagTypes(), request.query),
  );

  app.post(
    '/rest/flag-type',
    {
      schema: {
        tags: ['flag-types'],
        body: createFlagTypeSchema,
        response: { 201: flagTypeSchema },
      },
    },
    async (request, reply) =>
      reply.code(201).send(await createFlagType(user(request).id, request.body)),
  );

  app.put(
    '/rest/attachment/:id',
    {
      schema: {
        tags: ['attachments'],
        params: idParams,
        body: z.object({ isObsolete: z.boolean() }),
        response: { 200: attachmentMetaSchema },
      },
    },
    async (request) => {
      const u = user(request);
      const { id: attachmentId } = request.params;
      return request.body.isObsolete
        ? markObsolete(attachmentId, u.id)
        : unmarkObsolete(attachmentId, u.id);
    },
  );

  app.get(
    '/rest/user/:email',
    {
      schema: {
        tags: ['users'],
        params: z.object({ email: z.string() }),
        response: { 200: userSchema },
      },
    },
    async (request) => {
      const found = await prisma.user.findUnique({
        where: { email: decodeURIComponent(request.params.email) },
        select: { id: true, email: true, locale: true, isActive: true, createdAt: true },
      });
      if (!found) throw new NotFoundError('user not found');
      return found;
    },
  );

  app.get(
    '/rest/bug/:id/attachment',
    {
      schema: {
        tags: ['attachments'],
        params: idParams,
        querystring: paginationSchema,
        response: {
          200: paginatedResponseSchema(attachmentMetaSchema).extend({
            attachments: z.array(attachmentMetaSchema),
          }),
        },
      },
    },
    async (request) => {
      const u = user(request);
      await getBug(request.params.id, u.id, u.email);
      const rows = await listAttachments(request.params.id, { viewerId: u.id });
      // The named `attachments` alias is part of the OpenAPI contract (same
      // convention as `comments` on the comment list): the complete visible
      // list alongside the paginated `data` slice.
      return { ...page(rows, request.query), attachments: rows };
    },
  );

  app.post(
    '/rest/bug/:id/attachment',
    {
      schema: {
        tags: ['attachments'],
        consumes: ['multipart/form-data'],
        params: idParams,
        response: { 201: attachmentCreatedSchema },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const { filename, mimeType, content, isPrivate, description, isPatch } =
        await readAttachmentUpload(request, u.id);
      const attachmentId = await createAttachment(request.params.id, u.email, {
        filename,
        mimeType,
        content,
        isPrivate,
        ...(description !== undefined && { description }),
        ...(isPatch !== undefined && { isPatch }),
      });
      return reply.code(201).send({ id: attachmentId });
    },
  );

  app.get(
    '/rest/attachment/:id',
    { schema: { tags: ['attachments'], params: idParams } },
    async (request, reply) => {
      const u = user(request);
      const attachment = await getAttachment(request.params.id);
      await getBug(attachment.bugId, u.id, u.email);
      // A private attachment must not leak its existence or bytes to non-insiders.
      if (attachment.isPrivate && !(await isInsiderMember(u.id))) {
        throw new NotFoundError('attachment not found');
      }
      const filename = attachment.filename.replace(/["\\\r\n]/g, '_');
      const {
        allow_attachment_display: display,
        attachment_base: base,
        urlbase,
        sslbase,
      } = await getSystemParameterValuesFresh([
        'allow_attachment_display',
        'attachment_base',
        'urlbase',
        'sslbase',
      ]);
      // Serve from the alternate attachment host (never redirect a request already addressed to it).
      const redirect = buildAttachmentBaseRedirect(
        { attachmentBase: base, urlbase, sslbase },
        { bugId: attachment.bugId, host: request.host, path: request.url },
      );
      if (redirect !== null) return reply.redirect(redirect, 302);
      const inline = isParamOn(display);
      // Inline display is sandboxed so an active-content attachment cannot run in the application origin.
      if (inline)
        reply
          .header('content-security-policy', 'sandbox')
          .header('x-content-type-options', 'nosniff');
      return reply
        .header('content-type', attachment.mimeType)
        .header(
          'content-disposition',
          `${inline ? 'inline' : 'attachment'}; filename="${filename}"`,
        )
        .send(Buffer.from(attachment.content));
    },
  );

  app.get(
    '/rest/bug/:id/flag',
    {
      schema: {
        tags: ['flags'],
        params: idParams,
        querystring: paginationSchema,
        response: { 200: paginatedResponseSchema(flagSchema) },
      },
    },
    async (request) => {
      await authorizeBug(request);
      return page(await listFlags(request.params.id), request.query);
    },
  );

  app.post(
    '/rest/bug/:id/flag',
    {
      schema: {
        tags: ['flags'],
        params: idParams,
        body: setFlagBody,
        response: { 201: flagSchema },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const { attachmentId, flagTypeId, status, requestee } = request.body;
      return reply
        .code(201)
        .send(
          await setFlag(
            request.params.id,
            attachmentId ?? null,
            flagTypeId,
            status,
            u.email,
            requestee,
          ),
        );
    },
  );

  app.delete(
    '/rest/bug/:id/flag/:flagId',
    {
      schema: {
        tags: ['flags'],
        params: z.object({ id, flagId: id }),
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const flag = await prisma.flag.findUnique({ where: { id: request.params.flagId } });
      if (flag?.bugId !== request.params.id) throw new NotFoundError('flag not found');
      await clearFlag(flag.id, u.email);
      return reply.code(204).send(null);
    },
  );

  const ccList = z.object({ data: z.array(z.string()) });
  const idList = z.object({ data: z.array(z.number().int()) });
  const componentWatchRow = z.object({
    componentId: z.number().int(),
    flagRequestsOnly: z.boolean(),
    component: z.object({ id: z.number().int(), name: z.string() }),
    product: z.object({ id: z.number().int(), name: z.string() }),
  });
  const componentWatchList = z.object({ data: z.array(componentWatchRow) });
  const voteState = z.object({
    data: z.object({ total: z.number().int(), mine: z.number().int() }),
  });

  app.get(
    '/rest/bug/:id/dependency',
    { schema: { tags: ['dependencies'], params: idParams, response: { 200: dependencySchema } } },
    async (request) => {
      await authorizeBug(request);
      return getDependencies(request.params.id, user(request).id);
    },
  );

  app.post(
    '/rest/bug/:id/dependency',
    {
      schema: {
        tags: ['dependencies'],
        params: idParams,
        body: z.object({ blockerId: z.number().int().positive() }),
        response: { 201: dependencySchema },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const { blockerId } = request.body;
      await getBug(blockerId, u.id, u.email);
      await addDependency(blockerId, request.params.id, u.email);
      return reply.code(201).send(await getDependencies(request.params.id, u.id));
    },
  );

  app.delete(
    '/rest/bug/:id/dependency/:blockerId',
    {
      schema: {
        tags: ['dependencies'],
        params: z.object({ id, blockerId: id }),
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      await removeDependency(request.params.blockerId, request.params.id, u.email);
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/rest/bug/:id/see_also',
    { schema: { tags: ['see also'], params: idParams, response: { 200: seeAlsoListSchema } } },
    async (request) => {
      await authorizeBug(request);
      return {
        see_also: await listSeeAlso(request.params.id),
        enabled: await paramFlag('use_see_also'),
      };
    },
  );

  app.post(
    '/rest/bug/:id/see_also',
    {
      schema: {
        tags: ['see also'],
        params: idParams,
        body: seeAlsoMutationBodySchema,
        response: { 200: seeAlsoListSchema, 201: seeAlsoListSchema },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const { created, urls } = await addSeeAlsoUrl(
        request.params.id,
        request.body.url,
        u.email,
        u.id,
      );
      return reply.code(created ? 201 : 200).send({
        see_also: urls,
        enabled: await paramFlag('use_see_also'),
      });
    },
  );

  app.delete(
    '/rest/bug/:id/see_also',
    {
      schema: {
        tags: ['see also'],
        params: idParams,
        body: seeAlsoMutationBodySchema,
        response: { 200: seeAlsoListSchema },
      },
    },
    async (request) => {
      const u = await authorizeBug(request);
      const { urls } = await removeSeeAlsoUrl(request.params.id, request.body.url, u.email, u.id);
      return { see_also: urls, enabled: await paramFlag('use_see_also') };
    },
  );

  app.get(
    '/rest/bug/:id/cc',
    { schema: { tags: ['cc'], params: idParams, response: { 200: ccList } } },
    async (request) => {
      await authorizeBug(request);
      return { data: await listCc(request.params.id) };
    },
  );

  app.post(
    '/rest/bug/:id/cc',
    {
      schema: {
        tags: ['cc'],
        params: idParams,
        body: z.object({ email: z.email() }),
        response: { 201: ccList },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      await addCc(request.params.id, request.body.email, u.email);
      return reply.code(201).send({ data: await listCc(request.params.id) });
    },
  );

  app.delete(
    '/rest/bug/:id/cc/:email',
    {
      schema: {
        tags: ['cc'],
        params: z.object({ id, email: z.string() }),
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      await removeCc(request.params.id, request.params.email, u.email);
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/rest/bug/:id/vote',
    { schema: { tags: ['votes'], params: idParams, response: { 200: voteState } } },
    async (request) => {
      const u = await authorizeBug(request);
      return { data: await getVoteState(request.params.id, u.email) };
    },
  );

  app.post(
    '/rest/bug/:id/vote',
    {
      schema: {
        tags: ['votes'],
        params: idParams,
        body: castVoteSchema,
        response: { 200: voteState, 201: voteState },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const { created, total, mine } = await castVote(
        request.params.id,
        u.email,
        request.body.count,
      );
      return reply.code(created ? 201 : 200).send({ data: { total, mine } });
    },
  );

  app.delete(
    '/rest/bug/:id/vote',
    { schema: { tags: ['votes'], params: idParams, response: { 204: z.null() } } },
    async (request, reply) => {
      const u = await authorizeBug(request);
      await removeVote(request.params.id, u.email);
      return reply.code(204).send(null);
    },
  );

  const fieldParams = z.object({ field: editableFieldNameSchema });
  const fieldValueParams = fieldParams.extend({ id: z.coerce.number().int().positive() });

  app.get('/rest/field-value/:field', HIDDEN, async (request) => {
    const { field } = fieldParams.parse(request.params);
    const { onlyActive } = request.query as { onlyActive?: string };
    const data = await listFieldValues(field, { onlyActive: onlyActive === 'true' });
    return { data, total: data.length };
  });

  app.post('/rest/field-value/:field', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    const { field } = fieldParams.parse(request.params);
    return reply
      .code(201)
      .send(await createFieldValue(field, fieldValueInputSchema.parse(request.body)));
  });

  app.patch('/rest/field-value/:field/:id', HIDDEN, async (request) => {
    await requireAdmin(user(request).id);
    const { field, id } = fieldValueParams.parse(request.params);
    return updateFieldValue(field, id, fieldValueInputSchema.partial().parse(request.body));
  });

  app.delete('/rest/field-value/:field/:id', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    const { field, id } = fieldValueParams.parse(request.params);
    await deleteFieldValue(field, id);
    return reply.code(204).send();
  });

  app.get('/rest/workflow', HIDDEN, async () => getWorkflowDefinition());

  app.put('/rest/workflow', HIDDEN, async (request) => {
    await requireAdmin(user(request).id);
    return saveWorkflowDefinition(request.body as WorkflowDefinition);
  });

  app.get('/rest/keyword', HIDDEN, async () => {
    const data = await listKeywords();
    return { data, total: data.length };
  });

  app.post('/rest/keyword', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    const { name } = z.object({ name: z.string() }).parse(request.body);
    return reply.code(201).send(await createKeyword(name));
  });

  app.delete('/rest/keyword/:id', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    await removeKeyword(idParams.parse(request.params).id);
    return reply.code(204).send();
  });

  app.get('/rest/field/custom', HIDDEN, async (request) => {
    await requireAdmin(user(request).id);
    const includeInactive = (request.query as { includeInactive?: string }).includeInactive === '1';
    const data = await listCustomFields({ includeInactive });
    return { data, total: data.length };
  });

  app.post('/rest/field/custom', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    return reply.code(201).send(await createCustomField(customFieldBody.parse(request.body)));
  });

  app.get('/rest/field/custom/applicable', HIDDEN, async (request) => {
    const { productId } = z.object({ productId: z.coerce.number().int() }).parse(request.query);
    // Product visibility, as elsewhere: unknown or invisible products look the same (404).
    if (!(await getVisibleProductIds(request.user!.id)).includes(productId))
      throw new NotFoundError('product not found');
    const data = await listApplicableCustomFields(productId);
    return { data, total: data.length };
  });

  app.put('/rest/field/custom/:id', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    return reply.send(
      await updateCustomField(
        idParams.parse(request.params).id,
        request.body as Parameters<typeof updateCustomField>[1],
      ),
    );
  });

  app.delete('/rest/field/custom/:id', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    await removeCustomField(idParams.parse(request.params).id);
    return reply.code(204).send();
  });

  app.post('/rest/field/custom/:id/option', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    return reply
      .code(201)
      .send(
        await addCustomFieldOption(
          idParams.parse(request.params).id,
          request.body as { value: string; sortkey?: number },
        ),
      );
  });

  app.put('/rest/field/custom/:id/option/:optionId', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    const params = optionIdParams.parse(request.params);
    return reply.send(
      await updateCustomFieldOption(
        params.id,
        params.optionId,
        request.body as { value?: string; sortkey?: number; isActive?: boolean },
      ),
    );
  });

  app.delete('/rest/field/custom/:id/option/:optionId', HIDDEN, async (request, reply) => {
    await requireAdmin(user(request).id);
    const params = optionIdParams.parse(request.params);
    await removeCustomFieldOption(params.id, params.optionId);
    return reply.code(204).send();
  });

  app.get(
    '/rest/bug/:id/history',
    {
      schema: {
        tags: ['history'],
        params: idParams,
        querystring: paginationSchema,
        response: { 200: paginatedResponseSchema(activitySchema) },
      },
    },
    async (request) => {
      const u = await authorizeBug(request);
      return page(await listActivity(request.params.id, u.id), request.query);
    },
  );

  app.get(
    '/rest/saved-search',
    {
      schema: {
        tags: ['saved-search'],
        querystring: paginationSchema,
        response: { 200: paginatedResponseSchema(savedSearchSchema) },
      },
    },
    async (request) => page(await listSavedSearches(user(request).id), request.query),
  );

  app.post(
    '/rest/saved-search',
    {
      schema: {
        tags: ['saved-search'],
        body: z.object({
          name: z.string().min(1),
          chart: booleanChartSchema,
          isShared: z.boolean().optional(),
        }),
        response: { 201: savedSearchSchema },
      },
    },
    async (request, reply) => {
      const { name, chart, isShared } = request.body;
      return reply.code(201).send(await createSavedSearch(user(request).id, name, chart, isShared));
    },
  );

  app.get(
    '/rest/saved-search/:id',
    { schema: { tags: ['saved-search'], params: idParams, response: { 200: savedSearchSchema } } },
    async (request) => getSavedSearch(request.params.id, user(request).id),
  );

  app.put(
    '/rest/saved-search/:id/groups/:groupId',
    {
      schema: {
        tags: ['saved-search'],
        params: savedSearchGroupParams,
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      await shareSavedSearchWithGroup(request.params.id, user(request).id, request.params.groupId);
      return reply.code(204).send(null);
    },
  );

  app.delete(
    '/rest/saved-search/:id/groups/:groupId',
    {
      schema: {
        tags: ['saved-search'],
        params: savedSearchGroupParams,
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      await unshareSavedSearchFromGroup(
        request.params.id,
        user(request).id,
        request.params.groupId,
      );
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/rest/saved-search/:id/run',
    {
      schema: {
        tags: ['saved-search'],
        params: idParams,
        querystring: paginationSchema,
        response: { 200: paginatedResponseSchema(bugRowSchema) },
      },
    },
    async (request) => {
      const { bugs, total } = await runSavedSearch(
        request.params.id,
        user(request).id,
        request.query,
      );
      return paginated(bugs, total, request.query);
    },
  );

  app.delete(
    '/rest/saved-search/:id',
    { schema: { tags: ['saved-search'], params: idParams, response: { 204: z.null() } } },
    async (request, reply) => {
      await deleteSavedSearch(request.params.id, user(request).id);
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/rest/whine',
    { schema: { tags: ['whine'], response: { 200: z.object({ data: z.array(whineSchema) }) } } },
    async (request) => ({ data: await listWhines(user(request).id) }),
  );

  app.post(
    '/rest/whine',
    { schema: { tags: ['whine'], body: createWhineBody, response: { 201: whineSchema } } },
    async (request, reply) =>
      reply.code(201).send(await createWhine(user(request).id, request.body)),
  );

  app.delete(
    '/rest/whine/:id',
    { schema: { tags: ['whine'], params: idParams, response: { 204: z.null() } } },
    async (request, reply) => {
      await deleteWhine(request.params.id, user(request).id);
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/rest/user/watch',
    { schema: { tags: ['watch'], response: { 200: idList } } },
    async (request) => ({
      data: await getWatching(user(request).id),
    }),
  );

  app.post(
    '/rest/user/watch',
    {
      schema: {
        tags: ['watch'],
        body: z.object({ userId: z.number().int().positive() }),
        response: { 201: idList },
      },
    },
    async (request, reply) => {
      const u = user(request);
      const { userId } = request.body;
      if (!(await prisma.user.findUnique({ where: { id: userId } })))
        throw new NotFoundError('user not found');
      await addWatch(u.id, userId);
      return reply.code(201).send({ data: await getWatching(u.id) });
    },
  );

  app.delete(
    '/rest/user/watch/:userId',
    { schema: { tags: ['watch'], params: z.object({ userId: id }), response: { 204: z.null() } } },
    async (request, reply) => {
      await removeWatch(user(request).id, request.params.userId);
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/rest/user/component-watch',
    { schema: { tags: ['watch'], response: { 200: componentWatchList } } },
    async (request) => ({ data: await listComponentWatches(user(request).id) }),
  );

  app.post(
    '/rest/user/component-watch',
    {
      schema: {
        tags: ['watch'],
        body: z.object({
          componentId: z.number().int().positive(),
          flagRequestsOnly: z.boolean().optional(),
        }),
        response: { 201: componentWatchList },
      },
    },
    async (request, reply) => {
      const u = user(request);
      const { componentId, flagRequestsOnly = false } = request.body;
      if (!(await prisma.component.findUnique({ where: { id: componentId } })))
        throw new NotFoundError('component not found');
      await addComponentWatch(u.id, componentId, flagRequestsOnly);
      return reply.code(201).send({ data: await listComponentWatches(u.id) });
    },
  );

  app.delete(
    '/rest/user/component-watch/:componentId',
    {
      schema: {
        tags: ['watch'],
        params: z.object({ componentId: id }),
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      await removeComponentWatch(user(request).id, request.params.componentId);
      return reply.code(204).send(null);
    },
  );

  app.get(
    '/rest/user/preferences',
    { schema: { tags: ['preferences'], response: { 200: preferencesSchema } } },
    async (request) => getPreferences(user(request).id),
  );

  app.put(
    '/rest/user/preferences',
    {
      schema: {
        tags: ['preferences'],
        body: z.object({
          event: z.enum(
            NOTIFICATION_EVENTS as unknown as [NotificationEvent, ...NotificationEvent[]],
          ),
          enabled: z.boolean(),
        }),
        response: { 200: preferencesSchema },
      },
    },
    async (request) => {
      const u = user(request);
      await setPreference(u.id, request.body.event, request.body.enabled);
      return getPreferences(u.id);
    },
  );
}
