import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { NotFoundError } from '../../errors';
import { resolveUser } from '../../middleware/auth';
import { getDependencyTree, parseTreeControls } from '../../repositories/dependencyRepository';

const idParams = z.object({ id: z.coerce.number().int().positive() });

/**
 * Dependency tree: GET /rest/bug/:id/dependencytree returns both
 * visibility-safe trees (dependsOn + blocked) rooted at the bug, honoring
 * `maxdepth` (0/unlimited) and `hide_resolved`. Missing or invisible roots
 * yield the standard indistinguishable 404 envelope; a direction tree past the
 * shared `MAX_TREE_BUGS` budget yields the standard 400 envelope instead of
 * an unbounded traversal.
 */
const depTreeRoutes: FastifyPluginAsync = async (app) => {
  app.get('/rest/bug/:id/dependencytree', { schema: { hide: true } }, async (request) => {
    const { id } = idParams.parse(request.params);
    const query = request.query as { maxdepth?: string; hide_resolved?: string };
    const user = await resolveUser(request);
    const tree = await getDependencyTree(id, {
      ...parseTreeControls(query),
      viewerUserId: user?.id,
      viewerEmail: user?.email,
    });
    if (tree === null) throw new NotFoundError('bug not found');
    return tree;
  });
};

export default depTreeRoutes;
