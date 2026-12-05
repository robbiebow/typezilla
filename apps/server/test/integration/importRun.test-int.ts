/**
 * M2 tasks 30-34: runImport against the loaded Bugzilla fixture (real MysqlSourceReader, real target DB).
 * API contract: see helpers/importRun.ts (runImport / PreflightError / ImportStageError).
 *
 * Task 32 failure injection: no hook inside runImport. The test wraps the source (helpers/fakeSource.ts
 * `failingSource`) so that reading bug 3 from the source throws. With batchSize 2, bugs 1-2 are one committed
 * batch and the failure hits while the next batch is being collected: batch 1 stays, nothing of bug 3 or 4 is
 * written, runImport rejects with an ImportStageError (stage 'bugs'). This pins the batching design: a batch
 * is flushed as soon as it holds batchSize bugs, before the next bug is pulled from the source.
 *
 * Golden file: test/fixtures/bugzilla5/expected.json holds snapshotTarget() after a full import. Regenerate
 * with UPDATE_GOLDEN=1 and review the diff.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { listComments } from '../../src/repositories/commentRepository';
import { failingSource } from '../helpers/fakeSource';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';
import { runFixtureImport, snapshotTarget, tableCounts } from '../helpers/importRun';

const EXPECTED = fileURLToPath(new URL('../fixtures/bugzilla5/expected.json', import.meta.url));

type Fixture = Awaited<ReturnType<typeof loadBugzillaFixture>>;
let fixture: Fixture;
beforeAll(async () => {
  fixture = await loadBugzillaFixture();
});
afterAll(async () => {
  await fixture.drop();
});

const fullImport = (over: Record<string, unknown> = {}) => runFixtureImport(fixture.config, over);
const userId = async (email: string) =>
  (await prisma.user.findUniqueOrThrow({ where: { email } })).id;

describe('task 30: dry-run', () => {
  it('writes zero rows: every table has the same count before and after', async () => {
    const before = await tableCounts();
    await fullImport({ dryRun: true });

    expect(await tableCounts()).toEqual(before);
  });

  it('creates no core groups and no ImportMap rows', async () => {
    await fullImport({ dryRun: true });

    expect([await prisma.group.count(), await prisma.importMap.count()]).toEqual([0, 0]);
  });

  it('reports dryRun=true', async () => {
    expect((await fullImport({ dryRun: true })).dryRun).toBe(true);
  });

  it('lists the number of rows that would be imported (read > 0) and written = 0 for every entity', async () => {
    const { entities } = await fullImport({ dryRun: true });

    expect(entities).toMatchObject({
      bug: { read: 4, written: 0 },
      comment: { read: 6, written: 0 },
      attachment: { read: 2, written: 0 },
      flag: { read: 2, written: 0 },
      user: { read: 5, written: 0 },
    });
    expect(Object.values(entities).every((e: any) => e.written === 0)).toBe(true);
  });

  it('has no preflight blockers for the fixture', async () => {
    expect((await fullImport({ dryRun: true })).preflight.failures).toEqual([]);
  });
});

describe('task 31: golden full import, row counts', () => {
  it('imports 4 bugs, 6 comments, 2 attachments, 2 flags and 2 flag types with preserved ids', async () => {
    await fullImport();

    expect({
      bugs: (await prisma.bug.findMany({ orderBy: { id: 'asc' } })).map((b) => b.id),
      comments: (await prisma.bugComment.findMany({ orderBy: { id: 'asc' } })).map((c) => c.id),
      attachments: (await prisma.attachment.findMany({ orderBy: { id: 'asc' } })).map((a) => a.id),
      flags: (await prisma.flag.findMany({ orderBy: { id: 'asc' } })).map((f) => f.id),
      flagTypes: await prisma.flagType.count(),
    }).toEqual({
      bugs: [1, 2, 3, 4],
      comments: [1, 2, 3, 4, 5, 6],
      attachments: [1, 2],
      flags: [1, 2],
      flagTypes: 2,
    });
  });

  it('folds users 2 and 5 into one account: 4 users', async () => {
    await fullImport();

    expect((await prisma.user.findMany({ orderBy: { email: 'asc' } })).map((u) => u.email)).toEqual(
      ['alice@example.com', 'bob@example.com', 'carol@example.com', 'dave@example.com'],
    );
  });

  it('imports 3 CCs (users 2 and 5 on bug 1 fold to one), 3 bug keywords and 7 activity rows', async () => {
    await fullImport();

    expect([
      await prisma.bugCc.count(),
      await prisma.bugKeyword.count(),
      await prisma.bugActivity.count(),
    ]).toEqual([3, 3, 7]);
  });

  it('imports the one non-orphan dependency', async () => {
    await fullImport();

    expect(await prisma.bugDependency.count()).toBe(1);
  });

  it('imports 2 saved searches, owned by the folded users alice and bob', async () => {
    await fullImport();
    const rows = await prisma.savedSearch.findMany({ include: { user: true } });

    expect(rows.map((r) => r.user.email).sort()).toEqual(['alice@example.com', 'bob@example.com']);
  });

  it('warns ORPHAN_ROW for the orphan dependency and duplicate rows', async () => {
    const report = await fullImport();

    expect(report.warningCounts.ORPHAN_ROW).toBeGreaterThanOrEqual(2);
  });

  it('reports every imported entity as written', async () => {
    const { entities } = await fullImport();

    expect(entities).toMatchObject({
      bug: { written: 4 },
      comment: { written: 6 },
      attachment: { written: 2 },
      flag: { written: 2 },
      user: { written: 4 },
    });
  });
});

describe('task 31: golden full import, spot checks', () => {
  it('bug 3: alias, whiteboard, deadline, milestone, everconfirmed, QA contact, status and resolution', async () => {
    await fullImport();
    const bug = await prisma.bug.findUniqueOrThrow({
      where: { id: 3 },
      include: { targetMilestone: true },
    });

    expect({
      alias: bug.alias,
      whiteboard: bug.whiteboard,
      deadline: bug.deadline?.toISOString().slice(0, 10),
      milestone: bug.targetMilestone?.name,
      everconfirmed: bug.everconfirmed,
      qa: bug.qaContactEmail,
      assignee: bug.assigneeEmail,
      status: bug.status,
      resolution: bug.resolution,
      summary: bug.summary,
    }).toEqual({
      alias: 'bug-three',
      whiteboard: 'wb',
      deadline: '2020-06-30',
      milestone: 'M1',
      everconfirmed: true,
      qa: 'dave@example.com',
      assignee: 'bob@example.com',
      status: 'RESOLVED',
      resolution: 'FIXED',
      summary: 'Frame cracks',
    });
  });

  it('bug 3 has the keywords regression and crash', async () => {
    await fullImport();
    const rows = await prisma.bugKeyword.findMany({
      where: { bugId: 3 },
      include: { keyword: true },
    });

    expect(rows.map((r) => r.keyword.name).sort()).toEqual(['crash', 'regression']);
  });

  it('bug 2: resolution LATER is mapped to WONTFIX, status ASSIGNED to IN_PROGRESS, with a RESOLUTION_MAPPED warning', async () => {
    const report = await fullImport();
    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: 2 } });

    expect([bug.status, bug.resolution]).toEqual(['IN_PROGRESS', 'WONTFIX']);
    expect(report.warningCounts.RESOLUTION_MAPPED).toBe(1);
  });

  it('bug 1: status NEW is mapped to CONFIRMED and the latin1-range summary is intact', async () => {
    await fullImport();
    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: 1 } });

    expect([bug.status, bug.summary]).toEqual(['CONFIRMED', 'Café crash on start']);
  });

  it('bug 4 is a duplicate of bug 3', async () => {
    await fullImport();

    expect((await prisma.bug.findUniqueOrThrow({ where: { id: 4 } })).duplicateOfId).toBe(3);
  });

  it('the dependency is readable from both sides: bug 1 blocks bug 2, bug 2 is blocked by bug 1', async () => {
    await fullImport();
    const one = await prisma.bug.findUniqueOrThrow({
      where: { id: 1 },
      include: { blocks: true, blockedBy: true },
    });
    const two = await prisma.bug.findUniqueOrThrow({
      where: { id: 2 },
      include: { blocks: true, blockedBy: true },
    });

    expect([one.blocks.map((d) => d.blocksId), two.blockedBy.map((d) => d.blockerId)]).toEqual([
      [2],
      [1],
    ]);
  });

  it('only comment 2 is private', async () => {
    await fullImport();
    const priv = await prisma.bugComment.findMany({ where: { isPrivate: true } });

    expect(priv.map((c) => c.id)).toEqual([2]);
  });

  it('attachment 2 keeps its bytes exactly, including the NUL bytes, and is obsolete', async () => {
    await fullImport();
    const a = await prisma.attachment.findUniqueOrThrow({ where: { id: 2 } });

    expect([Buffer.from(a.content).toString('hex'), a.size, a.isObsolete]).toEqual([
      '00ff80410a00c3a9fe',
      9,
      true,
    ]);
  });

  it('imports users as inactive when disabled and with an unusable password hash', async () => {
    await fullImport();
    const carol = await prisma.user.findUniqueOrThrow({ where: { email: 'carol@example.com' } });
    const alice = await prisma.user.findUniqueOrThrow({ where: { email: 'alice@example.com' } });

    expect([carol.isActive, alice.isActive, alice.passwordHash]).toEqual([
      false,
      true,
      '!imported',
    ]);
  });

  it('creates the core groups admin, editbugs and insider, and imports insidergroup as insider', async () => {
    await fullImport();
    const names = (await prisma.group.findMany()).map((g) => g.name).sort();

    expect(names).toEqual(['admin', 'editbugs', 'groupA', 'groupB', 'insider']);
  });

  it('bumps AUTO_INCREMENT: a new bug gets an id above 4, a new comment above 6', async () => {
    await fullImport();
    const one = await prisma.bug.findUniqueOrThrow({ where: { id: 1 } });
    const bug = await prisma.bug.create({
      data: {
        productId: one.productId,
        componentId: one.componentId,
        versionId: one.versionId,
        summary: 'new',
        status: 'UNCONFIRMED',
        reporterEmail: 'r@x.io',
      },
    });
    const comment = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'r@x.io', text: 't' },
    });

    expect([bug.id > 4, comment.id > 6]).toEqual([true, true]);
  });
});

describe('task 31: golden file', () => {
  it('matches test/fixtures/bugzilla5/expected.json (UPDATE_GOLDEN=1 regenerates it)', async () => {
    await fullImport();
    const actual = JSON.parse(JSON.stringify(await snapshotTarget()));

    if (process.env.UPDATE_GOLDEN === '1') {
      writeFileSync(EXPECTED, `${JSON.stringify(actual, null, 2)}\n`);
      return;
    }
    if (!existsSync(EXPECTED))
      throw new Error('expected.json is missing: run with UPDATE_GOLDEN=1 and review the diff');
    expect(actual).toEqual(JSON.parse(readFileSync(EXPECTED, 'utf8')));
  });
});

describe('task 33: mail guard and permissions', () => {
  it('sends no mail during a full import', async () => {
    clearSentMails();
    await fullImport();

    expect(getSentMails()).toHaveLength(0);
  });

  it('lets an insider (bob) see the private comment on bug 1', async () => {
    await fullImport();

    expect((await listComments(1, {}, await userId('bob@example.com'))).total).toBe(2);
  });

  it('hides the private comment from a non-member (alice)', async () => {
    await fullImport();

    expect((await listComments(1, {}, await userId('alice@example.com'))).total).toBe(1);
  });
});

describe('task 34: cf_* handling', () => {
  // M3: every cf_* column is imported (definitions or inference), so CF_FIELD_IGNORED stays only for
  // columns that are skipped. The fixture has none (cf_foo is inferred as TEXT from its values).
  it('no longer warns CF_FIELD_IGNORED: every cf_* column of the fixture is imported', async () => {
    const report = await fullImport();
    const warnings = report.warnings.filter((w: any) => w.code === 'CF_FIELD_IGNORED');

    expect(warnings).toEqual([]);
  });

  it('has no cf_* column in the Bug table and none on the imported bug row', async () => {
    await fullImport();
    const cols = await prisma.$queryRawUnsafe<{ c: string }[]>(
      `SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND COLUMN_NAME LIKE 'cf\\_%'`,
    );
    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: 1 } });

    expect([cols, Object.keys(bug).filter((k) => k.startsWith('cf_'))]).toEqual([[], []]);
  });
});

describe('task 32: idempotence and failure recovery', () => {
  it('a second full run writes 0 rows for every entity and skips the bugs, comments, attachments and flags', async () => {
    await fullImport();
    const second = await fullImport();

    expect(Object.values(second.entities).every((e: any) => e.written === 0)).toBe(true);
    expect(second.entities).toMatchObject({
      bug: { skipped: 4 },
      attachment: { skipped: 2 },
      flag: { skipped: 2 },
      user: { skipped: 5 },
    });
  });

  it('imports no votes: every bug has votesTotal 0 with no BugVote rows, preserving the SUM(count) invariant', async () => {
    await fullImport();

    expect(await prisma.bugVote.count()).toBe(0);
    const bugs = await prisma.bug.findMany({ select: { id: true, votesTotal: true } });
    expect(bugs).toHaveLength(4);
    for (const bug of bugs) {
      const usage = await prisma.bugVote.aggregate({
        where: { bugId: bug.id },
        _sum: { count: true },
      });
      expect(bug.votesTotal).toBe(usage._sum.count ?? 0);
      expect(bug.votesTotal).toBe(0);
    }
  });

  it('a second full run leaves the whole target state unchanged (no duplicate rows anywhere)', async () => {
    await fullImport();
    const before = await snapshotTarget();
    await fullImport();

    expect(await snapshotTarget()).toEqual(before);
  });

  it('a run that fails while reading bug 3 rejects with an ImportStageError for stage "bugs" carrying the partial report', async () => {
    const run = runFixtureImport(fixture.config, { batchSize: 2 }, (r) =>
      failingSource(r, 'bugs', (row) => row.bug_id === 3),
    );

    await expect(run).rejects.toMatchObject({
      name: 'ImportStageError',
      stage: 'bugs',
      report: { entities: { user: { written: 4 }, bug: { written: 2 } } },
    });
  });

  it('keeps the committed batch (bugs 1 and 2) and writes nothing of bugs 3 and 4 or later stages', async () => {
    await runFixtureImport(fixture.config, { batchSize: 2 }, (r) =>
      failingSource(r, 'bugs', (row) => row.bug_id === 3),
    ).catch(() => {});

    expect((await prisma.bug.findMany({ orderBy: { id: 'asc' } })).map((b) => b.id)).toEqual([
      1, 2,
    ]);
    expect([
      await prisma.attachment.count(),
      await prisma.flag.count(),
      await prisma.bugDependency.count(),
    ]).toEqual([0, 0, 0]);
  });

  it('keeps the comments of the committed batch together with its bugs', async () => {
    await runFixtureImport(fixture.config, { batchSize: 2 }, (r) =>
      failingSource(r, 'bugs', (row) => row.bug_id === 3),
    ).catch(() => {});

    expect((await prisma.bugComment.findMany({ orderBy: { id: 'asc' } })).map((c) => c.id)).toEqual(
      [1, 2, 3],
    );
  });

  it('a re-run without the fault completes: all 4 bugs, 6 comments, 2 attachments, no duplicates', async () => {
    await runFixtureImport(fixture.config, { batchSize: 2 }, (r) =>
      failingSource(r, 'bugs', (row) => row.bug_id === 3),
    ).catch(() => {});
    const rerun = await fullImport({ batchSize: 2 });

    expect(rerun.entities).toMatchObject({ bug: { written: 2, skipped: 2 } });
    expect([
      await prisma.bug.count(),
      await prisma.bugComment.count(),
      await prisma.attachment.count(),
    ]).toEqual([4, 6, 2]);
  });

  it('the recovered state equals the state of an uninterrupted run', async () => {
    await runFixtureImport(fixture.config, { batchSize: 2 }, (r) =>
      failingSource(r, 'bugs', (row) => row.bug_id === 3),
    ).catch(() => {});
    await fullImport({ batchSize: 2 });
    const recovered = await snapshotTarget();
    const { truncateAll } = await import('../helpers/db');
    await truncateAll();
    await fullImport({ batchSize: 2 });

    expect(recovered).toEqual(await snapshotTarget());
  });
});
