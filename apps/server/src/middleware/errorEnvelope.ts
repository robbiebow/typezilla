import type { FastifyInstance } from 'fastify';
import { getUserGroupIds } from '../repositories/permissionRepository';
import { inGroupParam } from '../repositories/paramEffects';
import { getSystemParameter } from '../repositories/systemParameterRepository';
import {
  BUGZILLA_REST_DOC,
  BugzillaWsError,
  CodedHttpError,
  ConflictError,
  ForbiddenError,
  MidairCollisionError,
  MfaRequiredError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
  WatchError,
  WorkflowError,
} from '../errors';

type HttpError = Error & { statusCode?: number };

export function errorEnvelope(code: number | string, message: string) {
  return { error: true as const, code, message };
}

export function toStatus(error: HttpError): number {
  if (error instanceof NotFoundError) return 404;
  if (error instanceof UnauthorizedError) return 401;
  if (error instanceof ForbiddenError) return 403;
  if (error instanceof WorkflowError || error instanceof ConflictError) return 409;
  if (error instanceof ValidationError || error instanceof WatchError || error.name === 'ZodError')
    return 400;
  const status = error.statusCode;
  if (status !== undefined && status >= 400 && status < 500) return status;
  return 500;
}

/** Sends every error and unknown route as `{error, code, message}`; 5xx messages are masked. */
export function registerErrorEnvelope(app: FastifyInstance): void {
  app.setErrorHandler(async (error: HttpError, request, reply) => {
    const status = toStatus(error);
    if (status === 500) {
      request.log.error(
        {
          err: error,
          method: request.method,
          url: request.url,
          statusCode: 500,
        },
        'internal server error',
      );
    } else {
      request.log.info(
        {
          method: request.method,
          url: request.url,
          statusCode: status,
        },
        error.message,
      );
    }
    // Bugzilla WebService errors carry their WS code plus the fixed REST doc
    // URL (pinned by the contract fixtures).
    if (error instanceof BugzillaWsError) {
      return reply.code(error.statusCode).send({
        error: true,
        code: error.wsCode,
        message: error.message,
        documentation: BUGZILLA_REST_DOC,
      });
    }
    // CodedHttpError carries a stable string code; every other error reports
    // its numeric status.
    const code = error instanceof CodedHttpError ? error.code : status;
    const body = errorEnvelope(code, status === 500 ? 'internal server error' : error.message);
    // MFA-required logins extend the envelope with the challenge/enrollment fields.
    if (request.user && (await showsDebug(request.user.id))) {
      Object.assign(body, { debug: { name: error.name, stack: error.stack } });
    }
    if (error instanceof MfaRequiredError)
      Object.assign(body, { mfaRequired: true, ...error.extras });
    // Mid-air collisions carry the current version and the intervening public
    // history so the client can rebase its in-flight edit.
    if (error instanceof MidairCollisionError) Object.assign(body, error.extras);
    return reply.code(status).send(body);
  });
  // Unknown `/rest/v1/*` paths carry the Bugzilla 5.2 "no such REST resource"
  // envelope (code 32614, message naming the method and the path relative to
  // the `/rest` base); everything else keeps the generic envelope.
  app.setNotFoundHandler((request, reply) => {
    const path = request.url.split('?')[0]!;
    if (path === '/rest/v1' || path.startsWith('/rest/v1/')) {
      return reply.code(404).send({
        error: true as const,
        code: 32614,
        message: `A REST API resource was not found for '${request.method} ${path.slice('/rest/v1'.length)}'.`,
        documentation: BUGZILLA_REST_DOC,
      });
    }
    return reply.code(404).send(errorEnvelope(404, 'route not found'));
  });
}

/** Members of the `debug_group` receive diagnostic detail on error responses. */
async function showsDebug(userId: number): Promise<boolean> {
  try {
    if ((await getSystemParameter('debug_group')) === null) return false;
    return await inGroupParam('debug_group', await getUserGroupIds(userId));
  } catch {
    return false;
  }
}
