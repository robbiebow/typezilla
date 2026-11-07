import { lookupMap, type WriterContext } from './context';

export interface RelationsInput {
  dependencies: { blocked: number; dependson: number }[];
  duplicates: { dupe_of: number; dupe: number }[];
}

export async function writeRelations(ctx: WriterContext, input: RelationsInput): Promise<void> {
  const { prisma, report } = ctx;
  const imported = async (id: number) => (await lookupMap(prisma, 'bug', id)) !== null;
  const orphan = (entity: string, sourceId: number) =>
    report.warn({ code: 'ORPHAN_ROW', entity, sourceId, message: `${entity} row references a bug that was not imported` });

  for (const d of input.dependencies) {
    if (!(await imported(d.blocked)) || !(await imported(d.dependson))) {
      orphan('dependency', d.blocked);
      continue;
    }
    const { count } = await prisma.bugDependency.createMany({
      data: [{ blockerId: d.dependson, blocksId: d.blocked }],
      skipDuplicates: true,
    });
    if (count > 0) report.written('dependency');
    else report.skipped('dependency');
  }

  for (const d of input.duplicates) {
    if (!(await imported(d.dupe)) || !(await imported(d.dupe_of))) {
      orphan('duplicate', d.dupe);
      continue;
    }
    // Keep the source's modification time: @updatedAt would otherwise stamp the import time.
    const bug = await prisma.bug.findUnique({ where: { id: d.dupe }, select: { updatedAt: true } });
    const { count } = await prisma.bug.updateMany({
      where: { id: d.dupe, OR: [{ duplicateOfId: null }, { duplicateOfId: { not: d.dupe_of } }] },
      data: { duplicateOfId: d.dupe_of, updatedAt: bug?.updatedAt },
    });
    if (count > 0) report.written('duplicate');
    else report.skipped('duplicate');
  }
}
