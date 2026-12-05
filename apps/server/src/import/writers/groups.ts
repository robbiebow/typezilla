import { lookupMap, type WriterContext } from './context';

/** Creates GroupInheritance rows; source group ids resolve through the 'group' ImportMap. */
export async function writeGroupInheritance(
  ctx: WriterContext,
  input: { rows: { groupId: number; memberGroupId: number }[] },
): Promise<void> {
  const { prisma, report } = ctx;
  const data: { groupId: number; memberGroupId: number }[] = [];
  for (const row of input.rows) {
    const groupId = await lookupMap(prisma, 'group', row.groupId);
    const memberGroupId = await lookupMap(prisma, 'group', row.memberGroupId);
    if (groupId === null || memberGroupId === null) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'groupInheritance',
        sourceId: row.memberGroupId,
        message: `Group inheritance ${row.memberGroupId} -> ${row.groupId} references a group that was not imported`,
      });
      continue;
    }
    data.push({ groupId, memberGroupId });
  }
  if (input.rows.length === 0) return;
  const { count } = await prisma.groupInheritance.createMany({ data, skipDuplicates: true });
  report.written('groupInheritance', count);
  report.skipped('groupInheritance', data.length - count);
}
