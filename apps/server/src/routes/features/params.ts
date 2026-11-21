import { isKnownParam, PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, t, validateParameterValue } from '@typezilla/shared';
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../db';
import { NotFoundError, ValidationError } from '../../errors';
import { requireAuth } from '../../middleware/auth';
import {
  getSystemParameterValue,
  listSystemParameters,
  setSystemParameter,
} from '../../repositories/systemParameterRepository';
import { HIDDEN, requireAdmin } from '../adminGuard';

const nameParams = z.object({ name: z.string().min(1) });
const putBody = z.object({ value: z.unknown() });

/** HTML-escapes a string for the server-rendered admin page. */
const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * M2 task 33: admin-only parameter surface. REST listing/get/set for the 103
 * Bugzilla 5.2 parameters (registry-validated, canonical '1'/'0' booleans), plus
 * the localized server-rendered /admin/params page listing every panel.
 * Parameter *effects* are intentionally not implemented here (task 43).
 */
const paramsFeatureRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/param', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    return { data: { params: await listSystemParameters(), total: PARAM_NAMES.length } };
  });

  app.get('/rest/param/:name', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    const { name } = nameParams.parse(request.params);
    if (!isKnownParam(name)) throw new NotFoundError('parameter not found');
    return { data: { name, value: await getSystemParameterValue(name) } };
  });

  app.put('/rest/param/:name', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    const { name } = nameParams.parse(request.params);
    if (!isKnownParam(name)) throw new NotFoundError('parameter not found');
    const { value } = putBody.parse(request.body ?? {});
    const result = validateParameterValue(name, value);
    if (!result.ok) throw new ValidationError(result.error);
    await setSystemParameter(name, result.value);
    return { data: { name, value: await getSystemParameterValue(name) } };
  });

  app.get('/admin/params', HIDDEN, async (request, reply) => {
    await requireAdmin(request.user!.id);
    const locale =
      (
        await prisma.user.findUnique({
          where: { id: request.user!.id },
          select: { locale: true },
        })
      )?.locale ?? 'en';
    const values = new Map((await listSystemParameters()).map((p) => [p.name, p.value]));

    const sections = PARAM_PANELS.map((panel) => {
      const items = PARAM_NAMES.filter((name) => PARAM_REGISTRY[name].panel === panel)
        .map(
          (name) =>
            `<li><code>${esc(name)}</code>: <code>${esc(values.get(name) ?? '')}</code></li>`,
        )
        .join('');
      return `<section><h2>${esc(panel)}</h2><ul>${items}</ul></section>`;
    }).join('');

    const html =
      `<!doctype html><html lang="${esc(locale)}"><head><meta charset="utf-8">` +
      `<title>${esc(t('admin.params.heading', undefined, locale))}</title></head><body>` +
      `<h1>${esc(t('admin.params.heading', undefined, locale))}</h1>` +
      `<p>${esc(t('admin.params.colName', undefined, locale))} / ${esc(t('admin.params.colValue', undefined, locale))}</p>` +
      `${sections}</body></html>`;
    return reply.type('text/html; charset=utf-8').send(html);
  });
};

export default paramsFeatureRoutes;
