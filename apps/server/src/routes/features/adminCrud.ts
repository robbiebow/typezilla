import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import {
  createClassification,
  deleteClassification,
  listClassifications,
  updateClassification,
} from '../../repositories/classificationRepository';
import {
  createComponent,
  deleteComponent,
  updateComponent,
} from '../../repositories/componentRepository';
import {
  createMilestone,
  deleteMilestone,
  updateMilestone,
} from '../../repositories/milestoneRepository';
import { createVersion, deleteVersion, updateVersion } from '../../repositories/versionRepository';
import { HIDDEN, requireAdmin } from '../adminGuard';

const sortKey = z.number().int();
const classificationBody = z
  .object({ name: z.string().min(1), sortKey: sortKey.optional() })
  .strict();
const sortableBody = z
  .object({
    name: z.string().min(1),
    sortKey: sortKey.default(0),
    isActive: z.boolean().default(true),
  })
  .strict();
const componentBody = z
  .object({
    name: z.string().min(1),
    defaultAssignee: z.string().min(1),
    defaultQaContact: z.string().nullish(),
    ccList: z.array(z.string().min(1)).default([]),
    sortKey: sortKey.default(0),
    isActive: z.boolean().default(true),
  })
  .strict();
const id = z.coerce.number().int().positive();
const classificationParams = z.object({ id });
const productParams = z.object({ id });
const childParams = z.object({ id, childId: id });

/** M2 task 35: admin CRUD for classifications, components, versions and milestones. */
const adminCrudRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);
  const admin = async (userId: number) => requireAdmin(userId);

  app.get('/rest/classification', HIDDEN, async () => {
    const data = await listClassifications();
    return { data, total: data.length };
  });

  app.post('/rest/classification', HIDDEN, async (request, reply) => {
    await admin(request.user!.id);
    const { name, sortKey: key } = classificationBody.parse(request.body);
    return reply.code(201).send(await createClassification(name, key));
  });

  app.put('/rest/classification/:id', HIDDEN, async (request) => {
    await admin(request.user!.id);
    const { id: classId } = classificationParams.parse(request.params);
    const body = classificationBody.parse(request.body);
    return updateClassification(classId, body.name, body.sortKey ?? 0);
  });

  app.delete('/rest/classification/:id', HIDDEN, async (request, reply) => {
    await admin(request.user!.id);
    await deleteClassification(classificationParams.parse(request.params).id);
    return reply.code(204).send();
  });

  app.post('/rest/product/:id/component', HIDDEN, async (request, reply) => {
    await admin(request.user!.id);
    const { id: productId } = productParams.parse(request.params);
    return reply
      .code(201)
      .send(await createComponent(productId, componentBody.parse(request.body)));
  });
  app.put('/rest/product/:id/component/:childId', HIDDEN, async (request) => {
    await admin(request.user!.id);
    const p = childParams.parse(request.params);
    return updateComponent(p.id, p.childId, componentBody.partial().parse(request.body));
  });
  app.delete('/rest/product/:id/component/:childId', HIDDEN, async (request, reply) => {
    await admin(request.user!.id);
    const p = childParams.parse(request.params);
    await deleteComponent(p.id, p.childId);
    return reply.code(204).send();
  });

  const sortable = [
    ['version', createVersion, updateVersion, deleteVersion],
    ['milestone', createMilestone, updateMilestone, deleteMilestone],
  ] as const;
  for (const [kind, create, update, remove] of sortable) {
    app.post(`/rest/product/:id/${kind}`, HIDDEN, async (request, reply) => {
      await admin(request.user!.id);
      const { id: productId } = productParams.parse(request.params);
      return reply.code(201).send(await create(productId, sortableBody.parse(request.body)));
    });
    app.put(`/rest/product/:id/${kind}/:childId`, HIDDEN, async (request) => {
      await admin(request.user!.id);
      const p = childParams.parse(request.params);
      return update(p.id, p.childId, sortableBody.partial().parse(request.body));
    });
    app.delete(`/rest/product/:id/${kind}/:childId`, HIDDEN, async (request, reply) => {
      await admin(request.user!.id);
      const p = childParams.parse(request.params);
      await remove(p.id, p.childId);
      return reply.code(204).send();
    });
  }
};

export default adminCrudRoutes;
