import { Prisma } from '../generated/prisma/client';
import { canEditBug } from '@typezilla/shared';
import { prisma } from '../db';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
  WorkflowError,
} from '../errors';
import { prismaCode } from './prismaErrors';
import { recordActivity } from './activity';
import { canViewBug, getProductControls, getUserGroupIds } from './permissionRepository';

/** Minimal duck type for the parts of the transaction client that reaches() uses. */
type TX = Pick<typeof prisma, 'bugDependency'>;

/** Depth-first search: can `target` be reached from `start` following blocks edges?
 * Must run inside a transaction so the read is part of the same serializable unit.
 * Exported so creation-time dependency edges reuse the same cycle guard. */
export async function wouldCreateCycle(tx: TX, start: number, target: number): Promise<boolean> {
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

/**
 * Writes a new bug's dependency edges inside the caller's create transaction
 * (see-also pattern): the related bugs are locked in ascending id order
 * (deterministic, so no deadlocks), an invisible or missing target is a 404
 * (existence never leaks), a target the actor cannot edit is a 403, and each
 * related bug records one `blocks`/`dependson` activity row — all atomically
 * with the bug create, so a failing target rolls back the bug, its comment
 * and every edge together.
 *
 * Each list is deduplicated first (first occurrence wins, the Bugzilla
 * ValidateDependencies rule): a repeated id is one edge and one activity row,
 * not a second INSERT into the unique (blockerId, blocksId) pair. An id
 * present in both lists is a dependency loop — the dependsOn edges are
 * written first, so the blocks cycle check below raises it.
 */
export async function applyCreateDependencies(
  tx: Pick<typeof prisma, 'bug' | 'bugDependency' | 'bugActivity' | '$queryRaw'>,
  bugId: number,
  dependsOn: number[],
  blocks: number[],
  actor: { userId?: number; email: string },
): Promise<void> {
  const uniqueDependsOn = [...new Set(dependsOn)];
  const uniqueBlocks = [...new Set(blocks)];
  const related = [...new Set([...uniqueDependsOn, ...uniqueBlocks])];
  if (related.length === 0) return;
  const rows = new Map<number, { id: number; productId: number }>();
  for (const id of [...related].sort((a, b) => a - b)) {
    await tx.$queryRaw`SELECT id FROM Bug WHERE id = ${id} FOR UPDATE`;
    const row = await tx.bug.findUnique({ where: { id }, select: { id: true, productId: true } });
    // A target the actor cannot see is an indistinguishable 404.
    if (!row || (actor.userId !== undefined && !(await canViewBug(row.id, actor.userId))))
      throw new NotFoundError('bug not found');
    rows.set(id, row);
  }
  // The edge modifies each related bug, so the actor needs edit permission
  // on every one of them (the see-also create rule).
  if (actor.userId !== undefined) {
    const groupIds = await getUserGroupIds(actor.userId);
    for (const { productId } of rows.values()) {
      const controls = await getProductControls(productId);
      if (!canEditBug(groupIds, controls)) throw new ForbiddenError('not allowed to edit this bug');
    }
  }
  for (const blockerId of uniqueDependsOn) {
    if (await wouldCreateCycle(tx, bugId, blockerId))
      throw new WorkflowError('dependency would create a cycle');
    await tx.bugDependency.create({ data: { blockerId, blocksId: bugId } });
    await recordActivity(tx, blockerId, actor.email, 'blocks', null, bugId);
  }
  for (const blockedId of uniqueBlocks) {
    if (await wouldCreateCycle(tx, blockedId, bugId))
      throw new WorkflowError('dependency would create a cycle');
    await tx.bugDependency.create({ data: { blockerId: bugId, blocksId: blockedId } });
    await recordActivity(tx, blockedId, actor.email, 'dependson', null, bugId);
  }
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
        if (await wouldCreateCycle(tx, blocksId, blockerId))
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
    if (prismaCode(err) === 'P2034')
      throw new ConflictError('concurrent modification — please retry');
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

export interface DependencyTreeNode {
  id: number;
  summary: string;
  status: string;
  resolution: string | null;
  children: DependencyTreeNode[];
}

export interface DependencyTree {
  bugId: number;
  maxdepth: number;
  realdepth: number;
  hideResolved: boolean;
  dependsOn: DependencyTreeNode;
  blocked: DependencyTreeNode;
}

export interface DependencyTreeOptions {
  maxdepth?: number;
  hideResolved?: boolean;
  /** Per-direction visible-node budget; exceeding it aborts with ValidationError. */
  maxNodes?: number;
  viewerUserId?: number;
  viewerEmail?: string;
}

/**
 * Upper bound on visible bugs in one direction tree (dependsOn or blocked).
 * Shares the 2,000-bug semantics of the dependency graph guard
 * (`MAX_GRAPH_BUGS` in dependencyGraph.ts): the traversal stops and the route
 * answers the standard 400 envelope instead of issuing unbounded queries.
 */
export const MAX_TREE_BUGS = 2000;

/** Statuses treated as "resolved" for ordering and `hide_resolved` filtering. */
const RESOLVED_STATUSES = new Set(['RESOLVED', 'VERIFIED', 'CLOSED']);

const TREE_BUG_SELECT = { id: true, summary: true, status: true, resolution: true } as const;

type TreeBugRow = { id: number; summary: string; status: string; resolution: string | null };

function isOpen(row: TreeBugRow): boolean {
  return !RESOLVED_STATUSES.has(row.status);
}

function toNode(row: TreeBugRow): DependencyTreeNode {
  return {
    id: row.id,
    summary: row.summary,
    status: row.status,
    resolution: row.resolution,
    children: [],
  };
}

/**
 * Expands `node`'s children in one direction (dependsOn = blocker edges,
 * blocked = blocked-bug edges). Open children come first, then ascending id;
 * invisible and already-visited nodes are omitted and never traversed, so
 * corrupted cyclic data terminates and diamonds deduplicate. Each added node
 * consumes one slot of `budget` (the root consumes the first); the first node
 * past the limit aborts with ValidationError, so an oversized graph stops the
 * traversal there instead of running unbounded child/bug queries.
 */
async function expandNode(
  node: DependencyTreeNode,
  bugId: number,
  level: number,
  options: Required<Pick<DependencyTreeOptions, 'maxdepth' | 'hideResolved' | 'maxNodes'>> &
    Pick<DependencyTreeOptions, 'viewerUserId' | 'viewerEmail'> & {
      direction: 'dependsOn' | 'blocked';
    },
  seen: Set<number>,
  budget: { remaining: number },
): Promise<void> {
  if (options.maxdepth > 0 && level >= options.maxdepth + 1) return;
  const childIds =
    options.direction === 'dependsOn'
      ? (
          await prisma.bugDependency.findMany({
            where: { blocksId: bugId },
            select: { blockerId: true },
          })
        ).map((edge) => edge.blockerId)
      : (
          await prisma.bugDependency.findMany({
            where: { blockerId: bugId },
            select: { blocksId: true },
          })
        ).map((edge) => edge.blocksId);
  const rows = await prisma.bug.findMany({
    where: { id: { in: childIds } },
    select: TREE_BUG_SELECT,
  });
  const visible = await Promise.all(
    rows.map((row) => canViewBug(row.id, options.viewerUserId, options.viewerEmail)),
  );
  const candidates = rows
    .filter((row, i) => visible[i] && !seen.has(row.id))
    .sort((a, b) => Number(isOpen(b)) - Number(isOpen(a)) || a.id - b.id);
  for (const row of candidates) {
    // hide_resolved prunes whole resolved subtrees: a resolved child is neither
    // added nor traversed, so even open descendants behind it stay hidden
    // (Bugzilla collapses the branch instead of filtering it in place).
    if (options.hideResolved && !isOpen(row)) continue;
    budget.remaining -= 1;
    if (budget.remaining < 0)
      throw new ValidationError(`dependency tree exceeds the ${options.maxNodes}-bug limit`);
    const child = toNode(row);
    seen.add(row.id);
    node.children.push(child);
    await expandNode(child, row.id, level + 1, options, seen, budget);
  }
}

async function buildDirectionTree(
  rootRow: TreeBugRow,
  direction: 'dependsOn' | 'blocked',
  options: Required<Pick<DependencyTreeOptions, 'maxdepth' | 'hideResolved' | 'maxNodes'>> &
    Pick<DependencyTreeOptions, 'viewerUserId' | 'viewerEmail'>,
): Promise<DependencyTreeNode> {
  const seen = new Set<number>([rootRow.id]);
  const root = toNode(rootRow);
  // The root consumes the first node of the per-direction budget.
  const budget = { remaining: options.maxNodes - 1 };
  await expandNode(root, rootRow.id, 1, { ...options, direction }, seen, budget);
  return root;
}

/**
 * Both visibility-safe dependency trees rooted at `bugId`. Returns null when
 * the root is missing or invisible to the viewer (existence is never leaked).
 * `maxdepth` 0 means unlimited; `realdepth` is the deepest level reached, the
 * root counting as level 1. Each direction tree is bounded to `maxNodes`
 * (default `MAX_TREE_BUGS`) visible nodes; exceeding the budget aborts the
 * traversal with ValidationError.
 */
export async function getDependencyTree(
  bugId: number,
  options: DependencyTreeOptions = {},
): Promise<DependencyTree | null> {
  const {
    maxdepth = 0,
    hideResolved = false,
    maxNodes = MAX_TREE_BUGS,
    viewerUserId,
    viewerEmail,
  } = options;
  if (!(await canViewBug(bugId, viewerUserId, viewerEmail))) return null;
  const rootRow = await prisma.bug.findUnique({ where: { id: bugId }, select: TREE_BUG_SELECT });
  if (rootRow === null) return null;
  const controls = { maxdepth, hideResolved, maxNodes, viewerUserId, viewerEmail };
  const [dependsOn, blocked] = await Promise.all([
    buildDirectionTree(rootRow, 'dependsOn', controls),
    buildDirectionTree(rootRow, 'blocked', controls),
  ]);
  return {
    bugId,
    maxdepth,
    realdepth: Math.max(deepestLevel(dependsOn), deepestLevel(blocked)),
    hideResolved,
    dependsOn,
    blocked,
  };
}

function deepestLevel(node: DependencyTreeNode): number {
  return 1 + node.children.reduce((deepest, child) => Math.max(deepest, deepestLevel(child)), 0);
}

/**
 * Shared `maxdepth` / `hide_resolved` query normalization for the tree and
 * graph routes: invalid or absent maxdepth means unlimited (0), and only the
 * literal string `"1"` enables hide_resolved.
 */
export function parseTreeControls(query: { maxdepth?: string; hide_resolved?: string }): {
  maxdepth: number;
  hideResolved: boolean;
} {
  const parsed = query.maxdepth === undefined ? NaN : Number(query.maxdepth);
  return {
    maxdepth: Number.isInteger(parsed) && parsed > 0 ? parsed : 0,
    hideResolved: query.hide_resolved === '1',
  };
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
