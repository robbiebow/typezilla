import cookie from '@fastify/cookie';
import Fastify from 'fastify';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
  WorkflowError,
} from './errors';
import { authRoutes } from './routes/auth';
import { groupRoutes } from './routes/groups';

function toEnvelope(error: Error & { statusCode?: number }): {
  status: number;
  code: string;
} {
  if (error instanceof NotFoundError) return { status: 404, code: 'NOT_FOUND' };
  if (error instanceof UnauthorizedError) return { status: 401, code: 'UNAUTHORIZED' };
  if (error instanceof ForbiddenError) return { status: 403, code: 'FORBIDDEN' };
  if (error instanceof WorkflowError) return { status: 409, code: 'WORKFLOW_ERROR' };
  if (error instanceof ConflictError) return { status: 409, code: 'CONFLICT' };
  if (error instanceof ValidationError || error.name === 'ZodError' || error.statusCode === 400) {
    return { status: 400, code: 'VALIDATION_ERROR' };
  }
  return { status: 500, code: 'INTERNAL_ERROR' };
}

export function buildApp() {
  const app = Fastify();
  app.register(cookie);
  app.setErrorHandler((error: Error & { statusCode?: number }, request, reply) => {
    const { status, code } = toEnvelope(error);
    if (status === 500) request.log.error(error);
    const message = status === 500 ? 'internal server error' : error.message;
    return reply.code(status).send({ error: { code, message } });
  });
  app.get('/health', async () => ({ status: 'ok' }));
  app.register(authRoutes);
  app.register(groupRoutes);
  return app;
}
