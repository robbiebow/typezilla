import type { FastifyInstance } from 'fastify';
import { loadInfraParams } from './params';
import { runReleaseCheck } from './releaseCheck';
import { closeShadowClients, runWithShadow, shadowClientFor } from './shadowDb';

const COOKIE_DOMAIN = /^\.?([a-z0-9-]+\.)*[a-z0-9-]+$/i;
const HSTS_MAX_AGE = 'max-age=31536000';

/**
 * Registers the infrastructure/advanced parameter effects as app-level hooks:
 * shadow-database read routing (GET /rest/bug), the release check (via
 * memcached/proxy_url), `cookiedomain` on the session cookie, and
 * `strict_transport_security` on https responses.
 */
export function registerInfraEffects(app: FastifyInstance): void {
  app.addHook('onRequest', (request, _reply, done) => {
    if (request.method !== 'GET' || request.routeOptions.url !== '/rest/bug') return done();
    loadInfraParams(request).then((p) => {
      const shadow = shadowClientFor({
        host: p.shadowdbhost,
        port: p.shadowdbport,
        socket: p.shadowdbsock,
        database: p.shadowdb,
      });
      if (shadow) runWithShadow(shadow, done);
      else done();
    }, done);
  });

  app.addHook('onResponse', async (request) => {
    if (!request.url.startsWith('/rest/')) return;
    void loadInfraParams(request).then(runReleaseCheck, () => undefined);
  });

  app.addHook('onSend', async (request, reply, payload) => {
    if (request.url === '/health') return payload;
    const params = await loadInfraParams(request);
    const domain = params.cookiedomain.trim();
    const setCookie = reply.getHeader('set-cookie');
    if (domain && COOKIE_DOMAIN.test(domain) && setCookie !== undefined) {
      const cookies = (Array.isArray(setCookie) ? setCookie : [String(setCookie)]).map((c) =>
        c.startsWith('sid=') && !/;\s*domain=/i.test(c) ? `${c}; Domain=${domain}` : c,
      );
      reply.header('set-cookie', cookies);
    }
    const sts = params.strict_transport_security;
    const https = request.protocol === 'https' || request.headers['x-forwarded-proto'] === 'https';
    if (https && sts !== 'off' && sts !== '') {
      reply.header(
        'strict-transport-security',
        sts === 'include_subdomains' ? `${HSTS_MAX_AGE}; includeSubDomains` : HSTS_MAX_AGE,
      );
    }
    return payload;
  });

  app.addHook('onClose', async () => {
    await closeShadowClients();
  });
}
