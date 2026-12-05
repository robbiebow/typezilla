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
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { MfaRequiredError } from '../errors';
import { requireAuth } from '../middleware/auth';
import { authenticateCompat, createLoginToken, logoutCompat } from '../services/authService';
import * as bugs from '../services/bugService';
import { InvalidBugAliasError } from '../services/bugService';
import * as resources from '../services/resourceService';
import { readAttachmentUpload } from './attachmentUpload';
import { setSidCookie } from './auth';
import { HIDDEN } from './adminGuard';

const body = (request: FastifyRequest): Record<string, unknown> =>
  (request.body && typeof request.body === 'object' ? request.body : {}) as Record<string, unknown>;

export async function compatRoutes(app: FastifyInstance) {
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });

  const user = (request: FastifyRequest) => request.user!;

  // ── login / logout / valid_login ──────────────────────────────────────────

  const doLogin = async (request: FastifyRequest, reply: Parameters<typeof setSidCookie>[0]) => {
    // Bugzilla sends `login`/`password` as query params (GET) or form/JSON body (POST).
    const source = request.method === 'GET' ? request.query : body(request);
    const { user: loggedIn, session } = await authenticateCompat(
      source as Record<string, string | undefined>,
      request.server.authProvider,
    );
    await setSidCookie(reply, session);
    return reply.send(await createLoginToken(loggedIn.id));
  };

  app.get('/rest/v1/login', HIDDEN, doLogin);
  app.post('/rest/v1/login', HIDDEN, doLogin);

  app.get('/rest/v1/logout', HIDDEN, async (request, reply) => {
    const result = await logoutCompat(request.cookies.sid);
    reply.clearCookie('sid', { path: '/' });
    return reply.send(result);
  });

  // Bugzilla 5.2: login-exempt `GET /valid_login` validates a `login`/`password`
  // pair. Without a password the check cannot be performed, so it reports false
  // (the recorded reference answers false for a login-only query).
  app.get('/rest/v1/valid_login', HIDDEN, async (request) => {
    const query = request.query as Record<string, unknown>;
    const login = query.login;
    const password = typeof query.password === 'string' ? query.password : undefined;
    if (typeof login !== 'string' || login === '' || password === undefined)
      return { result: false };
    try {
      // Use the same verifier chain as a real login (lockout, providers, password
      // policy), then discard the session: valid_login only checks credentials.
      const { session } = await authenticateCompat(
        { login, password },
        request.server.authProvider,
      );
      await logoutCompat(session.id);
      return { result: true };
    } catch (err) {
      if (err instanceof MfaRequiredError) return { result: true };
      return { result: false };
    }
  });

  // Client version negotiation (python-bugzilla/bugzilla-cli probe this on connect);
  // login-exempt, like Bugzilla's `GET /version`.
  app.get('/rest/v1/version', HIDDEN, async () => resources.getVersionInfo());

  // ── bugs ─────────────────────────────────────────────────────────────────

  app.get('/rest/v1/bug', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    bugs.searchBugs(user(request).id, request.query as bugs.CompatQuery),
  );

  app.get('/rest/v1/bug/:id', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) => {
    try {
      return await bugs.getBug(
        user(request),
        (request.params as { id: string }).id,
        request.query as bugs.CompatQuery,
      );
    } catch (err) {
      if (err instanceof InvalidBugAliasError) {
        return reply.code(400).send({
          error: true,
          code: 100,
          message: err.message,
          documentation: 'https://bugzilla.readthedocs.org/en/5.0/api/',
        });
      }
      throw err;
    }
  });

  app.post('/rest/v1/bug', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) =>
    reply.code(201).send(await bugs.createBug(user(request), body(request))),
  );

  app.put('/rest/v1/bug/:id', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    bugs.updateBug(user(request), (request.params as { id: string }).id, body(request)),
  );

  // ── comments ─────────────────────────────────────────────────────────────

  app.get('/rest/v1/bug/:id/comment', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    bugs.listComments(user(request), (request.params as { id: string }).id),
  );

  app.post(
    '/rest/v1/bug/:id/comment',
    { preHandler: requireAuth, ...HIDDEN },
    async (request, reply) =>
      reply
        .code(201)
        .send(
          await bugs.addComment(
            user(request),
            (request.params as { id: string }).id,
            body(request),
          ),
        ),
  );

  app.put(
    '/rest/v1/bug/comment/:commentId/tags',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) =>
      bugs.updateCommentTags(
        user(request),
        (request.params as { commentId: string }).commentId,
        body(request),
      ),
  );

  app.get(
    '/rest/v1/bug/comment/tags/:query',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) =>
      bugs.searchCommentTags(
        user(request),
        (request.params as { query: string }).query,
        (request.query as bugs.CompatQuery).limit,
      ),
  );

  // ── attachments ──────────────────────────────────────────────────────────

  app.get('/rest/v1/bug/:id/attachment', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    bugs.listAttachments(
      user(request),
      (request.params as { id: string }).id,
      request.query as bugs.CompatQuery,
    ),
  );

  app.post(
    '/rest/v1/bug/:id/attachment',
    { preHandler: requireAuth, ...HIDDEN },
    async (request, reply) => {
      const id = (request.params as { id: string }).id;
      // Bugzilla 5.2 also accepts base64 JSON in addition to multipart upload.
      const result = String(request.headers['content-type'] ?? '').includes('application/json')
        ? await bugs.createJsonAttachment(user(request), id, body(request))
        : await bugs.createUploadedAttachment(user(request), id, () =>
            readAttachmentUpload(request, user(request).id),
          );
      return reply.code(201).send(result);
    },
  );

  app.put(
    '/rest/v1/bug/:id/attachment/:aid',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      const params = request.params as { id: string; aid: string };
      return bugs.updateAttachment(user(request), params.id, params.aid, body(request));
    },
  );

  app.get('/rest/v1/bug/attachment/:aid', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    bugs.getAttachment(
      user(request),
      (request.params as { aid: string }).aid,
      request.query as bugs.CompatQuery,
    ),
  );

  // ── history ──────────────────────────────────────────────────────────────

  app.get('/rest/v1/bug/:id/history', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    bugs.getBugHistory(
      user(request),
      (request.params as { id: string }).id,
      request.query as bugs.CompatQuery,
    ),
  );

  // ── cc / votes verb adapters ─────────────────────────────────────────────

  app.put('/rest/v1/bug/:id/cc', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    bugs.replaceCc(user(request), (request.params as { id: string }).id, body(request)),
  );

  app.put('/rest/v1/bug/:id/votes', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    bugs.setVotes(user(request), (request.params as { id: string }).id, body(request)),
  );

  // ── product / user / field ───────────────────────────────────────────────

  app.get('/rest/v1/product', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    resources.listProducts(user(request).id, request.query as Record<string, unknown>),
  );

  app.get('/rest/v1/product/:id', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    resources.getProduct(
      user(request).id,
      (request.params as { id: string }).id,
      request.query as Record<string, unknown>,
    ),
  );

  app.get('/rest/v1/user', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    resources.getUsers(request.query as Record<string, unknown>),
  );

  app.get('/rest/v1/user/:idOrEmail', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    resources.getUser(
      (request.params as { idOrEmail: string }).idOrEmail,
      request.query as Record<string, unknown>,
    ),
  );

  app.get('/rest/v1/field/bug', { preHandler: requireAuth, ...HIDDEN }, async () =>
    resources.listBugFields(),
  );
}
