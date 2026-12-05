import { loadMap, lookupMap, type WriterContext } from './context';

export interface RelationsInput {
  dependencies: { blocked: number; dependson: number }[];
  duplicates: { dupe_of: number; dupe: number }[];
}

export interface SeeAlsoInput {
  /** bug_see_also rows mapped by transform/seeAlso.ts mapSeeAlso (source bug ids). */
  rows: { bugId: number; url: string }[];
}

/**
 * Writes BugSeeAlso rows for mapped bug_see_also rows. Bug ids are resolved
 * through the 'bug' ImportMap; unmapped bugs are skipped with ORPHAN_ROW.
 * URLs are stored verbatim (the importer does not normalize them) and the write
 * uses skipDuplicates so a re-run adds nothing.
 */
export async function writeSeeAlso(ctx: WriterContext, input: SeeAlsoInput): Promise<void> {
  const { prisma, report } = ctx;
  if (input.rows.length === 0) return;
  const map = await loadMap(prisma, 'bug');
  const data: { bugId: number; url: string }[] = [];
  for (const r of input.rows) {
    const bugId = map.get(r.bugId);
    if (bugId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'seeAlso',
        sourceId: r.bugId,
        message: `see-also row references a bug that was not imported`,
      });
      report.skipped('seeAlso');
      continue;
    }
    data.push({ bugId, url: r.url });
  }
  if (data.length === 0) return;
  const { count } = await prisma.bugSeeAlso.createMany({ data, skipDuplicates: true });
  if (count > 0) report.written('seeAlso', count);
  else report.skipped('seeAlso', data.length);
}

export async function writeRelations(ctx: WriterContext, input: RelationsInput): Promise<void> {
  const { prisma, report } = ctx;
  const imported = async (id: number) => (await lookupMap(prisma, 'bug', id)) !== null;
  const orphan = (entity: string, sourceId: number) =>
    report.warn({
      code: 'ORPHAN_ROW',
      entity,
      sourceId,
      message: `${entity} row references a bug that was not imported`,
    });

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
