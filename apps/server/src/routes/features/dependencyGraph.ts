import { spawn } from 'node:child_process';
import { isAbsolute } from 'node:path';
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { NotFoundError } from '../../errors';
import { resolveUser } from '../../middleware/auth';
import { getDependencies } from '../../repositories/dependencyRepository';
import { canViewBug } from '../../repositories/permissionRepository';
import { getSystemParameterValue } from '../../repositories/systemParameterRepository';

const idParams = z.object({ id: z.coerce.number().int().positive() });
const RENDER_TIMEOUT_MS = 10_000;

/** Runs `dot` (no shell) with `source` on stdin; resolves with stdout or rejects on failure/timeout. */
function runDot(dotPath: string, args: string[], source: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn(dotPath, args, { stdio: ['pipe', 'pipe', 'ignore'], timeout: RENDER_TIMEOUT_MS });
    const out: Buffer[] = [];
    child.stdout.on('data', (chunk: Buffer) => out.push(chunk));
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve(Buffer.concat(out)) : reject(new Error(`dot exited with ${code}`))));
    child.stdin.on('error', () => undefined);
    child.stdin.end(source);
  });
}

/**
 * DependencyGraph parameters: GET /rest/bug/:id/dependencygraph renders the bug's
 * direct dependencies with the local graphviz binary named by `webdotbase`
 * (absolute path only), applying `font_file` as the node/edge/graph font.
 */
const dependencyGraphRoutes: FastifyPluginAsync = async (app) => {
  app.get('/rest/bug/:id/dependencygraph', { schema: { hide: true } }, async (request, reply) => {
    const { id } = idParams.parse(request.params);
    const user = await resolveUser(request);
    if (!(await canViewBug(id, user?.id, user?.email))) throw new NotFoundError('bug not found');
    const dotPath = (await getSystemParameterValue('webdotbase')).trim();
    if (!isAbsolute(dotPath)) throw new NotFoundError('dependency graph rendering is not configured');

    const { blocks, dependsOn } = await getDependencies(id);
    const visible = async (ids: number[]) => {
      const ok = await Promise.all(ids.map((other) => canViewBug(other, user?.id, user?.email)));
      return ids.filter((_, i) => ok[i]);
    };
    const edges = [
      ...(await visible(dependsOn)).map((other) => `${id} -> ${other};`),
      ...(await visible(blocks)).map((other) => `${other} -> ${id};`),
    ];
    const source = `digraph G {\n  node [shape=box];\n  ${id};\n  ${edges.join('\n  ')}\n}\n`;

    const fontFile = (await getSystemParameterValue('font_file')).trim();
    const fontArgs = fontFile ? [`-Nfontname=${fontFile}`, `-Efontname=${fontFile}`, `-Gfontname=${fontFile}`] : [];
    const image = await runDot(dotPath, ['-Tpng', ...fontArgs], source);
    return reply.type('image/png').send(image);
  });
};

export default dependencyGraphRoutes;
