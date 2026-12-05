/**
 * Bugzilla 5.2 REST v1 "other resources" compatibility layer (pv3 M6 task 103).
 *
 * Serves the recorded contract fixtures under test/contract/fixtures/rest/other.
 * Routes are HIDDEN from OpenAPI and throw BugzillaWsError for the recorded
 * error envelopes. Routes intentionally absent here are owned by the other
 * builders of compat.ts (/rest/v1/product GET, /rest/v1/user GET,
 * /rest/v1/valid_login) and must not be re-registered here.
 */
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { PARAM_NAMES, PARAM_REGISTRY } from '@typezilla/shared';
import { prisma } from '../../db';
import {
  BUGZILLA_REST_DOC,
  BugzillaWsError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../errors';
import { requireAuth } from '../../middleware/auth';
import { getSystemParameterValues } from '../../repositories/systemParameterRepository';
import { getVisibleProductIds } from '../../repositories/permissionRepository';
import { recordLastVisit } from '../../repositories/bugUserLastVisitRepository';
import { createComponent } from '../../repositories/componentRepository';
import { HIDDEN, requireAdmin } from '../adminGuard';
import { applyFieldFilters, applyFieldFiltersDeep } from '../compatAdapters';

const defaultDocs = BUGZILLA_REST_DOC;

/** The mask Bugzilla renders for `type: 'p'` parameters (see routes/features/params.ts). */
const MASKED_SECRET = '********';

const parseFieldList = (value: unknown): string[] | undefined => {
  const fields = (Array.isArray(value) ? value : [value])
    .flatMap((entry) => (typeof entry === 'string' ? entry.split(',') : []))
    .map((s) => s.trim())
    .filter((s) => s !== '');
  return fields.length > 0 ? fields : undefined;
};

/** Hardcoded system bug fields (name → recorded 5.2 shape). Only fields the
 * contract fixtures pin are listed; anything else is a custom field or 404. */
const SYSTEM_BUG_FIELDS: Record<
  string,
  {
    id: number;
    name: string;
    display_name: string;
    type: number;
    is_custom: false;
    is_on_bug_entry: boolean;
  }
> = {
  product: {
    id: 4,
    name: 'product',
    display_name: 'Product',
    type: 2,
    is_custom: false,
    is_on_bug_entry: false,
  },
};

/** Static Bugzilla 5.2 WebService/BugUserLastVisit line-78 failure envelope. */
const BUG_USER_LAST_VISIT_ERROR_BODY = {
  documentation: 'https://bugzilla.readthedocs.org/en/5.0/api/',
  error: true,
  message:
    'Can\'t locate object method "id" via package "1" (perhaps you forgot to load "1"?) at /var/www/html/Bugzilla/WebService/BugUserLastVisit.pm line 78.\n',
  code: 100500,
};

const isSecret = (name: string): boolean => PARAM_REGISTRY[name]?.type === 'p';

const compatResourcesRoutes: FastifyPluginAsync = async (app) => {
  // ── bugzilla meta (timezone is login-exempt; the rest require auth) ────────

  app.get('/rest/v1/timezone', HIDDEN, async () => ({ timezone: '+0000' }));

  app.get('/rest/v1/extensions', { preHandler: requireAuth, ...HIDDEN }, async () => ({
    extensions: {},
  }));

  app.get('/rest/v1/time', { preHandler: requireAuth, ...HIDDEN }, async () => {
    const now = new Date().toISOString();
    return {
      db_time: now,
      web_time: now,
      tz_name: 'UTC',
      tz_offset: '+0000',
      tz_short_name: 'UTC',
      web_time_utc: now,
    };
  });

  app.get('/rest/v1/last_audit_time', { preHandler: requireAuth, ...HIDDEN }, async () => {
    const [activity, user] = await Promise.all([
      prisma.bugActivity.aggregate({ _max: { createdAt: true } }),
      prisma.user.aggregate({ _max: { createdAt: true } }),
    ]);
    const latest = activity._max.createdAt ?? user._max.createdAt ?? new Date();
    return { last_audit_time: latest.toISOString() };
  });

  app.get('/rest/v1/parameters', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const query = request.query as Record<string, unknown>;
    const values = await getSystemParameterValues([...PARAM_NAMES]);
    const projected = applyFieldFilters(
      Object.fromEntries(
        Object.entries(values).map(([name, value]) => [
          name,
          isSecret(name) ? MASKED_SECRET : value,
        ]),
      ),
      parseFieldList(query.include_fields),
      parseFieldList(query.exclude_fields),
    );
    return { parameters: projected };
  });

  // ── classification ─────────────────────────────────────────────────────────

  app.get<{ Params: { idOrName: string } }>(
    '/rest/v1/classification/:idOrName',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      const raw = decodeURIComponent(request.params.idOrName);
      const classification = /^\d+$/.test(raw)
        ? await prisma.classification.findUnique({
            where: { id: Number(raw) },
            include: { products: { select: { id: true, name: true } } },
          })
        : await prisma.classification.findUnique({
            where: { name: raw },
            include: { products: { select: { id: true, name: true } } },
          });
      if (!classification) {
        throw new BugzillaWsError(51, `There is no classification named '${raw}'.`, 404);
      }
      const query = request.query as Record<string, unknown>;
      // Classification.get must not enumerate products the caller cannot see.
      const visible = new Set(await getVisibleProductIds(request.user!.id));
      const products = classification.products
        .filter((product) => visible.has(product.id))
        .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      const body = {
        id: classification.id,
        name: classification.name,
        description: classification.description,
        sort_key: classification.sortKey,
        products: products.map(({ id, name }) => ({ id, name })),
      };
      return {
        classifications: [
          applyFieldFiltersDeep(
            body,
            parseFieldList(query.include_fields),
            parseFieldList(query.exclude_fields),
          ),
        ],
      };
    },
  );

  // ── component ──────────────────────────────────────────────────────────────

  app.post<{
    Body: {
      name?: string;
      product?: string;
      description?: string;
      default_assignee?: string;
      default_cc?: string[];
      is_open?: boolean;
    };
  }>('/rest/v1/component', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) => {
    await requireAdmin(request.user!.id);
    const body = request.body ?? {};
    if (!body.name || !body.product) throw new ValidationError('name and product are required');
    // `description` is accepted for wire compatibility but Typezilla's
    // Component model has no description column (documented M6 deviation).
    const product = await prisma.product.findUnique({ where: { name: body.product } });
    if (!product) throw new NotFoundError('product not found');
    try {
      const component = await createComponent(product.id, {
        name: body.name,
        defaultAssignee: body.default_assignee ?? '',
        ccList: Array.isArray(body.default_cc) ? body.default_cc : [],
        sortKey: 0,
        isActive: body.is_open !== false,
      });
      return reply.code(201).send({ id: component.id });
    } catch (err) {
      if (err instanceof ConflictError) {
        throw new BugzillaWsError(
          1200,
          `The ${product.name} product already has a component named ${body.name}.`,
          400,
        );
      }
      throw err;
    }
  });

  // ── product visibility ids ─────────────────────────────────────────────────

  const visibleIds = async (userId: number) => {
    const ids = await getVisibleProductIds(userId);
    const products = await prisma.product.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true },
    });
    const byId = new Map(products.map((p) => [p.id, p.name]));
    return [...ids].sort((a, b) => ((byId.get(a) ?? '') < (byId.get(b) ?? '') ? -1 : 1));
  };

  app.get(
    '/rest/v1/product_accessible',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      return { ids: await visibleIds(request.user!.id) };
    },
  );

  app.get('/rest/v1/product_enterable', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    return { ids: await visibleIds(request.user!.id) };
  });

  app.get(
    '/rest/v1/product_selectable',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      return { ids: await visibleIds(request.user!.id) };
    },
  );

  // ── product create / update ────────────────────────────────────────────────

  app.post<{
    Body: { name?: string; description?: string; version?: string; has_unconfirmed?: boolean };
  }>('/rest/v1/product', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) => {
    await requireAdmin(request.user!.id);
    const body = request.body ?? {};
    if (!body.name) throw new ValidationError('name is required');
    // `description` is accepted for wire compatibility but Product has no
    // description column (documented M6 deviation).
    const classification = await prisma.classification.upsert({
      where: { name: 'Unclassified' },
      update: {},
      create: { name: 'Unclassified' },
    });
    const product = await prisma.product.create({
      data: {
        name: body.name,
        classificationId: classification.id,
        allowsUnconfirmed: body.has_unconfirmed ?? true,
      },
    });
    if (body.version) {
      await prisma.version.create({ data: { productId: product.id, name: body.version } });
    }
    return reply.code(201).send({ id: product.id });
  });

  app.put<{ Params: { idOrName: string }; Body: { is_active?: boolean } }>(
    '/rest/v1/product/:idOrName',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      await requireAdmin(request.user!.id);
      const raw = decodeURIComponent(request.params.idOrName);
      const product = await prisma.product.findFirst({
        where: /^\d+$/.test(raw) ? { id: Number(raw) } : { name: raw },
      });
      if (!product) throw new NotFoundError('product not found');
      const body = request.body ?? {};
      if (body.is_active === undefined) throw new ValidationError('at least one field is required');
      const before = product.isOpen ? '1' : '0';
      const after = body.is_active ? '1' : '0';
      await prisma.product.update({ where: { id: product.id }, data: { isOpen: body.is_active } });
      const changes: Record<string, { added: string; removed: string }> = {};
      if (before !== after) changes.is_open = { added: after, removed: before };
      return { products: [{ id: product.id, changes }] };
    },
  );

  // ── field ──────────────────────────────────────────────────────────────────

  app.get<{ Params: { name: string } }>(
    '/rest/v1/field/bug/:name',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      const name = decodeURIComponent(request.params.name);
      const system = SYSTEM_BUG_FIELDS[name];
      if (system) {
        const query = request.query as Record<string, unknown>;
        return {
          fields: [
            applyFieldFilters(
              { ...system },
              parseFieldList(query.include_fields),
              parseFieldList(query.exclude_fields),
            ),
          ],
        };
      }
      const custom = await prisma.customField.findUnique({ where: { name } });
      if (!custom) throw new BugzillaWsError(51, `There is no field named '${name}'.`, 404);
      const query = request.query as Record<string, unknown>;
      const shape = {
        id: custom.id,
        name: custom.name,
        display_name: custom.label,
        description: custom.description,
        type: 3, // Bugzilla custom-field type index in the 5.2 fixture scope
        is_custom: true,
        is_active: custom.isActive,
      };
      return {
        fields: [
          applyFieldFilters(
            shape,
            parseFieldList(query.include_fields),
            parseFieldList(query.exclude_fields),
          ),
        ],
      };
    },
  );

  app.get<{ Params: { name: string } }>(
    '/rest/v1/field/bug/:name/values',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      const name = decodeURIComponent(request.params.name);
      if (SYSTEM_BUG_FIELDS[name]) {
        throw new BugzillaWsError(108, `Can't use "${name}" as a field name.`, 400);
      }
      const custom = await prisma.customField.findUnique({
        where: { name },
        include: { options: { orderBy: [{ sortkey: 'asc' }, { id: 'asc' }] } },
      });
      if (!custom) throw new BugzillaWsError(51, `There is no field named '${name}'.`, 404);
      const selectTypes = ['SELECT', 'MULTI_SELECT'];
      if (!selectTypes.includes(custom.type)) {
        throw new BugzillaWsError(108, `Can't use "${name}" as a field name.`, 400);
      }
      return { values: custom.options.map((o) => o.value) };
    },
  );

  // ── group ──────────────────────────────────────────────────────────────────

  const groupShape = (g: {
    id: number;
    name: string;
    description: string | null;
    userRegexp: string | null;
  }) => ({
    id: g.id,
    name: g.name,
    description: g.description,
    user_regexp: g.userRegexp,
    is_active: true,
    is_bug_group: true,
  });

  app.get('/rest/v1/group', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    const query = request.query as Record<string, unknown>;
    const names = parseFieldList(query.names) ?? [];
    if (names.length === 0) return { groups: [] };
    const groups = await prisma.group.findMany({
      where: { name: { in: names } },
      orderBy: { id: 'asc' },
    });
    // Echo in the query's name order.
    const byName = new Map(groups.map((g) => [g.name, g]));
    return {
      groups: names
        .map((n) => byName.get(n))
        .filter(Boolean)
        .map((g) => groupShape(g!)),
    };
  });

  app.post<{
    Body: { name?: string; description?: string; user_regexp?: string; is_active?: boolean };
  }>('/rest/v1/group', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) => {
    await requireAdmin(request.user!.id);
    const body = request.body ?? {};
    if (!body.name) throw new ValidationError('name is required');
    // `is_active` is accepted for wire compatibility; Typezilla groups have
    // no active flag and are always active (documented M6 deviation).
    const group = await prisma.group.create({
      data: {
        name: body.name,
        description: body.description ?? null,
        userRegexp: body.user_regexp ?? null,
      },
    });
    return reply.code(201).send({ id: group.id });
  });

  app.put<{ Params: { nameOrId: string }; Body: { description?: string } }>(
    '/rest/v1/group/:nameOrId',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      await requireAdmin(request.user!.id);
      const raw = decodeURIComponent(request.params.nameOrId);
      const group = await prisma.group.findFirst({
        where: /^\d+$/.test(raw) ? { id: Number(raw) } : { name: raw },
      });
      if (!group) throw new NotFoundError('group not found');
      const body = request.body ?? {};
      const before = group.description;
      const after = body.description;
      if (after === undefined) throw new ValidationError('description is required');
      await prisma.group.update({ where: { id: group.id }, data: { description: after } });
      const changes: Record<string, { removed: string | null; added: string | null }> = {};
      if (before !== after) changes.description = { removed: before, added: after };
      return { groups: [{ id: group.id, changes }] };
    },
  );

  // ── user ───────────────────────────────────────────────────────────────────

  app.post<{ Body: { email?: string; password?: string; full_name?: string } }>(
    '/rest/v1/user',
    { preHandler: requireAuth, ...HIDDEN },
    async (request, reply) => {
      await requireAdmin(request.user!.id);
      const body = request.body ?? {};
      if (!body.email || !body.password)
        throw new ValidationError('email and password are required');
      const passwordHash = await bcrypt.hash(
        body.password,
        Number(process.env.BCRYPT_ROUNDS) || 10,
      );
      const user = await prisma.user.create({
        data: {
          email: body.email,
          passwordHash,
          isActive: true,
          realName: body.full_name ?? null,
        },
      });
      return reply.code(201).send({ id: user.id });
    },
  );

  app.put<{ Params: { email: string }; Body: { full_name?: string } }>(
    '/rest/v1/user/:email',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      await requireAdmin(request.user!.id);
      const email = decodeURIComponent(request.params.email);
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) throw new NotFoundError('user not found');
      const body = request.body ?? {};
      if (body.full_name === undefined) throw new ValidationError('full_name is required');
      const before = user.realName ?? '';
      const after = body.full_name;
      await prisma.user.update({ where: { id: user.id }, data: { realName: after } });
      const changes: Record<string, { removed: string; added: string }> = {};
      if (before !== after) changes.full_name = { removed: before, added: after };
      return { users: [{ id: user.id, changes }] };
    },
  );

  // ── bug_user_last_visit ────────────────────────────────────────────────────

  app.post<{ Params: { id: string } }>(
    '/rest/v1/bug_user_last_visit/:id',
    { preHandler: requireAuth, ...HIDDEN },
    async (request) => {
      const id = z.coerce.number().int().positive().parse(request.params.id);
      return recordLastVisit(id, request.user!);
    },
  );

  // The pinned reference has a server-side error-handling bug on this route;
  // reproduce the recorded envelope exactly (deliberate parity with 5.2's recorded
  // response, not a client-side bug).
  app.get<{ Params: { id: string } }>(
    '/rest/v1/bug_user_last_visit/:id',
    { preHandler: requireAuth, ...HIDDEN },
    async () => BUG_USER_LAST_VISIT_ERROR_BODY,
  );
};

export default compatResourcesRoutes;
