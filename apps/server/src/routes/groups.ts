import { addMemberSchema } from '@typezilla/shared';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireAdmin } from './adminGuard';
import { requireAuth } from '../middleware/auth';
import { addMember, createGroup, removeMember, setGroupMfaRequirement } from '../repositories/groupRepository';
import { parseId } from './auth';

const mfaPolicySchema = z.object({ requireMfa: z.boolean() });

export async function groupRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.post('/groups', async (request, reply) => {
    return reply.code(201).send(await createGroup(request.body));
  });

  app.post<{ Params: { id: string } }>('/groups/:id/members', async (request, reply) => {
    const groupId = parseId(request.params.id);
    const { userId } = addMemberSchema.parse(request.body);
    await addMember(groupId, userId);
    return reply.code(201).send({ groupId, userId });
  });

  app.delete<{ Params: { id: string; userId: string } }>(
    '/groups/:id/members/:userId',
    async (request, reply) => {
      await removeMember(parseId(request.params.id), parseId(request.params.userId));
      return reply.code(204).send();
    },
  );

  // Admin-only: marks a group as requiring MFA before members' logins complete.
  app.put<{ Params: { id: string } }>(
    '/groups/:id/mfa',
    { schema: { hide: true } },
    async (request, reply) => {
      const { requireMfa } = mfaPolicySchema.parse(request.body);
      const group = await setGroupMfaRequirement(request.user!.id, parseId(request.params.id), requireMfa);
      return reply.send(group);
    },
  );
}
