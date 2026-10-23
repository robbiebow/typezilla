import { prisma } from '../db';
import { ConflictError, NotFoundError, WorkflowError } from '../errors';
import { prismaCode } from './prismaErrors';

/**
 * WARNING (TOCTOU): the cycle check here and the later insert are NOT serialized.
 * Two concurrent addDependency calls (A->B and B->A) can both pass the check and
 * both insert, creating a cycle. Fix: wrap check + insert in a serializable
 * transaction, or lock the rows with SELECT ... FOR UPDATE. Deferred to a future
 * M4-concurrency-revision task.
 */
/** Depth-first search: can `target` be reached from `start` following blocks edges? */
async function reaches(start: number, target: number): Promise<boolean> {
  const seen = new Set<number>();
  const stack = [start];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node === target) return true;
    if (seen.has(node)) continue;
    seen.add(node);
    const edges = await prisma.bugDependency.findMany({ where: { blockerId: node } });
    for (const e of edges) stack.push(e.blocksId);
  }
  return false;
}

export async function addDependency(blockerId: number, blocksId: number) {
  if (blockerId === blocksId) throw new WorkflowError('a bug cannot depend on itself');
  const found = await prisma.bug.count({ where: { id: { in: [blockerId, blocksId] } } });
  if (found !== 2) throw new NotFoundError('bug not found');
  if (await reaches(blocksId, blockerId)) throw new WorkflowError('dependency would create a cycle');
  try {
    return await prisma.bugDependency.create({ data: { blockerId, blocksId } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('dependency already exists');
    throw err;
  }
}

export async function removeDependency(blockerId: number, blocksId: number) {
  try {
    await prisma.bugDependency.delete({
      where: { blockerId_blocksId: { blockerId, blocksId } },
    });
  } catch (err) {
    if (prismaCode(err) === 'P2025') throw new NotFoundError('dependency not found');
    throw err;
  }
}

export async function getDependencies(bugId: number) {
  const [blocks, dependsOn] = await Promise.all([
    prisma.bugDependency.findMany({ where: { blockerId: bugId }, orderBy: { blocksId: 'asc' } }),
    prisma.bugDependency.findMany({ where: { blocksId: bugId }, orderBy: { blockerId: 'asc' } }),
  ]);
  return { blocks: blocks.map((d) => d.blocksId), dependsOn: dependsOn.map((d) => d.blockerId) };
}
