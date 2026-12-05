import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { UnauthorizedError } from '../../errors';
import { requireAuth } from '../../middleware/auth';
import {
  activateMfa,
  getMfaStatus,
  redeemRecoveryCode,
  resolveEnrollmentActor,
  startEnrollment,
  verifyMfaChallenge,
} from '../../repositories/mfaRepository';
import { setSidCookie } from '../auth';

const enrollSchema = z.object({ mfaToken: z.string().min(1).optional() });
const activateSchema = z.object({
  code: z.string().min(1),
  mfaToken: z.string().min(1).optional(),
});
const verifySchema = z.object({ mfaToken: z.string().min(1), code: z.string().min(1) });

/** Resolves the enrollment actor from the session cookie or a policy-guided mfaToken. */
async function enrollmentActor(request: { cookies: { sid?: string }; body: unknown }) {
  const { mfaToken } = enrollSchema.parse(request.body ?? {});
  const actor = await resolveEnrollmentActor(request.cookies.sid, mfaToken);
  if (!actor) throw new UnauthorizedError('authentication required');
  return actor;
}

/**
 * M1 MFA routes: TOTP enrollment and activation (session or policy-guided
 * mfaToken), and the single-use challenge verification/recovery endpoints that
 * complete an MFA-required login and set the session cookie.
 */
const mfaFeatureRoutes: FastifyPluginAsync = async (app) => {
  app.post('/auth/mfa/enroll', async (request, reply) => {
    const actor = await enrollmentActor(request);
    const enrollment = await startEnrollment(actor.id, actor.email);
    return reply.send(enrollment);
  });

  app.post('/auth/mfa/activate', async (request, reply) => {
    const { code, mfaToken } = activateSchema.parse(request.body);
    const actor = await enrollmentActor({ cookies: request.cookies, body: { mfaToken } });
    const recoveryCodes = await activateMfa(actor.id, code);
    return reply.send({ recoveryCodes });
  });

  app.post('/auth/mfa/verify', async (request, reply) => {
    const { mfaToken, code } = verifySchema.parse(request.body);
    const { user, session } = await verifyMfaChallenge(mfaToken, code);
    await setSidCookie(reply, session);
    return reply.send({ user });
  });

  app.post('/auth/mfa/recovery', async (request, reply) => {
    const { mfaToken, code } = verifySchema.parse(request.body);
    const { user, session } = await redeemRecoveryCode(mfaToken, code);
    await setSidCookie(reply, session);
    return reply.send({ user });
  });

  app.get('/auth/mfa/status', { preHandler: requireAuth }, async (request) =>
    getMfaStatus(request.user!.id),
  );
};

export default mfaFeatureRoutes;
