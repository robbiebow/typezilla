/**
 * Bugzilla REST v1 compatibility layer (task 23), base path `/rest/v1`.
 *
 * These routes exist so Bugzilla 5.0 REST clients can talk to Typezilla: they map
 * Bugzilla request field names onto the existing repositories and re-wrap the
 * responses as Bugzilla named arrays. They never replace the current `/rest/*`
 * shapes — those contracts (M8) stay untouched in rest.ts.
 *
 * Intentional deviations from Bugzilla REST v1 (see docs/plans/pv2-018-extension-compat-recon.md):
 * - The error envelope stays `{error:true, code:<http status>, message}`.
 * - Create endpoints return 201 (not Bugzilla's 200).
 * - Multipart upload part stays `file` (not `attachment`).
 * All routes are hidden from the OpenAPI document (HIDDEN) so the documented
 * surface remains the current one.
 */
import multipart from '@fastify/multipart';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { NotFoundError, ValidationError } from '../errors';
import { prisma } from '../db';
import { currentRequestId } from '../middleware/actorContext';
import { requireAuth } from '../middleware/auth';
import { createApiKey, login, logout } from '../repositories/authRepository';
import {
  createBug,
  getBug,
  listActivity,
  listBugs,
  updateBug,
  withCustomFields,
  withKeywords,
  withMyVote,
} from '../repositories/bugRepository';
import { addComment, listComments } from '../repositories/commentRepository';
import {
  createAttachment,
  getAttachment,
  listAttachments,
  markObsolete,
  unmarkObsolete,
} from '../repositories/attachmentRepository';
import { addCc, listCc, removeCc } from '../repositories/bugCcRepository';
import { castVote, getVoteState, removeVote } from '../repositories/voteRepository';
import { listCustomFields } from '../repositories/customFieldRepository';
import { getVisibleProductIds } from '../repositories/permissionRepository';
import { HIDDEN } from './adminGuard';
import { readAttachmentUpload } from './attachmentUpload';
import { parseId, setSidCookie } from './auth';
import { updateBugBody } from './rest';
import {
  fromBugzillaBugInput,
  toBugzillaAttachment,
  toBugzillaBug,
  toBugzillaComment,
  toBugzillaField,
  toBugzillaHistory,
  toBugzillaProduct,
  toBugzillaUser,
  toChanges,
  wrapAttachments,
  wrapBugList,
  wrapBugs,
  wrapChanges,
  wrapComments,
  wrapCreate,
  wrapFields,
  wrapProducts,
  wrapUpdate,
  wrapUsers,
  type BugNames,
} from './compatAdapters';

/** Fixed column vocabulary for the compat bug list (mapped to Bugzilla names). */
const COMPAT_COLUMNS = [
  'id', 'summary', 'status', 'priority', 'severity', 'resolution', 'alias', 'whiteboard',
  'assignee', 'qaContactEmail', 'product', 'component', 'keywords', 'votes',
  'createdAt', 'updatedAt', 'targetMilestoneId', 'deadline', 'everconfirmed',
];

type Query = Record<string, string | undefined>;

const queryInt = (raw: string | undefined, label: string): number | undefined => {
  if (raw === undefined) return undefined;
  if (!/^\d+$/.test(raw)) throw new ValidationError(`${label} must be a non-negative integer`);
  return Number(raw);
};

const body = (request: FastifyRequest): Record<string, unknown> =>
  (request.body && typeof request.body === 'object' ? request.body : {}) as Record<string, unknown>;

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

/** Resolved names for one bug: rows carry ids, Bugzilla responses carry names. */
async function bugNames(bugId: number): Promise<BugNames> {
  const row = await prisma.bug.findUnique({
    where: { id: bugId },
    include: { product: true, component: true, version: true, targetMilestone: true },
  });
  return {
    product: row?.product.name,
    component: row?.component.name,
    version: row?.version.name,
    target_milestone: row?.targetMilestone?.name ?? null,
  };
}

export async function compatRoutes(app: FastifyInstance) {
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });

  const user = (request: FastifyRequest) => request.user!;
  /** Returns the caller after checking they can see the bug (404 otherwise). */
  const authorizeBug = async (request: FastifyRequest, id: number) => {
    const u = user(request);
    await getBug(id, u.id, u.email);
    return u;
  };

  // ── login / logout / valid_login ──────────────────────────────────────────

  const doLogin = async (request: FastifyRequest, reply: FastifyReply) => {
    // Bugzilla sends `login`/`password` as query params (GET) or form/JSON body (POST).
    const source = request.method === 'GET' ? (request.query as Query) : (body(request) as Query);
    const email = source.login ?? source.email;
    const password = source.password;
    if (!email || !password) throw new ValidationError('login and password are required');
    const { user: loggedIn, session } = await login({ email, password });
    await setSidCookie(reply, session);
    const { key } = await createApiKey(loggedIn.id, { name: 'bugzilla-rest-v1-login' });
    return reply.send({ id: loggedIn.id, token: key });
  };

  app.get('/rest/v1/login', HIDDEN, doLogin);
  app.post('/rest/v1/login', HIDDEN, doLogin);

  app.get('/rest/v1/logout', HIDDEN, async (request, reply) => {
    const sid = request.cookies.sid;
    if (sid) await logout(sid);
    reply.clearCookie('sid', { path: '/' });
    return reply.send({ ok: true });
  });

  app.get('/rest/v1/valid_login', { preHandler: requireAuth, ...HIDDEN }, async (request) => ({
    id: user(request).id,
  }));

  // ── bugs ─────────────────────────────────────────────────────────────────

  app.get('/rest/v1/bug', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const query = request.query as Query;
    const { bugs, total } = await listBugs(user(request).id, {
      quickSearch: query.quicksearch,
      columns: COMPAT_COLUMNS,
      limit: queryInt(query.limit, 'limit'),
      offset: queryInt(query.offset, 'offset'),
    });
    return wrapBugList(
      bugs.map((row) => toBugzillaBug(row)),
      total,
    );
  });

  app.get('/rest/v1/bug/:id', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const u = user(request);
    const id = parseIdOrAlias((request.params as { id: string }).id);
    const bug = await getBug(id, u.id, u.email);
    const decorated = await withMyVote(await withCustomFields(await withKeywords(bug)), u.email);
    return wrapBugs([toBugzillaBug(decorated, await bugNames(decorated.id))]);
  });

  app.post('/rest/v1/bug', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) => {
    const u = user(request);
    const { patch, names } = fromBugzillaBugInput(body(request));
    const created = await createBug(
      { ...patch, ...(await resolveRefs(names)), reporterEmail: u.email } as Parameters<typeof createBug>[0],
      u.id,
    );
    return reply.code(201).send(wrapCreate(created.id));
  });

  app.put('/rest/v1/bug/:id', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const u = user(request);
    const id = parseId((request.params as { id: string }).id);
    await authorizeBug(request, id);
    const { patch, names } = fromBugzillaBugInput(body(request));
    if (names.product !== undefined || names.component !== undefined || names.version !== undefined) {
      throw new ValidationError('changing product/component/version is not supported');
    }
    const validated = updateBugBody.parse(patch);
    // `changes` is derived from the activity rows this update writes: diff by id.
    // The diff is scoped to the caller — viewer redaction (private/time) plus a
    // caller-only actor filter — so a concurrent other-actor row committed inside
    // the (outside-transaction) diff window cannot leak into the response.
    const requestId = currentRequestId();
    const before = await listActivity(id, u.id);
    await updateBug(id, validated as Parameters<typeof updateBug>[1], u.email, u.id);
    const maxBefore = before.reduce((max, row) => Math.max(max, row.id), 0);
    // Under impersonation, activityEntry stamps the acting admin's email on the
    // written row, not the impersonated user's; match the caller's stamped email.
    const callerEmail = u.impersonatedBy ?? u.email;
    // Rows are stamped with the request id by activityEntry; a concurrent row
    // sharing the caller's identity but written outside this request's actor
    // scope (different or no request id) cannot be attributed to this update.
    // The `requestId === undefined` branch is defence in depth only: it is
    // unreachable over HTTP because `requireAuth` always enters the actor
    // context and therefore always seeds a request id. Callers that invoke this
    // handler without that context keep the legacy watermark + email filter.
    const changes = toChanges(
      (await listActivity(id, u.id)).filter(
        (row) =>
          row.id > maxBefore &&
          row.actorEmail === callerEmail &&
          (requestId === undefined || row.requestId === requestId),
      ),
    );
    return wrapUpdate(id, changes);
  });

  // ── comments ─────────────────────────────────────────────────────────────

  app.get('/rest/v1/bug/:id/comment', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const id = parseId((request.params as { id: string }).id);
    const u = await authorizeBug(request, id);
    const { comments } = await listComments(id, {}, u.id);
    return wrapComments(
      id,
      comments.map((comment, index) => toBugzillaComment(comment, index)),
    );
  });

  app.post('/rest/v1/bug/:id/comment', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) => {
    const id = parseId((request.params as { id: string }).id);
    const u = await authorizeBug(request, id);
    const input = body(request);
    const text = input.comment ?? input.text;
    if (typeof text !== 'string' || text.length === 0) throw new ValidationError('comment is required');
    const isPrivate = input.is_private ?? input.isPrivate ?? false;
    // Bugzilla 5.2 honors is_private only for users who can see private
    // comments; addComment enforces that from the actor id.
    const created = await addComment(id, u.email, text, Boolean(isPrivate), undefined, u.id);
    return reply.code(201).send(wrapCreate(created.id));
  });

  // ── attachments ──────────────────────────────────────────────────────────

  app.get('/rest/v1/bug/:id/attachment', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const id = parseId((request.params as { id: string }).id);
    const u = await authorizeBug(request, id);
    return wrapAttachments(
      id,
      (await listAttachments(id, { viewerId: u.id })).map((meta) => toBugzillaAttachment(meta)),
    );
  });

  app.post('/rest/v1/bug/:id/attachment', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) => {
    const id = parseId((request.params as { id: string }).id);
    const u = await authorizeBug(request, id);
    const { filename, mimeType, content, isPrivate } = await readAttachmentUpload(request, u.id);
    const attachmentId = await createAttachment(id, u.email, {
      filename,
      mimeType,
      content,
      isPrivate,
    });
    return reply.code(201).send({ ids: [attachmentId] });
  });

  /** Obsolete toggle alias for PUT /rest/attachment/:id (Bugzilla's attachment subresource form). */
  app.put('/rest/v1/bug/:id/attachment/:aid', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const params = request.params as { id: string; aid: string };
    const id = parseId(params.id);
    const u = await authorizeBug(request, id);
    const attachmentId = parseId(params.aid);
    const attachment = await getAttachment(attachmentId);
    if (attachment.bugId !== id) throw new NotFoundError('attachment not found');
    const input = body(request);
    const obsolete = input.is_obsolete ?? input.isObsolete;
    if (typeof obsolete !== 'boolean') throw new ValidationError('is_obsolete must be a boolean');
    const meta = obsolete ? await markObsolete(attachmentId, u.id) : await unmarkObsolete(attachmentId, u.id);
    return toBugzillaAttachment(meta);
  });

  // ── history ──────────────────────────────────────────────────────────────

  app.get('/rest/v1/bug/:id/history', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const id = parseId((request.params as { id: string }).id);
    const u = await authorizeBug(request, id);
    return wrapBugs([toBugzillaHistory(id, await listActivity(id, u.id))]);
  });

  // ── cc / votes verb adapters ─────────────────────────────────────────────

  /** Replaces the bug's CC list; reports the delta as `{changes:{cc:{added,removed}}}`. */
  app.put('/rest/v1/bug/:id/cc', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const id = parseId((request.params as { id: string }).id);
    const u = await authorizeBug(request, id);
    const cc = body(request).cc;
    if (!Array.isArray(cc) || cc.some((entry) => typeof entry !== 'string')) {
      throw new ValidationError('cc must be an array of emails');
    }
    const next = [...new Set(cc as string[])];
    const current = await listCc(id);
    const added = next.filter((email) => !current.includes(email));
    const removed = current.filter((email) => !next.includes(email));
    for (const email of added) await addCc(id, email, u.email);
    for (const email of removed) await removeCc(id, email, u.email);
    return wrapChanges({ cc: { added, removed } });
  });

  /** Sets the caller's vote count (`votes: 0` removes it), reporting the delta. */
  app.put('/rest/v1/bug/:id/votes', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const id = parseId((request.params as { id: string }).id);
    const u = await authorizeBug(request, id);
    const votes = body(request).votes;
    if (typeof votes !== 'number' || !Number.isInteger(votes) || votes < 0) {
      throw new ValidationError('votes must be a non-negative integer');
    }
    const before = await getVoteState(id, u.email);
    if (votes === 0) await removeVote(id, u.email);
    else await castVote(id, u.email, votes);
    const after = await getVoteState(id, u.email);
    return wrapChanges({
      votes: {
        added: Math.max(0, after.mine - before.mine),
        removed: Math.max(0, before.mine - after.mine),
      },
    });
  });

  // ── product / user / field ───────────────────────────────────────────────

  const loadProduct = async (request: FastifyRequest, productId: number) => {
    const visible = await getVisibleProductIds(user(request).id);
    if (!visible.includes(productId)) throw new NotFoundError('product not found');
    return prisma.product.findUniqueOrThrow({
      where: { id: productId },
      include: { components: { orderBy: { id: 'asc' } }, versions: { orderBy: { id: 'asc' } }, milestones: { orderBy: { id: 'asc' } } },
    });
  };

  app.get('/rest/v1/product', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const visible = await getVisibleProductIds(user(request).id);
    const products = await prisma.product.findMany({
      where: { id: { in: visible } },
      include: { components: { orderBy: { id: 'asc' } }, versions: { orderBy: { id: 'asc' } }, milestones: { orderBy: { id: 'asc' } } },
      orderBy: { id: 'asc' },
    });
    return wrapProducts(products.map((product) => toBugzillaProduct(product)));
  });

  app.get('/rest/v1/product/:id', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    wrapProducts([toBugzillaProduct(await loadProduct(request, parseId((request.params as { id: string }).id)))]),
  );

  app.get('/rest/v1/user/:idOrEmail', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const raw = decodeURIComponent((request.params as { idOrEmail: string }).idOrEmail);
    const where = /^\d+$/.test(raw) ? { id: Number(raw) } : { email: raw };
    const found = await prisma.user.findUnique({
      where,
      select: { id: true, email: true, isActive: true },
    });
    if (!found) throw new NotFoundError('user not found');
    return wrapUsers(toBugzillaUser(found));
  });

  app.get('/rest/v1/field/bug', { preHandler: requireAuth, ...HIDDEN }, async () =>
    wrapFields((await listCustomFields()).map((field) => toBugzillaField(field))),
  );
}
