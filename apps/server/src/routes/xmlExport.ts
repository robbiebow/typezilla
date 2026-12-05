import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { resolveUser } from '../middleware/auth';
import { loadBugExport } from '../repositories/bugExportRepository';
import { serializeBugExport } from '../serializers/xmlExport';
import { getSystemParameterValuesFresh } from '../repositories/systemParameterRepository';

/** Numeric strings are bug ids; anything else is an alias. */
const exportParams = z.object({
  idOrAlias: z
    .string()
    .min(1)
    .transform((v) => (/^\d+$/.test(v) ? Number(v) : v)),
});

function withTrailingSlash(urlbase: string): string {
  return urlbase === '' ? '' : urlbase.endsWith('/') ? urlbase : `${urlbase}/`;
}

/**
 * GET /bug/:idOrAlias/export.xml — Bugzilla-5.2 DTD XML export of a single bug.
 * Public (like Bugzilla's show_bug export); private comments stay hidden unless
 * the caller is an insider. Hidden from the OpenAPI document: it returns XML.
 */
export async function xmlExportRoutes(fastify: FastifyInstance) {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  app.get(
    '/bug/:idOrAlias/export.xml',
    { schema: { hide: true, params: exportParams } },
    async (request, reply) => {
      const user = request.user ?? (await resolveUser(request));
      const data = await loadBugExport(request.params.idOrAlias, user?.id);
      const { urlbase, maintainer } = await getSystemParameterValuesFresh([
        'urlbase',
        'maintainer',
      ]);
      const dtd = {
        ...data,
        urlbase: withTrailingSlash(urlbase),
        maintainer: maintainer ?? '',
        exporter: user?.email ?? null,
      };
      return reply
        .header('Content-Type', 'application/xml; charset=utf-8')
        .send(serializeBugExport(dtd));
    },
  );
}
