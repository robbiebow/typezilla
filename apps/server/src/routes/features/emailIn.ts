import type { FastifyPluginAsync } from 'fastify';
import { parseEmailMessage } from '../../emailIn/parse';
import { processEmailMessage } from '../../emailIn/process';
import { ForbiddenError, UnauthorizedError } from '../../errors';
import { requireAuth } from '../../middleware/auth';

/**
 * Bugzilla-compatible inbound email: POST /email_in with a `message/rfc822`
 * body, API-key authenticated. The authenticated account must match the
 * message's From address. Processing (fields, comment, CCs, attachments) is
 * one transaction, and Message-ID retries return the original bug as
 * `{ id, duplicate: true }` without repeating any writes.
 */
const emailInFeatureRoutes: FastifyPluginAsync = async (app) => {
  app.addContentTypeParser('message/rfc822', { parseAs: 'buffer' }, (_request, body, done) =>
    done(null, body),
  );
  app.post(
    '/email_in',
    { schema: { hide: true }, preHandler: requireAuth },
    async (request, reply) => {
      const user = request.user;
      if (!user) throw new UnauthorizedError('authentication required');
      const raw = request.body as Buffer;
      const msg = parseEmailMessage(raw);
      if (!msg.from || msg.from !== user.email.toLowerCase())
        throw new ForbiddenError('From address does not match the authenticated account');
      const result = await processEmailMessage({ raw, actor: user });
      return reply
        .code(result.created ? 201 : 200)
        .send(result.duplicate ? { id: result.id, duplicate: true } : { id: result.id });
    },
  );
};

export default emailInFeatureRoutes;
