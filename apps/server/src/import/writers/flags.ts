import { mapFlag, mapFlagType, type FlagRow, type FlagTypeRow } from '../transform/flag';
import { lookupMap, recordMap, type WriterContext } from './context';

export interface FlagsInput {
  flagTypes: FlagTypeRow[];
  flags: FlagRow[];
  lookups: { userEmail(id: number): string | null };
}

export async function writeFlags(ctx: WriterContext, input: FlagsInput): Promise<void> {
  const { prisma, report } = ctx;

  for (const row of input.flagTypes) {
    if ((await lookupMap(prisma, 'flagtype', row.id)) !== null) {
      report.skipped('flagtype');
      continue;
    }
    const { id: _id, ...data } = mapFlagType(row);
    const existing = await prisma.flagType.findUnique({ where: { name: data.name } });
    const type = existing ?? (await prisma.flagType.create({ data }));
    await recordMap(prisma, 'flagtype', row.id, type.id);
    if (existing) report.skipped('flagtype');
    else report.written('flagtype');
  }

  for (const row of input.flags) {
    if ((await lookupMap(prisma, 'flag', row.id)) !== null) {
      report.skipped('flag');
      continue;
    }
    const f = mapFlag(row, input.lookups);
    const flagTypeId = await lookupMap(prisma, 'flagtype', row.type_id);
    const bugOk = (await lookupMap(prisma, 'bug', row.bug_id)) !== null;
    const attOk = f.attachmentId === null || (await lookupMap(prisma, 'attachment', f.attachmentId)) !== null;
    if (flagTypeId === null || !bugOk || !attOk) {
      report.warn({
        code: 'ORPHAN_ROW', entity: 'flag', sourceId: row.id,
        message: `Flag ${row.id} references a flag type, bug or attachment that was not imported`,
      });
      continue;
    }
    await prisma.$transaction(async (tx) => {
      await tx.flag.create({
        data: {
          id: f.id, flagTypeId, bugId: f.bugId, attachmentId: f.attachmentId, status: f.status,
          setterEmail: f.setterEmail as string, requesteeEmail: f.requesteeEmail,
          createdAt: f.createdAt, updatedAt: f.updatedAt,
        },
      });
      await recordMap(tx, 'flag', f.id, f.id);
    });
    report.written('flag');
  }
}
