import type { FastifyInstance, FastifyRequest } from 'fastify';
import { prisma } from '../db';
import { UnauthorizedError } from '../errors';
import { resolveUser } from './auth';
import { getUserGroupIds } from '../repositories/permissionRepository';
import {
  getSystemParameterValues,
  getSystemParameterValuesFresh,
  isParamOn,
} from '../repositories/systemParameterRepository';

/**
 * Site parameters that gate access or availability. These are read straight from the
 * database on every request: a cached `requirelogin=0` would keep serving an unauthenticated
 * read for the TTL after an admin turns it on, and the same goes for the shutdown page.
 */
const SECURITY_PARAMS = ['requirelogin', 'shutdownhtml', 'ssl_redirect', 'sslbase'] as const;

/** Display-only parameters: safe to serve from the short-lived read cache. */
const DISPLAY_PARAMS = ['maintainer', 'announcehtml', 'webservice_email_filter'] as const;

const SITE_PARAMS = [...SECURITY_PARAMS, ...DISPLAY_PARAMS] as const;

type SiteParams = Record<(typeof SITE_PARAMS)[number], string>;

declare module 'fastify' {
  interface FastifyRequest {
    /** Site-wide parameters read once at the start of the request. */
    siteParams?: SiteParams;
  }
}

/** Paths reachable without logging in even while `requirelogin` is on. */
const PUBLIC_PREFIXES = ['/health', '/auth/', '/documentation', '/rest/version', '/rest/v1/login'];

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

const pathOf = (request: FastifyRequest) => request.url.split('?')[0]!;

async function isAdmin(userId: number): Promise<boolean> {
  const admin = await prisma.group.findUnique({ where: { name: 'admin' } });
  return admin !== null && (await getUserGroupIds(userId)).includes(admin.id);
}

const EMAIL = /^[^@\s]+@[^@\s]+$/;

/** Replaces every email-address string (except `keep`) by its local part. */
function maskEmails(value: unknown, keep: string): unknown {
  if (typeof value === 'string')
    return EMAIL.test(value) && value !== keep ? value.split('@')[0] : value;
  if (Array.isArray(value)) return value.map((item) => maskEmails(item, keep));
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, maskEmails(item, keep)]),
    );
  }
  return value;
}

/**
 * Site-wide parameter effects applied to every request: https redirect
 * (`ssl_redirect`/`sslbase`), the shutdown page (`shutdownhtml`/`maintainer`),
 * `requirelogin`, and on REST JSON responses the `announcehtml` banner and the
 * `webservice_email_filter`. Register after the rate-limit hook.
 */
export function registerSiteParams(app: FastifyInstance): void {
  app.decorateRequest('siteParams', undefined);

  app.addHook('onRequest', async (request, reply) => {
    const path = pathOf(request);
    if (path === '/health') return;
    // Access-gating values bypass the cache; display values may serve it.
    const [security, display] = await Promise.all([
      getSystemParameterValuesFresh(SECURITY_PARAMS),
      getSystemParameterValues(DISPLAY_PARAMS),
    ]);
    const p = { ...display, ...security } as SiteParams;
    request.siteParams = p;

    if (isParamOn(p.ssl_redirect)) {
      const forwarded = request.headers['x-forwarded-proto'];
      const proto =
        (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() ??
        request.protocol;
      if (proto === 'http') {
        const base = p.sslbase.trim().replace(/\/+$/, '') || `https://${request.hostname}`;
        return reply.code(301).header('location', `${base}${request.url}`).send();
      }
    }

    if (p.shutdownhtml.trim()) {
      const contact = p.maintainer.trim()
        ? `<p>Contact: ${escapeHtml(p.maintainer.trim())}</p>`
        : '';
      return reply.code(503).type('text/html; charset=utf-8').send(`${p.shutdownhtml}${contact}`);
    }

    if (isParamOn(p.requirelogin) && !PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix))) {
      const user = request.user ?? (await resolveUser(request));
      if (!user) throw new UnauthorizedError('authentication required');
      request.user = user;
    }
  });

  app.addHook('onSend', async (request, reply, payload) => {
    const p = request.siteParams;
    const filterEmails = isParamOn(p?.webservice_email_filter);
    const announcement = p?.announcehtml.trim();
    if (!p || typeof payload !== 'string' || !pathOf(request).startsWith('/rest/')) return payload;
    if (!filterEmails && !announcement) return payload;
    if (!String(reply.getHeader('content-type') ?? '').includes('application/json')) return payload;
    let body: unknown;
    try {
      body = JSON.parse(payload);
    } catch {
      return payload;
    }
    if (filterEmails && !(request.user && (await isAdmin(request.user.id)))) {
      body = maskEmails(body, request.user?.email ?? '');
    }
    if (announcement && body !== null && typeof body === 'object' && !Array.isArray(body)) {
      body = { ...body, announcement };
    }
    return JSON.stringify(body);
  });
}
