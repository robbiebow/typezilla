import { createProductSchema, productGroupControlSchema, votePolicySchema } from '@typezilla/shared';
import type { FastifyInstance } from 'fastify';
import { prisma } from '../db';
import { ConflictError, NotFoundError } from '../errors';
import { requireAuth } from '../middleware/auth';
import { productSchema } from './schemas';
import { getVisibleProductIds } from '../repositories/permissionRepository';
import { prismaCode } from '../repositories/prismaErrors';
import { HIDDEN, requireAdmin } from './adminGuard';
import { parseId } from './auth';

export async function productRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/rest/product', HIDDEN, async (request) => {
    const ids = await getVisibleProductIds(request.user!.id);
    const data = await prisma.product.findMany({
      where: { id: { in: ids } },
      include: { components: { orderBy: { id: 'asc' } }, versions: { orderBy: { id: 'asc' } }, milestones: { orderBy: { id: 'asc' } } },
      orderBy: { id: 'asc' },
    });
    return { data, total: data.length };
  });

  app.post('/rest/product', HIDDEN, async (request, reply) => {
    await requireAdmin(request.user!.id);
    const { name, votesPerUser, votesToConfirm } = createProductSchema.parse(request.body);
    const classification = await prisma.classification.upsert({
      where: { name: 'Unclassified' },
      update: {},
      create: { name: 'Unclassified' },
    });
    try {
      return reply.code(201).send(
        await prisma.product.create({
          data: {
            name,
            classificationId: classification.id,
            votesPerUser: votesPerUser ?? 0,
            votesToConfirm: votesToConfirm ?? 0,
          },
        }),
      );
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
      const data = votePolicySchema.parse(request.body);
      if (!(await prisma.product.findUnique({ where: { id: productId } }))) throw new NotFoundError('product not found');
      return prisma.product.update({ where: { id: productId }, data });
    },
  );

  app.get<{ Params: { id: string } }>('/rest/product/:id/group', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    const productId = parseId(request.params.id);
    if (!(await prisma.product.findUnique({ where: { id: productId } }))) throw new NotFoundError('product not found');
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

  app.put<{ Params: { id: string; groupId: string } }>('/rest/product/:id/group/:groupId', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    const productId = parseId(request.params.id);
    const groupId = parseId(request.params.groupId);
    const data = productGroupControlSchema.parse(request.body);
    if (!(await prisma.product.findUnique({ where: { id: productId } }))) throw new NotFoundError('product not found');
    if (!(await prisma.group.findUnique({ where: { id: groupId } }))) throw new NotFoundError('group not found');
    return prisma.productGroupControl.upsert({
      where: { productId_groupId: { productId, groupId } },
      update: data,
      create: { productId, groupId, ...data },
    });
  });
}
