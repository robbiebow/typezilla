import type { BooleanChart, BugStatus } from '@typezilla/shared';
import { RESOLVED_STATUSES } from '@typezilla/shared';
import { prisma } from '../db';
import { NotFoundError, ValidationError } from '../errors';
import { currentRequestId } from '../middleware/actorContext';
import {
  createAttachment as createAttachmentRecord,
  getAttachment as getAttachmentRecord,
  listAttachments as listAttachmentRecords,
  markObsolete,
  unmarkObsolete,
} from '../repositories/attachmentRepository';
import type { AuthUser } from '../repositories/authRepository';
import { addCc, listCc, removeCc } from '../repositories/bugCcRepository';
import {
  createBug as createBugRecord,
  getBug as getBugRecord,
  listActivity,
  listBugs as listBugRecords,
  updateBug as updateBugRecord,
  withCustomFields,
  withKeywords,
  withMyVote,
} from '../repositories/bugRepository';
import {
  addComment as addCommentRecord,
  listComments as listCommentRecords,
  searchCommentTags as searchCommentTagRecords,
  updateCommentTags as updateCommentTagRecords,
} from '../repositories/commentRepository';
import { getDependencies } from '../repositories/dependencyRepository';
import { canViewBug, isInsider } from '../repositories/permissionRepository';
import { issueUpdateToken } from '../bugTokens';
import { getBugVersion } from '../repositories/bugRepository';
import {
  isTimeTrackingMember,
  sumBugCommentWorkTimes,
  withTimeTracking,
} from '../repositories/timeTrackingRepository';
import { listSeeAlso } from '../repositories/seeAlsoRepository';
import { castVote, getVoteState, removeVote } from '../repositories/voteRepository';
import { assertPrivateAttachmentAllowed, type AttachmentUpload } from '../routes/attachmentUpload';
import { updateBugBody } from '../routes/rest';
import {
  applyFieldFilters,
  formatLastChangeTime,
  fromBugzillaBugInput,
  isFullSelection,
  toBugzillaAttachment,
  toBugzillaBug,
  toBugzillaComment,
  toBugzillaHistory,
  toChanges,
  wrapBugList,
  wrapBugListProjected,
  wrapBugs,
  wrapChanges,
  wrapComments,
  wrapCreate,
  wrapUpdate,
  type BugNames,
} from '../routes/compatAdapters';

/** Fixed column vocabulary for the compat bug list (mapped to Bugzilla names). */
const COMPAT_COLUMNS = [
  'id',
  'summary',
  'status',
  'priority',
  'severity',
  'resolution',
  'alias',
  'whiteboard',
  'assignee',
  'qaContactEmail',
  'product',
  'component',
  'keywords',
  'votes',
  'createdAt',
  'updatedAt',
  'targetMilestoneId',
  'deadline',
  'everconfirmed',
  'estimatedTime',
  'remainingTime',
];

export type CompatQuery = Record<string, string | undefined>;

const parseId = (raw: string): number => {
  if (!/^\d+$/.test(raw)) throw new ValidationError('id must be a positive integer');
  return Number(raw);
};

const queryInt = (raw: string | undefined, label: string): number | undefined => {
  if (raw === undefined) return undefined;
  if (!/^\d+$/.test(raw)) throw new ValidationError(`${label} must be a non-negative integer`);
  return Number(raw);
};

/**
 * Parses a Bugzilla `include_fields`/`exclude_fields` list. REST clients send it
 * either as a comma string (`id,summary`) or repeated params (`id&include=…`,
 * an array) — python-bugzilla uses the repeated form — so both are accepted.
 */
const parseIncludeFields = (raw: string | string[] | undefined): string[] | undefined => {
  if (raw === undefined) return undefined;
  const list = Array.isArray(raw) ? raw : raw.split(',');
  const fields = list.map((field) => field.trim()).filter(Boolean);
  return fields.length > 0 ? fields : undefined;
};

/**
 * Parses Bugzilla `include_fields`/`exclude_fields`. `_all` or `*` selects
 * everything; combining the two parameters is a 400 (Bugzilla rejects it too).
 */
const parseFieldFilters = (query: CompatQuery) => {
  const include = parseIncludeFields(query.include_fields);
  const exclude = parseIncludeFields(query.exclude_fields);
  if (include && exclude) {
    throw new ValidationError('include_fields and exclude_fields may not be combined');
  }
  return { include, exclude };
};

/** Numeric strings are bug ids; anything else is an alias (same rule as /rest/bug/:id). */
const parseIdOrAlias = (raw: string): number | string => (/^\d+$/.test(raw) ? Number(raw) : raw);

/** Resolves Bugzilla product/component/version names to the ids the repositories take. */
async function resolveRefs(names: BugNames): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  let productId: number | undefined;
  if (names.product !== undefined) {
    const product = await prisma.product.findUnique({ where: { name: names.product } });
    if (!product) throw new ValidationError('product not found');
    productId = product.id;
    out.productId = product.id;
  }
  const byName = async (model: 'component' | 'version', name: string): Promise<number> => {
    const where = productId === undefined ? { name } : { name, productId };
    const found =
      model === 'component'
        ? await prisma.component.findFirst({ where, select: { id: true } })
        : await prisma.version.findFirst({ where, select: { id: true } });
    if (!found) throw new ValidationError(`${model} not found`);
    return found.id;
  };
  if (names.component !== undefined) out.componentId = await byName('component', names.component);
  if (names.version !== undefined) out.versionId = await byName('version', names.version);
  return out;
}

/** Fetches the relations a bug response needs beyond the plain row. */
async function bugExtras(bugId: number, viewerId?: number) {
  const row = await prisma.bug.findUniqueOrThrow({
    where: { id: bugId },
    include: {
      product: { include: { classification: { select: { name: true } } } },
      component: { select: { name: true } },
      version: { select: { name: true } },
      targetMilestone: { select: { name: true } },
      seeAlso: { select: { url: true }, orderBy: { id: 'asc' } },
      ccs: { select: { email: true }, orderBy: { email: 'asc' } },
    },
  });
  const emails = [row.reporterEmail, row.assigneeEmail, ...row.ccs.map((c) => c.email)].filter(
    (email): email is string => Boolean(email),
  );
  const users = await prisma.user.findMany({
    where: { email: { in: [...new Set(emails)] } },
    select: { id: true, email: true, realName: true },
  });
  const userByEmail = new Map(users.map((u) => [u.email, u]));
  const toDetail = (email: string | null | undefined) => {
    if (!email) return undefined;
    const u = userByEmail.get(email);
    return { id: u?.id ?? null, name: email, email, real_name: u?.realName ?? '' };
  };
  const [actualTimes, deps, canSeeTime, duplicateVisible] = await Promise.all([
    sumBugCommentWorkTimes([bugId]),
    getDependencies(bugId, viewerId),
    viewerId === undefined ? Promise.resolve(false) : isTimeTrackingMember(viewerId),
    row.duplicateOfId == null ? Promise.resolve(false) : canViewBug(row.duplicateOfId, viewerId),
  ]);
  return {
    product: row.product.name,
    component: row.component.name,
    version: row.version?.name ?? '',
    classification: row.product.classification?.name ?? '',
    creator: row.reporterEmail,
    // A restricted duplicate target must not leak through a visible bug.
    dupe_of: duplicateVisible ? row.duplicateOfId : null,
    platform: row.hardware ?? '',
    op_sys: row.os ?? '',
    target_milestone: row.targetMilestone?.name ?? '---',
    see_also: row.seeAlso.map((r) => r.url),
    flags: [] as string[],
    depends_on: deps.dependsOn,
    blocks: deps.blocks,
    cc: row.ccs.map((c) => c.email),
    cc_detail: row.ccs
      .map((c) => toDetail(c.email))
      .filter((d): d is NonNullable<typeof d> => d !== undefined),
    creator_detail: toDetail(row.reporterEmail),
    assigned_to_detail: toDetail(row.assigneeEmail),
    groups: [] as string[],
    url: '',
    is_open: !RESOLVED_STATUSES.includes(row.status as BugStatus),
    is_confirmed: row.everconfirmed,
    is_creator_accessible: row.reporterAccessible,
    is_cc_accessible: row.cclistAccessible,
    // Time data (including the derived actual time) is timetracking-group only.
    actual_time: canSeeTime ? (actualTimes.get(bugId) ?? 0) : 0,
  };
}

/** Normalizes the mapped bug: 5.2-shaped empties and alias list. */
function normalizeBugShape(bug: Record<string, unknown>) {
  const out = bug;
  if (!Array.isArray(out.alias)) out.alias = out.alias ? [out.alias] : [];
  if (out.whiteboard === null || out.whiteboard === undefined) out.whiteboard = '';
  if (out.resolution === null || out.resolution === undefined) out.resolution = '';
  if (out.qa_contact === null || out.qa_contact === undefined) out.qa_contact = '';
  if (!Array.isArray(out.see_also)) out.see_also = [];
  return out;
}

/** Returns the caller after checking they can see the bug (404 otherwise). */
async function authorizeBug(user: AuthUser, id: number): Promise<AuthUser> {
  await getBugRecord(id, user.id, user.email);
  return user;
}

/** A non-numeric id that names no existing alias is Bugzilla's dispatch error. */
export class InvalidBugAliasError extends ValidationError {
  readonly alias: string;
  constructor(alias: string) {
    super(`'${alias}' is not a valid bug number nor an alias to a bug.`);
    this.name = 'InvalidBugAliasError';
    this.alias = alias;
  }
}

export async function searchBugs(userId: number, query: CompatQuery) {
  const { include, exclude } = parseFieldFilters(query);
  const chart: BooleanChart = [];
  // Bugzilla's historical `short_desc` is an alias for `summary`; REST clients
  // such as python-bugzilla send either, so both drive the same summary filter.
  const summary = query.summary ?? query.short_desc;
  if (summary) chart.push([{ field: 'summary', operator: 'equals', value: summary }]);
  const { bugs, total } = await listBugRecords(userId, {
    quickSearch: query.quicksearch,
    ...(chart.length > 0 ? { chart } : {}),
    columns: COMPAT_COLUMNS,
    limit: queryInt(query.limit, 'limit'),
    offset: queryInt(query.offset, 'offset'),
  });
  const extras = await Promise.all(bugs.map((row) => bugExtras(row.id, userId)));
  let mapped = bugs.map((row, i) =>
    normalizeBugShape(toBugzillaBug({ ...row, ...extras[i] }) as Record<string, unknown>),
  );
  if (include || exclude) mapped = mapped.map((bug) => applyFieldFilters(bug, include, exclude));
  // A full selection (`_all`/`*`) is not a projection: keep total_matches.
  const projected = include !== undefined && !isFullSelection(include);
  return projected ? wrapBugListProjected(mapped) : wrapBugList(mapped, total);
}

export async function getBug(user: AuthUser, rawId: string, query: CompatQuery) {
  const id = parseIdOrAlias(rawId);
  let bug: Awaited<ReturnType<typeof getBugRecord>>;
  try {
    bug = await getBugRecord(id, user.id, user.email);
  } catch (err) {
    // An existing-but-invisible alias (or a missing numeric id) stays a 404.
    if (typeof id === 'string' && err instanceof NotFoundError) {
      const exists = await prisma.bug.count({ where: { alias: id } });
      if (exists === 0) throw new InvalidBugAliasError(id);
    }
    throw err;
  }
  const decorated = await withMyVote(await withCustomFields(await withKeywords(bug)), user.email);
  const timed = await withTimeTracking(decorated, user.id);
  const extras = await bugExtras(decorated.id, user.id);
  const base = normalizeBugShape(toBugzillaBug({ ...timed, ...extras }) as Record<string, unknown>);
  // The recorded 5.2 detail response carries an optimistic-concurrency update
  // token bound to the caller.
  try {
    const version = await getBugVersion(decorated.id);
    base.update_token = issueUpdateToken(
      { credential: user.impersonatedBy ?? user.email, bugId: decorated.id, ...version },
      new Date(),
    );
  } catch (err) {
    // Version stamping is best-effort enrichment; mirror the detail route's
    // log-and-continue behavior rather than failing the read.
    console.error(`failed to stamp update_token on bug ${decorated.id}: ${String(err)}`);
  }
  const { include, exclude } = parseFieldFilters(query);
  // Personal bug tags have no per-user model yet (parity gap): always empty.
  const withTags = include?.includes('tags') ? { ...base, tags: [] as string[] } : base;
  const bugOut = applyFieldFilters(withTags, include, exclude);
  return { bugs: [bugOut], faults: [] };
}

export async function createBug(user: AuthUser, input: Record<string, unknown>) {
  const { patch, names } = fromBugzillaBugInput(input);
  const created = await createBugRecord(
    { ...patch, ...(await resolveRefs(names)), reporterEmail: user.email } as Parameters<
      typeof createBugRecord
    >[0],
    user.id,
  );
  return wrapCreate(created.id);
}

export async function updateBug(user: AuthUser, rawId: string, input: Record<string, unknown>) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  const { patch, names } = fromBugzillaBugInput(input);
  if (names.product !== undefined || names.component !== undefined || names.version !== undefined) {
    throw new ValidationError('changing product/component/version is not supported');
  }
  // Bugzilla sends see_also as `{add, remove}`; convert it to the full
  // replacement list that `updateBug` applies via `replaceSeeAlsoInTx`.
  // Both fields, when present, must be arrays of URL strings (400 otherwise).
  if (input.see_also !== undefined) {
    const sa = input.see_also;
    if (typeof sa !== 'object' || sa === null || Array.isArray(sa)) {
      throw new ValidationError('see_also must be an object with optional add and remove arrays');
    }
    const saObj = sa as { add?: unknown; remove?: unknown };
    for (const key of ['add', 'remove'] as const) {
      const value = saObj[key];
      if (
        value !== undefined &&
        (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string'))
      ) {
        throw new ValidationError(`see_also.${key} must be an array of URL strings`);
      }
    }
    const add = (saObj.add as string[] | undefined) ?? [];
    const remove = new Set((saObj.remove as string[] | undefined) ?? []);
    const current = await listSeeAlso(id);
    patch.see_also = [...new Set([...current, ...add])].filter((url) => !remove.has(url));
  }
  const validated = updateBugBody.parse(patch);
  // `changes` is derived from the activity rows this update writes: diff by id.
  // The diff is scoped to the caller — viewer redaction (private/time) plus a
  // caller-only actor filter — so a concurrent other-actor row committed inside
  // the (outside-transaction) diff window cannot leak into the response.
  const requestId = currentRequestId();
  const before = await listActivity(id, user.id);
  const updated = await updateBugRecord(
    id,
    validated as Parameters<typeof updateBugRecord>[1],
    user.email,
    user.id,
  );
  const maxBefore = before.reduce((max, row) => Math.max(max, row.id), 0);
  // Under impersonation, activityEntry stamps the acting admin's email on the
  // written row, not the impersonated user's; match the caller's stamped email.
  const callerEmail = user.impersonatedBy ?? user.email;
  // Rows are stamped with the request id by activityEntry; a concurrent row
  // sharing the caller's identity but written outside this request's actor
  // scope (different or no request id) cannot be attributed to this update.
  // The `requestId === undefined` branch is defence in depth only: it is
  // unreachable over HTTP because `requireAuth` always enters the actor
  // context and therefore always seeds a request id. Callers that invoke this
  // handler without that context keep the legacy watermark + email filter.
  const changes = toChanges(
    (await listActivity(id, user.id)).filter(
      (row) =>
        row.id > maxBefore &&
        row.actorEmail === callerEmail &&
        (requestId === undefined || row.requestId === requestId),
    ),
  );
  // Bugzilla's update response carries the bug's delta_ts and alias list.
  // `last_change_time` comes from the row this update committed (transaction-
  // ally consistent with `changes`), at Bugzilla's second precision.
  return wrapUpdate(id, changes, {
    last_change_time: formatLastChangeTime(updated.updatedAt),
    alias: updated.alias ? [updated.alias] : [],
  });
}

export async function listComments(user: AuthUser, rawId: string) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  const { comments } = await listCommentRecords(id, {}, user.id);
  return wrapComments(
    id,
    comments.map((comment, index) => toBugzillaComment(comment, index)),
  );
}

export async function addComment(user: AuthUser, rawId: string, input: Record<string, unknown>) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  const text = input.comment ?? input.text;
  if (typeof text !== 'string' || text.length === 0)
    throw new ValidationError('comment is required');
  const isPrivate = input.is_private ?? input.isPrivate ?? false;
  // Bugzilla 5.2 honors is_private only for users who can see private
  // comments; addComment enforces that from the actor id.
  const created = await addCommentRecord(
    id,
    user.email,
    text,
    Boolean(isPrivate),
    undefined,
    user.id,
  );
  return wrapCreate(created.id);
}

/** Bugzilla `Bug.update_comment_tags`: add/remove tags and return the tag list. */
export async function updateCommentTags(
  user: AuthUser,
  rawCommentId: string,
  input: Record<string, unknown>,
) {
  const commentId = parseId(rawCommentId);
  // The caller must be able to see the comment's bug (404, no existence leak
  // for a missing comment — same envelope either way).
  const comment = await prisma.bugComment.findUnique({
    where: { id: commentId },
    select: { bugId: true },
  });
  if (!comment) throw new NotFoundError('comment not found');
  await authorizeBug(user, comment.bugId);
  const add = Array.isArray(input.add)
    ? input.add.filter((v): v is string => typeof v === 'string')
    : [];
  const remove = Array.isArray(input.remove)
    ? input.remove.filter((v): v is string => typeof v === 'string')
    : [];
  return updateCommentTagRecords(commentId, user.id, add, remove, comment.bugId);
}

/** Bugzilla `Bug.search_comment_tags`: substring match over all comment tags. */
export async function searchCommentTags(
  user: AuthUser,
  query: string,
  rawLimit: string | undefined,
) {
  const limit = queryInt(rawLimit, 'limit') ?? 7;
  return searchCommentTagRecords(query, user.id, limit);
}

export async function listAttachments(user: AuthUser, rawId: string, query: CompatQuery) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  const { include, exclude } = parseFieldFilters(query);
  // A full selection (`_all`/`*`) includes the content bytes like `data` does.
  const wantsData = isFullSelection(include) || include?.includes('data') === true;
  let list = (
    await listAttachmentRecords(id, { viewerId: user.id, includeContent: wantsData })
  ).map((meta) => toBugzillaAttachment(meta));
  if (include || exclude)
    list = list.map((attachment) => applyFieldFilters(attachment, include, exclude));
  return { attachments: {}, bugs: { [String(id)]: list } };
}

/** Creates an attachment from Bugzilla's base64 JSON representation. */
export async function createJsonAttachment(
  user: AuthUser,
  rawId: string,
  input: Record<string, unknown>,
) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  if (typeof input.data !== 'string') throw new ValidationError('data is required');
  const isPrivate = Boolean(input.is_private);
  // Same insider gate as the multipart path: non-insiders get 403 and nothing is created.
  await assertPrivateAttachmentAllowed(user.id, isPrivate);
  const attachmentId = await createAttachmentRecord(id, user.email, {
    filename: String(input.file_name ?? ''),
    mimeType: String(input.content_type ?? ''),
    content: Buffer.from(input.data, 'base64'),
    description: input.summary !== undefined ? String(input.summary) : '',
    isPrivate,
    isPatch: Boolean(input.is_patch),
  });
  return { ids: [attachmentId] };
}

/** Authorizes the bug before asking the transport to decode its upload. */
export async function createUploadedAttachment(
  user: AuthUser,
  rawId: string,
  readUpload: () => Promise<AttachmentUpload>,
) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  const upload = await readUpload();
  const attachmentId = await createAttachmentRecord(id, user.email, {
    filename: upload.filename,
    mimeType: upload.mimeType,
    content: upload.content,
    isPrivate: upload.isPrivate,
  });
  return { ids: [attachmentId] };
}

/** Obsolete toggle alias for PUT /rest/attachment/:id (Bugzilla's attachment subresource form). */
export async function updateAttachment(
  user: AuthUser,
  rawBugId: string,
  rawAttachmentId: string,
  input: Record<string, unknown>,
) {
  const id = parseId(rawBugId);
  await authorizeBug(user, id);
  const attachmentId = parseId(rawAttachmentId);
  const attachment = await getAttachmentRecord(attachmentId);
  if (attachment.bugId !== id) throw new NotFoundError('attachment not found');
  const obsolete = input.is_obsolete ?? input.isObsolete;
  if (typeof obsolete !== 'boolean') throw new ValidationError('is_obsolete must be a boolean');
  const meta = obsolete
    ? await markObsolete(attachmentId, user.id)
    : await unmarkObsolete(attachmentId, user.id);
  return toBugzillaAttachment(meta);
}

/** Bugzilla `Bug.get` for one attachment by id: `{bugs:{}, attachments:{<id>:{...}}}`. */
export async function getAttachment(user: AuthUser, rawAttachmentId: string, query: CompatQuery) {
  const aid = parseId(rawAttachmentId);
  const attachment = await getAttachmentRecord(aid);
  // The attachment belongs to a bug the caller must be able to see (404
  // otherwise); a private attachment additionally hides from non-insiders.
  await authorizeBug(user, attachment.bugId);
  if (attachment.isPrivate && !(await isInsider(user.id)))
    throw new NotFoundError('attachment not found');
  const { include, exclude } = parseFieldFilters(query);
  const out = applyFieldFilters(toBugzillaAttachment(attachment), include, exclude);
  return { bugs: {}, attachments: { [String(aid)]: out } };
}

export async function getBugHistory(user: AuthUser, rawId: string, query: CompatQuery) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  let rows = await listActivity(id, user.id);
  // Bugzilla's `new_since` keeps only activity at or after the instant;
  // an unparseable value is a 400, not a silently ignored filter.
  const newSince = query.new_since;
  if (newSince) {
    const since = new Date(newSince).getTime();
    if (Number.isNaN(since)) throw new ValidationError('new_since must be a valid ISO timestamp');
    rows = rows.filter((row) => new Date(row.createdAt).getTime() >= since);
  }
  const row = await prisma.bug.findUnique({ where: { id }, select: { alias: true } });
  return wrapBugs([toBugzillaHistory(id, rows, row?.alias ? [row.alias] : [])]);
}

/** Replaces the bug's CC list; reports the delta as `{changes:{cc:{added,removed}}}`. */
export async function replaceCc(user: AuthUser, rawId: string, input: Record<string, unknown>) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  const cc = input.cc;
  if (!Array.isArray(cc) || cc.some((entry) => typeof entry !== 'string')) {
    throw new ValidationError('cc must be an array of emails');
  }
  const next = [...new Set(cc as string[])];
  const current = await listCc(id);
  const added = next.filter((email) => !current.includes(email));
  const removed = current.filter((email) => !next.includes(email));
  for (const email of added) await addCc(id, email, user.email);
  for (const email of removed) await removeCc(id, email, user.email);
  return wrapChanges({ cc: { added, removed } });
}

/** Sets the caller's vote count (`votes: 0` removes it), reporting the delta. */
export async function setVotes(user: AuthUser, rawId: string, input: Record<string, unknown>) {
  const id = parseId(rawId);
  await authorizeBug(user, id);
  const votes = input.votes;
  if (typeof votes !== 'number' || !Number.isInteger(votes) || votes < 0) {
    throw new ValidationError('votes must be a non-negative integer');
  }
  const before = await getVoteState(id, user.email);
  if (votes === 0) await removeVote(id, user.email);
  else await castVote(id, user.email, votes);
  const after = await getVoteState(id, user.email);
  return wrapChanges({
    votes: {
      added: Math.max(0, after.mine - before.mine),
      removed: Math.max(0, before.mine - after.mine),
    },
  });
}
