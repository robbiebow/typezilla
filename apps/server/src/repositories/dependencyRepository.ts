import { Prisma } from '../generated/prisma/client';
import { prisma } from '../db';
import { ConflictError, NotFoundError, WorkflowError } from '../errors';
import { prismaCode } from './prismaErrors';
import { recordActivity } from './activity';
import { canViewBug } from './permissionRepository';

/** Minimal duck type for the parts of the transaction client that reaches() uses. */
type TX = Pick<typeof prisma, 'bugDependency'>;

/**
 * Depth-first search: can `target` be reached from `start` following blocks edges?
 * Must run inside a transaction so the read is part of the same serializable unit.
 */
async function reaches(tx: TX, start: number, target: number): Promise<boolean> {
  const seen = new Set<number>();
  const stack = [start];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node === target) return true;
    if (seen.has(node)) continue;
    seen.add(node);
    const edges = await tx.bugDependency.findMany({ where: { blockerId: node } });
    for (const e of edges) stack.push(e.blocksId);
  }
  return false;
}

export async function addDependency(blockerId: number, blocksId: number, actorEmail?: string) {
  if (blockerId === blocksId) throw new WorkflowError('a bug cannot depend on itself');
  const found = await prisma.bug.count({ where: { id: { in: [blockerId, blocksId] } } });
  if (found !== 2) throw new NotFoundError('bug not found');

  try {
    return await prisma.$transaction(
      async (tx) => {
        // The cycle check and insert run in one SERIALIZABLE transaction.
        // InnoDB converts all reads to locking reads (LOCK IN SHARE MODE), so two
        // concurrent opposing transactions (A->B and B->A) will deadlock; MySQL
        // rolls back one of them and Prisma surfaces error P2034. The caller receives
        // a ConflictError telling them to retry. This replaces the former TOCTOU gap
        // documented in M4-concurrency-revision.
        if (await reaches(tx, blocksId, blockerId))
          throw new WorkflowError('dependency would create a cycle');
        const dep = await tx.bugDependency.create({ data: { blockerId, blocksId } });
        if (actorEmail) {
          await recordActivity(tx, blockerId, actorEmail, 'blocks', null, blocksId);
          await recordActivity(tx, blocksId, actorEmail, 'dependson', null, blockerId);
        }
        return dep;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (err) {
    if (err instanceof WorkflowError) throw err;
    if (prismaCode(err) === 'P2002') throw new ConflictError('dependency already exists');
    if (prismaCode(err) === 'P2034') throw new ConflictError('concurrent modification — please retry');
    throw err;
  }
}

export async function removeDependency(blockerId: number, blocksId: number, actorEmail?: string) {
  try {
    await prisma.$transaction(async (tx) => {
      await tx.bugDependency.delete({
        where: { blockerId_blocksId: { blockerId, blocksId } },
      });
      if (actorEmail) {
        await recordActivity(tx, blockerId, actorEmail, 'blocks', blocksId, null);
        await recordActivity(tx, blocksId, actorEmail, 'dependson', blockerId, null);
      }
    });
  } catch (err) {
    if (prismaCode(err) === 'P2025') throw new NotFoundError('dependency not found');
    throw err;
  }
}

export async function getDependencies(bugId: number, viewerUserId?: number) {
  const [blocks, dependsOn] = await Promise.all([
    prisma.bugDependency.findMany({ where: { blockerId: bugId }, orderBy: { blocksId: 'asc' } }),
    prisma.bugDependency.findMany({ where: { blocksId: bugId }, orderBy: { blockerId: 'asc' } }),
  ]);
  // A restricted bug id must not leak through a visible bug's dependency
  // listing; the viewer sees only endpoints they may see themselves.
  const filterVisible = async (ids: number[]) => {
    if (viewerUserId === undefined) return ids;
    const visible = await Promise.all(ids.map((id) => canViewBug(id, viewerUserId)));
    return ids.filter((_, i) => visible[i]);
  };
  return {
    blocks: await filterVisible(blocks.map((d) => d.blocksId)),
    dependsOn: await filterVisible(dependsOn.map((d) => d.blockerId)),
  };
}
