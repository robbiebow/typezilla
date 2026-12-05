import type { FastifyPluginAsync } from 'fastify';
import { BugStatus, createBugSchema, Resolution, timeInputSchema } from '@typezilla/shared';
import { z } from 'zod';
import { CodedHttpError } from '../../errors';
import { issueMassToken, verifyMassToken } from '../../bugTokens';
import { requireAuth } from '../../middleware/auth';
import { updateBugsMass } from '../../repositories/massChangeRepository';
import type { BugPatch } from '../../repositories/bugRepository';

/**
 * Permission-checked mass change.
 *
 * `POST /rest/bug/mass-change/token` issues a short-lived token binding the
 * actor credential to the sorted, deduplicated selection. `POST
 * /rest/bug/mass-change` applies one patch to every selected bug only when the
 * token verifies against the caller and the exact same selection; the batch is
 * one transaction, so any failure rolls every bug back.
 *
 * Mass patches never carry alias or duplicateOfId (duplicate safety needs a
 * per-bug target, which a shared patch cannot express): the strict schema
 * rejects them with a 400.
 *
 * A selection is capped at MAX_MASS_CHANGE_IDS bug ids; a larger one is
 * rejected with a 400 at the schema boundary, before any token check, read,
 * or mutation.
 */

/** Upper bound on how many bugs one mass change may target. */
const MAX_MASS_CHANGE_IDS = 100;

/** Shared selection model for both mass routes: positive, unique ids, capped. */
const massIds = z
  .array(z.number().int().positive())
  .max(MAX_MASS_CHANGE_IDS, `a mass change may target at most ${MAX_MASS_CHANGE_IDS} bugs`);

const massPatchSchema = z
  .object({
    summary: z.string().min(1).optional(),
    status: z.enum(Object.values(BugStatus) as [string, ...string[]]).optional(),
    resolution: z
      .enum(Object.values(Resolution) as [string, ...string[]])
      .nullable()
      .optional(),
    /** Taxonomy move: the effective (product, component, version) tuple. */
    productId: z.number().int().optional(),
    componentId: z.number().int().optional(),
    versionId: z.number().int().optional(),
    severity: z.string().optional(),
    priority: z.string().optional(),
    assigneeEmail: z.email().nullable().optional(),
    qaContactEmail: z.email().nullable().optional(),
    whiteboard: z.string().max(255).nullable().optional(),
    targetMilestoneId: z.number().int().nullable().optional(),
    deadline: createBugSchema.shape.deadline,
    estimatedTime: timeInputSchema.nullable().optional(),
    remainingTime: timeInputSchema.nullable().optional(),
    keywords: createBugSchema.shape.keywords,
    /** Comment stored with each update. */
    comment: z.string().optional(),
  })
  .strict();

const invalidToken = () =>
  new CodedHttpError(403, 'invalid_token', 'invalid or expired form token');

const massChangeRoutes: FastifyPluginAsync = async (app) => {
  app.post(
    '/rest/bug/mass-change/token',
    {
      schema: {
        tags: ['bugs'],
        body: z.object({ ids: massIds }),
        response: { 200: z.object({ token: z.string() }) },
      },
      preHandler: requireAuth,
    },
    async (request) => {
      const u = request.user!;
      const { ids } = request.body as { ids: number[] };
      return { token: issueMassToken({ credential: u.email, ids }, new Date()) };
    },
  );

  app.post(
    '/rest/bug/mass-change',
    {
      schema: {
        tags: ['bugs'],
        body: z.object({
          ids: massIds.min(1, 'ids must not be empty'),
          patch: massPatchSchema,
          token: z.string().optional(),
        }),
        response: {
          200: z.object({
            data: z.array(z.object({ id: z.number().int(), delta_ts: z.string() })),
            total: z.number().int(),
          }),
        },
      },
      preHandler: requireAuth,
    },
    async (request) => {
      const u = request.user!;
      const { ids, patch, token } = request.body as {
        ids: number[];
        patch: BugPatch;
        token?: string;
      };
      if (token === undefined) throw invalidToken();
      const verified = verifyMassToken(token, { credential: u.email, ids }, new Date());
      if (verified === null) throw invalidToken();
      const results = await updateBugsMass(verified.ids, patch, u.email, u.id);
      return {
        data: results.map((r) => ({ id: r.id, delta_ts: r.deltaTs })),
        total: results.length,
      };
    },
  );
};

export default massChangeRoutes;
