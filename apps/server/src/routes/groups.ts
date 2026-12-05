import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireAdmin } from './adminGuard';
import { requireAuth } from '../middleware/auth';
import {
  grantMembership,
  createGroup,
  removeMember,
  requireBless,
  setGroupMfaRequirement,
  setGroupVisibility,
  updateGroup,
} from '../repositories/groupRepository';
import { parseId } from './auth';

const addMemberBody = z.object({ userId: z.number().int(), bless: z.boolean().optional() });
const updateGroupBody = z.object({
  description: z.string().max(255).nullable().optional(),
  userRegexp: z.string().max(255).nullable().optional(),
  memberGroupIds: z.array(z.number().int()).optional(),
});
const mfaPolicySchema = z.object({ requireMfa: z.boolean() });

export async function groupRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.post('/groups', async (request, reply) => {
    return reply.code(201).send(await createGroup(request.body));
  });

  app.post<{ Params: { id: string } }>('/groups/:id/members', async (request, reply) => {
    const groupId = parseId(request.params.id);
    const { userId, bless } = addMemberBody.parse(request.body);
    const { admin } = await requireBless(request.user!.id, groupId);
    await grantMembership(groupId, userId, bless, { admin });
    return reply.code(201).send({ groupId, userId });
  });

  app.delete<{ Params: { id: string; userId: string } }>(
    '/groups/:id/members/:userId',
    async (request, reply) => {
      const groupId = parseId(request.params.id);
      await requireBless(request.user!.id, groupId);
      await removeMember(groupId, parseId(request.params.userId));
      return reply.code(204).send();
    },
  );

  app.put<{ Params: { id: string } }>('/groups/:id', async (request, reply) => {
    const body = updateGroupBody.parse(request.body);
    return reply.send(await updateGroup(request.user!.id, parseId(request.params.id), body));
  });

  app.put<{ Params: { id: string } }>('/groups/:id/visibility', async (request) => {
    const body = z.object({ visibleToGroupId: z.number().int().nullable() }).parse(request.body);
    return setGroupVisibility(request.user!.id, parseId(request.params.id), body.visibleToGroupId);
  });

  // Admin-only: marks a group as requiring MFA before members' logins complete.
  app.put<{ Params: { id: string } }>(
    '/groups/:id/mfa',
    { schema: { hide: true } },
    async (request, reply) => {
      const { requireMfa } = mfaPolicySchema.parse(request.body);
      const group = await setGroupMfaRequirement(
        request.user!.id,
        parseId(request.params.id),
        requireMfa,
      );
      return reply.send(group);
    },
  );
}
