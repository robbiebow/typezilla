import { createProductSchema, productGroupControlSchema } from '@typezilla/shared';
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import { prisma } from '../db';
import { ConflictError, NotFoundError, ValidationError } from '../errors';
import { serializeComponent } from '../repositories/componentRepository';
import { requireAuth } from '../middleware/auth';
import { productSchema } from './schemas';
import { getVisibleProductIds } from '../repositories/permissionRepository';
import { prismaCode } from '../repositories/prismaErrors';
import { HIDDEN, requireAdmin } from './adminGuard';
import { paramFlag } from '../repositories/paramEffects';
import { parseId } from './auth';

const votes = z.number().int().min(0).max(2147483647).optional();
const productSettingsSchema = z
  .object({
    votesPerUser: votes,
    votesToConfirm: votes,
    allowsUnconfirmed: z.boolean().optional(),
    defaultMilestone: z.string().nullable().optional(),
    classificationId: z.number().int().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, 'at least one setting is required');

export async function productRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/rest/product', HIDDEN, async (request) => {
    const ids = await getVisibleProductIds(request.user!.id);
    const data = await prisma.product.findMany({
      where: { id: { in: ids } },
      include: {
        components: { orderBy: { id: 'asc' }, include: { ccs: { orderBy: { email: 'asc' } } } },
        versions: { orderBy: { id: 'asc' } },
        milestones: { orderBy: { id: 'asc' } },
      },
      orderBy: { id: 'asc' },
    });
    const withClassification = await paramFlag('useclassification');
    return {
      data: data.map(({ classificationId, ...p }) => ({
        ...p,
        ...(withClassification && { classificationId }),
        components: p.components.map(serializeComponent),
      })),
      total: data.length,
    };
  });

  app.post('/rest/product', HIDDEN, async (request, reply) => {
    await requireAdmin(request.user!.id);
    const { name, votesPerUser, votesToConfirm } = createProductSchema.parse(request.body);
    const classification = await prisma.classification.upsert({
      where: { name: 'Unclassified' },
      update: {},
      create: { name: 'Unclassified' },
    });
    const makeGroup = await paramFlag('makeproductgroups');
    try {
      const product = await prisma.$transaction(async (tx) => {
        const created = await tx.product.create({
          data: {
            name,
            classificationId: classification.id,
            votesPerUser: votesPerUser ?? 0,
            votesToConfirm: votesToConfirm ?? 0,
          },
        });
        if (makeGroup) await tx.group.upsert({ where: { name }, update: {}, create: { name } });
        return created;
      });
      return reply.code(201).send(product);
    } catch (err) {
      if (prismaCode(err) === 'P2002') throw new ConflictError('product name already exists');
      throw err;
    }
  });

  app.put<{ Params: { id: string } }>(
    '/rest/product/:id',
    { schema: { ...HIDDEN.schema, response: { 200: productSchema } } },
    async (request) => {
      await requireAdmin(request.user!.id);
      const productId = parseId(request.params.id);
      const data = productSettingsSchema.parse(request.body);
      if (!(await prisma.product.findUnique({ where: { id: productId } })))
        throw new NotFoundError('product not found');
      if (
        data.classificationId !== undefined &&
        !(await prisma.classification.findUnique({ where: { id: data.classificationId } }))
      ) {
        throw new ValidationError('classification not found');
      }
      if (
        data.defaultMilestone &&
        !(await prisma.milestone.findUnique({
          where: { productId_name: { productId, name: data.defaultMilestone } },
        }))
      ) {
        throw new ValidationError('default milestone does not belong to the product');
      }
      return prisma.product.update({ where: { id: productId }, data });
    },
  );

  app.get<{ Params: { id: string } }>('/rest/product/:id/group', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    const productId = parseId(request.params.id);
    if (!(await prisma.product.findUnique({ where: { id: productId } })))
      throw new NotFoundError('product not found');
    const groups = await prisma.group.findMany({
      include: { productControls: { where: { productId } } },
      orderBy: { id: 'asc' },
    });
    const data = groups.map((g) => {
      const c = g.productControls[0];
      return {
        groupId: g.id,
        name: g.name,
        memberControl: c?.memberControl ?? 'NA',
        otherControl: c?.otherControl ?? 'NA',
        entry: c?.entry ?? false,
        canConfirm: c?.canConfirm ?? false,
        editBugs: c?.editBugs ?? false,
      };
    });
    return { data, total: data.length };
  });

  app.put<{ Params: { id: string; groupId: string } }>(
    '/rest/product/:id/group/:groupId',
    HIDDEN,
    async (request) => {
      await requireAdmin(request.user!.id);
      const productId = parseId(request.params.id);
      const groupId = parseId(request.params.groupId);
      const data = productGroupControlSchema.parse(request.body);
      if (!(await prisma.product.findUnique({ where: { id: productId } })))
        throw new NotFoundError('product not found');
      if (!(await prisma.group.findUnique({ where: { id: groupId } })))
        throw new NotFoundError('group not found');
      return prisma.productGroupControl.upsert({
        where: { productId_groupId: { productId, groupId } },
        update: data,
        create: { productId, groupId, ...data },
      });
    },
  );
}
