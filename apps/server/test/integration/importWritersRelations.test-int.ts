/**
 * M2 task 25. Contracts (see helpers/importWriters.ts for shared rules). Bugs (and attachments, for flags
 * on attachments) must already be imported.
 *
 * src/import/writers/flags.ts
 *   writeFlags(ctx: WriterContext, input: {
 *     flagTypes: FlagTypeRow[];                   // source `flagtypes`
 *     flags: FlagRow[];                           // source `flags`
 *     lookups: { userEmail(id: number): string | null };
 *   }): Promise<void>
 *   - Flag types by NAME (mapFlagType); an existing target type of that name is reused. ImportMap 'flagtype'.
 *   - Flags with PRESERVED ids (Flag.id = flags.id) via mapFlag, flagTypeId mapped through ImportMap,
 *     attachmentId = attach_id (attachment ids are preserved). ImportMap 'flag'. A flag in ImportMap is
 *     skipped. A flag whose bug (or attachment) is not imported -> ORPHAN_ROW warning
 *     { entity: 'flag', sourceId: flags.id }, no row.
 *
 * src/import/writers/relations.ts
 *   writeRelations(ctx: WriterContext, input: {
 *     dependencies: { blocked, dependson }[];
 *     duplicates: { dupe_of, dupe }[];
 *   }): Promise<void>
 *   - One BugDependency row per dependency (a single row serves both directions: it is read as
 *     `blocks` from the blocker and `blockedBy` from the blocked bug): blockerId = dependson,
 *     blocksId = blocked (as dependencyRepository.addDependency(blockerId, blocksId)).
 *   - duplicates: sets Bug.duplicateOfId = dupe_of on bug `dupe`.
 *   - A row whose bugs are not both imported ('bug' ImportMap) -> ORPHAN_ROW warning
 *     { entity: 'dependency', sourceId: blocked } / { entity: 'duplicate', sourceId: dupe }, no row.
 *   - Idempotent: a dependency already present, or a duplicate already set, is skipped
 *     (report.skipped) and never duplicated or an error.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import {
  importAttachments,
  importThroughBugs,
  newCtx,
  readSource,
  warningCodes,
  writer,
  type Ctx,
  type Source,
} from '../helpers/importWriters';

let s: Source;
beforeAll(async () => {
  s = await readSource();
});

const prepare = async () => {
  const ctx = newCtx();
  await importThroughBugs(ctx, s);
  await importAttachments(ctx, s);
};
const flagInput = (over: Record<string, unknown> = {}) => ({
  flagTypes: s.flagtypes!,
  flags: s.flags!,
  lookups: { userEmail: s.userEmail },
  ...over,
});
const doFlags = async (ctx: Ctx = newCtx(), over: Record<string, unknown> = {}) => {
  const { writeFlags } = await writer('flags');
  await writeFlags(ctx, flagInput(over));
  return ctx;
};
const doRelations = async (ctx: Ctx = newCtx(), over: Record<string, unknown> = {}) => {
  const { writeRelations } = await writer('relations');
  await writeRelations(ctx, { dependencies: s.dependencies!, duplicates: s.duplicates!, ...over });
  return ctx;
};
const warningsOf = (ctx: Ctx, code: string) =>
  ctx.report.build().warnings.filter((w) => w.code === code);

describe('writeFlags: flag types (task 25)', () => {
  it('creates flag types by name with target booleans from target_type', async () => {
    await prepare();

    await doFlags();

    const review = await prisma.flagType.findUnique({ where: { name: 'review' } });
    const blocking = await prisma.flagType.findUnique({ where: { name: 'blocking' } });
    expect(review).toMatchObject({
      targetAttachments: true,
      targetBugs: false,
      isRequestable: true,
      isMultiplicable: true,
    });
    expect(blocking).toMatchObject({
      targetAttachments: false,
      targetBugs: true,
      isRequestable: false,
    });
  });

  it('records flag types in ImportMap', async () => {
    await prepare();

    await doFlags();

    const blocking = await prisma.flagType.findUnique({ where: { name: 'blocking' } });
    const m = await prisma.importMap.findUnique({
      where: { entity_sourceId: { entity: 'flagtype', sourceId: 2 } },
    });
    expect(m!.targetId).toBe(blocking!.id);
  });

  it('reuses an existing flag type of the same name', async () => {
    await prepare();
    const existing = await prisma.flagType.create({ data: { name: 'blocking' } });

    await doFlags();

    expect(await prisma.flagType.count({ where: { name: 'blocking' } })).toBe(1);
    expect((await prisma.flag.findUnique({ where: { id: 1 } }))!.flagTypeId).toBe(existing.id);
  });
});

describe('writeFlags: flags (task 25)', () => {
  it('writes flags with their preserved ids and mapped type ids', async () => {
    await prepare();

    await doFlags();

    const flags = await prisma.flag.findMany({
      orderBy: { id: 'asc' },
      include: { flagType: true },
    });
    expect(flags.map((f) => [f.id, f.flagType.name, f.bugId, f.attachmentId, f.status])).toEqual([
      [1, 'blocking', 1, null, '+'],
      [2, 'review', 3, 2, '?'],
    ]);
  });

  it('writes setter and requestee emails folded', async () => {
    await prepare();

    await doFlags();

    const f = await prisma.flag.findUnique({ where: { id: 2 } });
    expect([f!.setterEmail, f!.requesteeEmail]).toEqual(['bob@example.com', 'dave@example.com']);
  });

  it('records flags in ImportMap and the report', async () => {
    await prepare();

    const ctx = await doFlags();

    expect(await prisma.importMap.count({ where: { entity: 'flag' } })).toBe(2);
    expect(ctx.report.build().entities.flag!.written).toBe(2);
  });

  it('second call writes nothing and does not duplicate', async () => {
    await prepare();
    await doFlags();

    const second = await doFlags();

    expect(await prisma.flag.count()).toBe(2);
    expect(await prisma.flagType.count()).toBe(2);
    expect(second.report.build().entities.flag).toMatchObject({ written: 0, skipped: 2 });
  });

  it('warns ORPHAN_ROW and writes no row for a flag on a bug that was not imported', async () => {
    await prepare();
    const orphan = { ...s.flags![0]!, id: 9, bug_id: 99 };

    const ctx = await doFlags(newCtx(), { flags: [orphan] });

    expect(await prisma.flag.count()).toBe(0);
    expect(warningsOf(ctx, 'ORPHAN_ROW')).toMatchObject([{ entity: 'flag', sourceId: 9 }]);
  });
});

describe('writeRelations: dependencies (task 25)', () => {
  it('writes one BugDependency per valid dependency, blocker = dependson', async () => {
    await prepare();

    await doRelations();

    const rows = await prisma.bugDependency.findMany();
    expect(rows).toEqual([{ blockerId: 1, blocksId: 2 }]);
  });

  it('is readable from both directions through the bug relations', async () => {
    await prepare();

    await doRelations();

    const blocker = await prisma.bug.findUnique({
      where: { id: 1 },
      include: { blocks: true, blockedBy: true },
    });
    const blocked = await prisma.bug.findUnique({
      where: { id: 2 },
      include: { blocks: true, blockedBy: true },
    });
    expect(blocker!.blocks.map((d) => d.blocksId)).toEqual([2]);
    expect(blocked!.blockedBy.map((d) => d.blockerId)).toEqual([1]);
  });

  it('warns ORPHAN_ROW and writes no row for a dependency on a missing bug', async () => {
    await prepare();

    const ctx = await doRelations();

    expect(warningsOf(ctx, 'ORPHAN_ROW')).toContainEqual(
      expect.objectContaining({ entity: 'dependency', sourceId: 2 }),
    );
    expect(await prisma.bugDependency.count()).toBe(1);
  });

  it('second call does not duplicate or fail', async () => {
    await prepare();
    await doRelations();

    const second = await doRelations();

    expect(await prisma.bugDependency.count()).toBe(1);
    expect(second.report.build().entities.dependency!.written).toBe(0);
  });
});

describe('writeRelations: duplicates (task 25)', () => {
  it('sets duplicateOfId on the duplicate bug', async () => {
    await prepare();

    await doRelations();

    expect((await prisma.bug.findUnique({ where: { id: 4 } }))!.duplicateOfId).toBe(3);
  });

  it('warns ORPHAN_ROW and sets nothing for a duplicate of a missing bug', async () => {
    await prepare();

    const ctx = await doRelations();

    expect(warningsOf(ctx, 'ORPHAN_ROW')).toContainEqual(
      expect.objectContaining({ entity: 'duplicate', sourceId: 2 }),
    );
    expect((await prisma.bug.findUnique({ where: { id: 2 } }))!.duplicateOfId).toBeNull();
  });

  it('reports the orphans as warnings of the ORPHAN_ROW code only', async () => {
    await prepare();

    const ctx = await doRelations();

    expect(warningCodes(ctx).filter((c) => c === 'ORPHAN_ROW')).toHaveLength(2);
  });

  it('second call keeps the duplicate link and reports nothing written', async () => {
    await prepare();
    await doRelations();

    const second = await doRelations();

    expect((await prisma.bug.findUnique({ where: { id: 4 } }))!.duplicateOfId).toBe(3);
    expect(second.report.build().entities.duplicate!.written).toBe(0);
  });
});
