import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import Fastify from 'fastify';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { getAuthProvider } from './auth';
import { registerErrorEnvelope } from './middleware/errorEnvelope';
import { resolveUser } from './middleware/auth';
import { authRoutes } from './routes/auth';
import { compatRoutes } from './routes/compat';
import { groupRoutes } from './routes/groups';
import { productRoutes } from './routes/products';
import { restRoutes } from './routes/rest';
import { xmlExportRoutes } from './routes/xmlExport';
import { featureRoutes } from './routes/features';

const AUTHED_RATE_LIMIT = 600;

export function loggerConfig(
  env: { NODE_ENV?: string | undefined; LOG_LEVEL?: string | undefined } = process.env,
): { level: string } | false {
  if (env.NODE_ENV === 'test' && !env.LOG_LEVEL) return false;
  return { level: env.LOG_LEVEL ?? (env.NODE_ENV === 'production' ? 'info' : 'debug') };
}

export function buildApp(options: { logStream?: { write(line: string): void } } = {}) {
  // Selected once at boot: an invalid AUTH_PROVIDER fails here with a ValidationError.
  const authProvider = getAuthProvider();
  const config = loggerConfig();
  const logger: boolean | { level: string; stream?: { write(line: string): void } } =
    config === false
      ? options.logStream
        ? {
            level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
            stream: options.logStream,
          }
        : false
      : { ...config, ...(options.logStream && { stream: options.logStream }) };
  const app = Fastify({ logger });
  app.decorate('authProvider', authProvider);
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.register(cookie);
  app.register(rateLimit, {
    global: false,
    max: (request) => (request.user ? AUTHED_RATE_LIMIT : anonymousMax),
    allowList: (request) => request.url === '/health',
    keyGenerator: async (request) => {
      request.user = (await resolveUser(request)) ?? undefined;
      return request.user ? `user:${request.user.id}` : `ip:${request.ip}`;
    },
    errorResponseBuilder: (_request, context) =>
      Object.assign(new Error(`rate limit exceeded, retry in ${context.after}`), { statusCode: 429 }),
  });
  // Registered as an app-level hook so it runs before the auth hook of any child plugin.
  app.addHook('onRequest', async function (request, reply) {
    await app.rateLimit().call(this, request, reply);
  });
  const anonymousMax = Number(process.env.RATE_LIMIT_MAX ?? 200);

  app.register(swagger, {
    openapi: { info: { title: 'Bugzilla TS REST API', version: '1.0.0' } },
    transform: jsonSchemaTransform,
  });
  app.register(swaggerUi, { routePrefix: '/documentation' });

  registerErrorEnvelope(app);
  app.get('/health', { schema: { hide: true } }, async () => ({ status: 'ok' }));
  app.register(authRoutes);
  app.register(groupRoutes);
  app.register(productRoutes);
  app.register(restRoutes);
  app.register(compatRoutes);
  app.register(xmlExportRoutes);
  app.register(featureRoutes);
  return app;
}
