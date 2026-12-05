import { spawn } from 'node:child_process';
import { isAbsolute } from 'node:path';
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { NotFoundError, ValidationError } from '../../errors';
import { resolveUser } from '../../middleware/auth';
import {
  getDependencyTree,
  parseTreeControls,
  type DependencyTree,
  type DependencyTreeNode,
} from '../../repositories/dependencyRepository';
import { getSystemParameterValue } from '../../repositories/systemParameterRepository';

const idParams = z.object({ id: z.coerce.number().int().positive() });
const RENDER_TIMEOUT_MS = 10_000;

/** Graphviz is asked for at most this many unique visible bugs per render. */
const MAX_GRAPH_BUGS = 2000;

const IMAGE_FORMATS = new Set(['png', 'svg']);

/**
 * DOT source for the bug's full dependency graph: every visible node in both
 * trees, each edge pointing from the blocked bug to its blocker, deduplicated.
 * Throws ValidationError before rendering when the visible set exceeds the
 * guard limit.
 */
export function buildDependencyGraphDot(tree: DependencyTree): string {
  const unique = new Set<number>();
  const edges = new Set<string>();
  const walk = (node: DependencyTreeNode, direction: 'dependsOn' | 'blocked'): void => {
    unique.add(node.id);
    for (const child of node.children) {
      edges.add(
        direction === 'dependsOn' ? `${node.id} -> ${child.id};` : `${child.id} -> ${node.id};`,
      );
      walk(child, direction);
    }
  };
  walk(tree.dependsOn, 'dependsOn');
  walk(tree.blocked, 'blocked');
  if (unique.size > MAX_GRAPH_BUGS) {
    throw new ValidationError(`dependency graph exceeds the ${MAX_GRAPH_BUGS}-bug limit`);
  }
  return `digraph G {\n  node [shape=box];\n  ${tree.bugId};\n  ${[...edges].join('\n  ')}\n}\n`;
}

/** Runs `dot` (no shell) with `source` on stdin; resolves with stdout or rejects on failure/timeout. */
function runDot(dotPath: string, args: string[], source: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = spawn(dotPath, args, {
      stdio: ['pipe', 'pipe', 'ignore'],
      timeout: RENDER_TIMEOUT_MS,
    });
    const out: Buffer[] = [];
    child.stdout.on('data', (chunk: Buffer) => out.push(chunk));
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0 ? resolve(Buffer.concat(out)) : reject(new Error(`dot exited with ${code}`)),
    );
    child.stdin.on('error', () => undefined);
    child.stdin.end(source);
  });
}

/**
 * DependencyGraph parameters: GET /rest/bug/:id/dependencygraph renders the
 * bug's transitive dependencies with the local graphviz binary named by
 * `webdotbase` (absolute path only), applying `font_file` as the node/edge/
 * graph font and `maxdepth` / `hide_resolved` to the traversal. `format`
 * selects PNG (default) or SVG.
 */
const dependencyGraphRoutes: FastifyPluginAsync = async (app) => {
  app.get('/rest/bug/:id/dependencygraph', { schema: { hide: true } }, async (request, reply) => {
    const { id } = idParams.parse(request.params);
    const query = request.query as { maxdepth?: string; hide_resolved?: string; format?: string };
    const format = query.format === undefined ? 'png' : query.format;
    if (!IMAGE_FORMATS.has(format))
      throw new ValidationError('unsupported dependency graph format');

    const user = await resolveUser(request);
    const dotPath = (await getSystemParameterValue('webdotbase')).trim();
    if (!isAbsolute(dotPath))
      throw new NotFoundError('dependency graph rendering is not configured');

    const tree = await getDependencyTree(id, {
      ...parseTreeControls(query),
      viewerUserId: user?.id,
      viewerEmail: user?.email,
    });
    if (tree === null) throw new NotFoundError('bug not found');
    const source = buildDependencyGraphDot(tree);

    const fontFile = (await getSystemParameterValue('font_file')).trim();
    const fontArgs = fontFile
      ? [`-Nfontname=${fontFile}`, `-Efontname=${fontFile}`, `-Gfontname=${fontFile}`]
      : [];
    const image = await runDot(dotPath, [`-T${format}`, ...fontArgs], source);
    return reply.type(format === 'svg' ? 'image/svg+xml' : 'image/png').send(image);
  });
};

export default dependencyGraphRoutes;
