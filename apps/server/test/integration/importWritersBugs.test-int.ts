/**
 * M2 task 23. Contract for src/import/writers/bugs.ts (see helpers/importWriters.ts for shared rules).
 * Prerequisites already imported: users are NOT required (emails come from lookups), but products,
 * components, versions, milestones and keywords must be in ImportMap/target (importTaxonomy).
 *
 *   writeBugBatch(ctx: WriterContext, input: {
 *     bugs: BugRow[];                      // the batch (source `bugs` rows)
 *     comments: CommentRow[];              // longdescs; the writer keeps those whose bug_id is in `bugs`
 *     cc: { bug_id, who }[];               // same filtering
 *     keywords: { bug_id, keywordid }[];   // same filtering; keywordid mapped via ImportMap 'keyword'
 *     activity: ActivityRow[];             // bugs_activity; same filtering
 *     lookups: { userEmail(id): string | null; fieldName(id): string | undefined };
 *   }): Promise<{ written: number; skipped: number }>
 *   - The writer builds the mapBug lookups itself: productId/componentId from ImportMap, versionId and
 *     milestoneId by (target product, name) from the target tables.
 *   - Bugs already in ImportMap('bug') are skipped (skipped++), with ALL their child rows; the rest are
 *     written with PRESERVED ids (Bug.id = bug_id). Comments keep comment_id (the lowest per bug is the
 *     description: Bug has no description column, so it is just the first comment). Child rows: BugComment,
 *     BugCc (folded, de-duplicated), BugKeyword, BugActivity (mapActivity; warnings go to ctx.report).
 *   - ImportMap rows: 'bug' (id = id) and 'comment' (id = id).
 *   - Everything for the batch (bugs, children, ImportMap rows) is ONE prisma.$transaction: any failure
 *     rejects and leaves nothing behind. Report: written/skipped for 'bug', written for 'comment', 'cc',
 *     'bugKeyword', 'activity'.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import {
  bugBatch,
  importBugs,
  importTaxonomy,
  newCtx,
  readSource,
  warningCodes,
  writer,
  type Source,
} from '../helpers/importWriters';

let s: Source;
beforeAll(async () => {
  s = await readSource();
});

const bugRow = (id: number) => s.bugs!.find((b) => b.bug_id === id)!;
const run = async (ctx = newCtx(), bugs = s.bugs!) => {
  await importTaxonomy(ctx, s);
  const { writeBugBatch } = await writer('bugs');
  return writeBugBatch(ctx, bugBatch(s, bugs));
};
const counts = () =>
  Promise.all([
    prisma.bug.count(),
    prisma.bugComment.count(),
    prisma.bugCc.count(),
    prisma.bugKeyword.count(),
    prisma.bugActivity.count(),
    prisma.importMap.count({ where: { entity: { in: ['bug', 'comment'] } } }),
  ]);

describe('writeBugBatch: bugs (task 23)', () => {
  it('writes every bug with its preserved id', async () => {
    await run();

    expect((await prisma.bug.findMany({ orderBy: { id: 'asc' } })).map((b) => b.id)).toEqual([
      1, 2, 3, 4,
    ]);
  });

  it('returns the written and skipped counts', async () => {
    expect(await run()).toEqual({ written: 4, skipped: 0 });
  });

  it('maps NEW to CONFIRMED and ASSIGNED to IN_PROGRESS', async () => {
    await run();

    expect((await prisma.bug.findUnique({ where: { id: 1 } }))!.status).toBe('CONFIRMED');
    expect((await prisma.bug.findUnique({ where: { id: 2 } }))!.status).toBe('IN_PROGRESS');
  });

  it('maps the unknown resolution LATER to WONTFIX and warns RESOLUTION_MAPPED', async () => {
    const ctx = newCtx();

    await run(ctx);

    expect((await prisma.bug.findUnique({ where: { id: 2 } }))!.resolution).toBe('WONTFIX');
    expect(warningCodes(ctx)).toContain('RESOLUTION_MAPPED');
  });

  it('writes the optional fields of a fully populated bug', async () => {
    await run();

    const bug = await prisma.bug.findUnique({
      where: { id: 3 },
      include: { targetMilestone: true, version: true },
    });
    expect(bug).toMatchObject({
      status: 'RESOLVED',
      resolution: 'FIXED',
      alias: 'bug-three',
      whiteboard: 'wb',
      everconfirmed: true,
      assigneeEmail: 'bob@example.com',
      qaContactEmail: 'dave@example.com',
      reporterEmail: 'alice@example.com',
      hardware: 'Mac',
      os: 'Windows',
      severity: 'critical',
      priority: 'P1',
    });
    expect(bug!.targetMilestone!.name).toBe('M1');
    expect(bug!.version.name).toBe('2.0');
    expect(bug!.deadline!.getUTCMonth()).toBe(5);
  });

  it('leaves optional fields empty for a minimal bug', async () => {
    await run();

    const bug = await prisma.bug.findUnique({ where: { id: 1 } });
    expect(bug).toMatchObject({
      everconfirmed: false,
      alias: null,
      whiteboard: null,
      deadline: null,
      targetMilestoneId: null,
    });
  });

  it('places the bug in the mapped product and component', async () => {
    await run();

    const bug = await prisma.bug.findUnique({
      where: { id: 3 },
      include: { product: true, component: true },
    });
    expect([bug!.product.name, bug!.component.name]).toEqual(['Gadgets', 'Frame']);
  });

  it('keeps non-ASCII summaries and source timestamps', async () => {
    await run();

    const bug = await prisma.bug.findUnique({ where: { id: 1 } });
    expect(bug!.summary).toBe('Café crash on start');
    expect([bug!.createdAt.getUTCFullYear(), bug!.createdAt.getUTCMonth()]).toEqual([2020, 5]);
  });

  it('records bugs in ImportMap with source id = target id', async () => {
    await run();

    const rows = await prisma.importMap.findMany({
      where: { entity: 'bug' },
      orderBy: { sourceId: 'asc' },
    });
    expect(rows.map((r) => [r.sourceId, r.targetId])).toEqual([
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 4],
    ]);
  });

  it('reports the written bugs', async () => {
    const ctx = newCtx();

    await run(ctx);

    expect(ctx.report.build().entities.bug).toMatchObject({ written: 4, skipped: 0 });
  });
});

describe('writeBugBatch: children (task 23)', () => {
  it('writes comments with their preserved ids', async () => {
    await run();

    const comments = await prisma.bugComment.findMany({ orderBy: { id: 'asc' } });
    expect(comments.map((c) => [c.id, c.bugId])).toEqual([
      [1, 1],
      [2, 1],
      [3, 2],
      [4, 3],
      [5, 4],
      [6, 3],
    ]);
  });

  it('marks only the private source comment as private', async () => {
    await run();

    const priv = await prisma.bugComment.findMany({ where: { isPrivate: true } });
    expect(priv.map((c) => c.id)).toEqual([2]);
  });

  it('writes comment author emails folded and text verbatim', async () => {
    await run();

    const c = await prisma.bugComment.findUnique({ where: { id: 1 } });
    expect([c!.authorEmail, c!.text]).toEqual(['bob@example.com', 'description of bug 1']);
  });

  it('writes no extra description comment: the lowest comment id is the description', async () => {
    await run();

    expect(await prisma.bugComment.count({ where: { bugId: 3 } })).toBe(2);
  });

  it('records comments in ImportMap', async () => {
    await run();

    expect(await prisma.importMap.count({ where: { entity: 'comment' } })).toBe(6);
  });

  it('writes CCs as folded emails and collapses case-duplicate users', async () => {
    await run();

    const ccs = await prisma.bugCc.findMany({ where: { bugId: 1 }, orderBy: { email: 'asc' } });
    expect(ccs.map((c) => c.email)).toEqual(['bob@example.com', 'dave@example.com']);
  });

  it('writes BugKeyword rows mapped to the target keywords', async () => {
    await run();

    const rows = await prisma.bugKeyword.findMany({
      where: { bugId: 3 },
      include: { keyword: true },
    });
    expect(rows.map((r) => r.keyword.name).sort()).toEqual(['crash', 'regression']);
  });

  it('writes activity with mapped field names and null for empty values', async () => {
    await run();

    const rows = await prisma.bugActivity.findMany({
      where: { bugId: 1 },
      orderBy: { createdAt: 'asc' },
    });
    expect(rows.map((r) => [r.field, r.oldValue, r.newValue, r.actorEmail])).toEqual([
      ['status', 'UNCONFIRMED', 'NEW', 'bob@example.com'],
      ['flag:blocking', null, '+', 'alice@example.com'],
      ['cf_foo', null, 'bar', 'alice@example.com'],
      ['cf_team', 'A', 'B', 'alice@example.com'],
    ]);
  });

  it('folds email-valued activity fields', async () => {
    await run();

    const row = await prisma.bugActivity.findFirst({ where: { bugId: 3, field: 'assigneeEmail' } });
    expect([row!.oldValue, row!.newValue]).toEqual(['alice@example.com', 'bob@example.com']);
  });

  it('carries the attachment id on attachment activity', async () => {
    await run();

    const row = await prisma.bugActivity.findFirst({
      where: { bugId: 3, field: 'attachment.isobsolete' },
    });
    expect(row!.attachId).toBe(2);
  });

  it('warns UNKNOWN_ACTIVITY_FIELD for an unmapped field and keeps it verbatim', async () => {
    const ctx = newCtx();

    await run(ctx);

    expect(warningCodes(ctx)).toContain('UNKNOWN_ACTIVITY_FIELD');
    expect(await prisma.bugActivity.count({ where: { field: 'cf_foo' } })).toBe(1);
  });

  it('only writes the children of the bugs in the batch', async () => {
    await run(newCtx(), [bugRow(1)]);

    expect((await prisma.bugComment.findMany()).map((c) => c.bugId)).toEqual([1, 1]);
    expect(await prisma.bugCc.count({ where: { bugId: 3 } })).toBe(0);
    expect(await prisma.bugActivity.count({ where: { bugId: 3 } })).toBe(0);
  });

  it('reports written children per entity', async () => {
    const ctx = newCtx();

    await run(ctx);

    const { entities } = ctx.report.build();
    expect([
      entities.comment!.written,
      entities.cc!.written,
      entities.bugKeyword!.written,
      entities.activity!.written,
    ]).toEqual([6, 3, 3, 7]);
  });
});

describe('writeBugBatch: atomicity and idempotence (task 23)', () => {
  // Both tests first import bug 1 successfully (proves the writer exists and works), then require a failing
  // batch to leave the database exactly as it was.
  it('rolls back the whole batch, including ImportMap rows, when a later bug cannot be written', async () => {
    await run(newCtx(), [bugRow(1)]);
    const before = await counts();
    const bad = { ...bugRow(3), bug_id: 50, product_id: 999 };
    const { writeBugBatch } = await writer('bugs');

    await expect(
      writeBugBatch(newCtx(), bugBatch(s, [bugRow(2), bugRow(3), bad])),
    ).rejects.toThrow();

    expect(await counts()).toEqual(before);
    expect(await prisma.bug.findUnique({ where: { id: 2 } })).toBeNull();
  });

  it('rolls back the whole batch when a child row fails (activity actor unknown)', async () => {
    await run(newCtx(), [bugRow(1)]);
    const before = await counts();
    const { writeBugBatch } = await writer('bugs');
    const input = bugBatch(s, [bugRow(3), bugRow(4)]);
    input.activity = [
      ...s.bugs_activity!,
      { ...s.bugs_activity![0]!, id: 77, bug_id: 4, who: 999 },
    ];

    await expect(writeBugBatch(newCtx(), input)).rejects.toThrow();

    expect(await counts()).toEqual(before);
    expect(await prisma.bug.findUnique({ where: { id: 3 } })).toBeNull();
  });

  it('a second call skips already-mapped bugs and writes nothing', async () => {
    await run();
    const before = await counts();
    const second = newCtx();

    const result = await importBugs(second, s);

    expect(result).toEqual({ written: 0, skipped: 4 });
    expect(await counts()).toEqual(before);
    expect(second.report.build().entities.bug).toMatchObject({ written: 0, skipped: 4 });
  });

  it('writes only the unmapped bugs when part of the batch is already imported', async () => {
    await run(newCtx(), [bugRow(1), bugRow(2)]);

    const result = await importBugs(newCtx(), s);

    expect(result).toEqual({ written: 2, skipped: 2 });
    expect(await prisma.bugComment.count({ where: { bugId: 1 } })).toBe(2);
  });
});
