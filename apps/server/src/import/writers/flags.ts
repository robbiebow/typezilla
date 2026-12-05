import { mapFlag, mapFlagType, type FlagRow, type FlagTypeRow } from '../transform/flag';
import { lookupMap, recordMap, type WriterContext } from './context';

export interface FlagsInput {
  flagTypes: FlagTypeRow[];
  flags: FlagRow[];
  lookups: { userEmail(id: number): string | null };
  /** Source-id inclusion/exclusion rows, written once the flag types are mapped. */
  targets?: FlagTargetsInput;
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

  if (input.targets) await writeFlagTargets(ctx, input.targets);

  for (const row of input.flags) {
    if ((await lookupMap(prisma, 'flag', row.id)) !== null) {
      report.skipped('flag');
      continue;
    }
    const f = mapFlag(row, input.lookups);
    const flagTypeId = await lookupMap(prisma, 'flagtype', row.type_id);
    const bugOk = (await lookupMap(prisma, 'bug', row.bug_id)) !== null;
    const attOk =
      f.attachmentId === null || (await lookupMap(prisma, 'attachment', f.attachmentId)) !== null;
    if (flagTypeId === null || !bugOk || !attOk) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'flag',
        sourceId: row.id,
        message: `Flag ${row.id} references a flag type, bug or attachment that was not imported`,
      });
      continue;
    }
    await prisma.$transaction(async (tx) => {
      await tx.flag.create({
        data: {
          id: f.id,
          flagTypeId,
          bugId: f.bugId,
          attachmentId: f.attachmentId,
          status: f.status,
          setterEmail: f.setterEmail as string,
          requesteeEmail: f.requesteeEmail,
          createdAt: f.createdAt,
          updatedAt: f.updatedAt,
        },
      });
      await recordMap(tx, 'flag', f.id, f.id);
    });
    report.written('flag');
  }
}

export interface FlagTargetsInput {
  inclusions: { flagTypeId: number; target: string }[];
  exclusions: { flagTypeId: number; target: string }[];
}

/** Creates FlagInclusion/FlagExclusion rows; the source flag type id resolves through the 'flagtype' ImportMap. */
export async function writeFlagTargets(ctx: WriterContext, input: FlagTargetsInput): Promise<void> {
  const { prisma, report } = ctx;
  const lists = [
    ['flagInclusion', input.inclusions],
    ['flagExclusion', input.exclusions],
  ] as const;
  for (const [entity, rows] of lists) {
    if (rows.length === 0) continue;
    const data: { flagTypeId: number; target: string }[] = [];
    for (const row of rows) {
      const flagTypeId = await lookupMap(prisma, 'flagtype', row.flagTypeId);
      if (flagTypeId === null) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity,
          sourceId: row.flagTypeId,
          message: `${entity} for flag type ${row.flagTypeId} references a flag type that was not imported`,
        });
        continue;
      }
      data.push({ flagTypeId, target: row.target });
    }
    const { count } = await prisma[entity].createMany({ data, skipDuplicates: true });
    report.written(entity, count);
    report.skipped(entity, data.length - count);
  }
}
