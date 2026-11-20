import type { FastifyInstance } from 'fastify';
import {
  ConflictError,
  ForbiddenError,
  MfaRequiredError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
  WatchError,
  WorkflowError,
} from '../errors';

type HttpError = Error & { statusCode?: number };

export function errorEnvelope(code: number, message: string) {
  return { error: true as const, code, message };
}

export function toStatus(error: HttpError): number {
  if (error instanceof NotFoundError) return 404;
  if (error instanceof UnauthorizedError) return 401;
  if (error instanceof ForbiddenError) return 403;
  if (error instanceof WorkflowError || error instanceof ConflictError) return 409;
  if (error instanceof ValidationError || error instanceof WatchError || error.name === 'ZodError') return 400;
  const status = error.statusCode;
  if (status !== undefined && status >= 400 && status < 500) return status;
  return 500;
}

/** Sends every error and unknown route as `{error, code, message}`; 5xx messages are masked. */
export function registerErrorEnvelope(app: FastifyInstance): void {
  app.setErrorHandler((error: HttpError, request, reply) => {
    const status = toStatus(error);
    if (status === 500) {
      request.log.error({
        err: error,
        method: request.method,
        url: request.url,
        statusCode: 500,
      }, 'internal server error');
    } else {
      request.log.info({
        method: request.method,
        url: request.url,
        statusCode: status,
      }, error.message);
    }
    const body = errorEnvelope(status, status === 500 ? 'internal server error' : error.message);
    // MFA-required logins extend the envelope with the challenge/enrollment fields.
    if (error instanceof MfaRequiredError) Object.assign(body, { mfaRequired: true, ...error.extras });
    return reply.code(status).send(body);
  });
  app.setNotFoundHandler((_request, reply) => reply.code(404).send(errorEnvelope(404, 'route not found')));
}
