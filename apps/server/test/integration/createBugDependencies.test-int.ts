/**
 * M3 gate security warning: createBug accepted dependsOn/blocks targets the
 * actor could not edit, and wrote the dependency edges without recording
 * related-bug activity (the imported Bugzilla data and addDependency both
 * record `blocks`/`dependson` rows on the related bug). Like the see-also
 * create path: lock the related bugs, require edit permission on each, and
 * record the related-bug activity in the same transaction — a denied or
 * failing target rolls the whole create back (no partial writes).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

/**
 * P1: the actor may enter and edit. P2: the actor may see and enter but may
 * NOT edit (an editBugs control exists that the actor's group lacks).
 */
async function fixture(suffix: string) {
  const p1 = await createTaxonomy(`${suffix}-p1`);
  const p2 = await createTaxonomy(`${suffix}-p2`);
  const editors = await createGroupRow(`${suffix}-editors`);
  const others = await createGroupRow(`${suffix}-others`);
  await setControl(p1.product.id, editors.id, { entry: true, editBugs: true });
  await setControl(p2.product.id, others.id, { editBugs: true });
  const actor = await createUser({ email: `${suffix}-actor@x.io` });
  await addToGroup(actor.id, editors.id);
  const { key } = await createApiKeyFor(actor);
  const inP2 = (summary: string) => insertBug(p2, { summary, reporterEmail: `${suffix}-r@x.io` });
  const bugA = await inP2(`${suffix} blocker A`);
  const bugB = await inP2(`${suffix} blocked B`);
  const headers = { authorization: `ApiKey ${key}` };
  return { p1, p2, actor, headers, bugA, bugB };
}

function createPayload(
  f: Awaited<ReturnType<typeof fixture>>,
  extra: Record<string, unknown> = {},
) {
  return {
    summary: `${f.p1.product.name} new bug`,
    productId: f.p1.product.id,
    componentId: f.p1.component.id,
    versionId: f.p1.version.id,
    reporterEmail: f.actor.email,
    ...extra,
  };
}

async function activityOf(bugId: number) {
  return prisma.bugActivity.findMany({
    where: { bugId },
    select: { field: true, oldValue: true, newValue: true },
    orderBy: { id: 'asc' },
  });
}

describe('createBug dependsOn/blocks with related-bug edit permission', () => {
  it('creates the edges and records related-bug activity for editable targets', async () => {
    const f = await fixture('dep-create-ok');
    // Editable targets: bugs in P1, whose edit group the actor belongs to.
    const bugA = await insertBug(f.p1, { summary: 'dep-create-ok blocker A' });
    const bugB = await insertBug(f.p1, { summary: 'dep-create-ok blocked B' });

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: f.headers,
      payload: createPayload(f, { dependsOn: [bugA.id], blocks: [bugB.id] }),
    });

    expect(res.statusCode).toBe(201);
    const newId = res.json().id as number;
    expect(
      await prisma.bugDependency.findUnique({
        where: { blockerId_blocksId: { blockerId: bugA.id, blocksId: newId } },
      }),
    ).not.toBeNull();
    expect(
      await prisma.bugDependency.findUnique({
        where: { blockerId_blocksId: { blockerId: newId, blocksId: bugB.id } },
      }),
    ).not.toBeNull();
    // The blocker records `blocks <newId>`; the blocked bug records `dependson <newId>`.
    expect(await activityOf(bugA.id)).toEqual([
      { field: 'blocks', oldValue: null, newValue: String(newId) },
    ]);
    expect(await activityOf(bugB.id)).toEqual([
      { field: 'dependson', oldValue: null, newValue: String(newId) },
    ]);
    // Creation is not a field change: the new bug itself gets no dependency rows.
    expect(
      await prisma.bugActivity.findMany({
        where: { bugId: newId, field: { in: ['blocks', 'dependson'] } },
      }),
    ).toEqual([]);
  });

  it('dedupes duplicate dependsOn ids: one edge, one activity row, no conflict', async () => {
    const f = await fixture('dep-create-dupe-deps');
    const bugA = await insertBug(f.p1, { summary: 'dep-create-dupe-deps blocker A' });

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: f.headers,
      payload: createPayload(f, { dependsOn: [bugA.id, bugA.id] }),
    });

    expect(res.statusCode).toBe(201);
    const newId = res.json().id as number;
    // Bugzilla collapses duplicate ids (ValidateDependencies) before writing:
    // a single edge and a single related-bug activity row, never a 409.
    expect(
      await prisma.bugDependency.count({
        where: { OR: [{ blockerId: bugA.id }, { blocksId: bugA.id }] },
      }),
    ).toBe(1);
    expect(
      await prisma.bugDependency.findUnique({
        where: { blockerId_blocksId: { blockerId: bugA.id, blocksId: newId } },
      }),
    ).not.toBeNull();
    expect(await activityOf(bugA.id)).toEqual([
      { field: 'blocks', oldValue: null, newValue: String(newId) },
    ]);
  });

  it('dedupes duplicate blocks ids: one edge, one activity row, no conflict', async () => {
    const f = await fixture('dep-create-dupe-blocks');
    const bugB = await insertBug(f.p1, { summary: 'dep-create-dupe-blocks blocked B' });

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: f.headers,
      payload: createPayload(f, { blocks: [bugB.id, bugB.id] }),
    });

    expect(res.statusCode).toBe(201);
    const newId = res.json().id as number;
    expect(
      await prisma.bugDependency.count({
        where: { OR: [{ blockerId: bugB.id }, { blocksId: bugB.id }] },
      }),
    ).toBe(1);
    expect(
      await prisma.bugDependency.findUnique({
        where: { blockerId_blocksId: { blockerId: newId, blocksId: bugB.id } },
      }),
    ).not.toBeNull();
    expect(await activityOf(bugB.id)).toEqual([
      { field: 'dependson', oldValue: null, newValue: String(newId) },
    ]);
  });

  it('refuses an id listed in both dependsOn and blocks as a dependency loop (no partial writes)', async () => {
    const f = await fixture('dep-create-both');
    const bugA = await insertBug(f.p1, { summary: 'dep-create-both A' });

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: f.headers,
      payload: createPayload(f, { dependsOn: [bugA.id], blocks: [bugA.id] }),
    });

    // Bugzilla answers dependency_loop_multi; here the dependency-cycle
    // convention is WorkflowError (409), and the whole create rolls back.
    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    const created = await prisma.bug.findFirst({ where: { summary: createPayload(f).summary } });
    expect(created).toBeNull();
    expect(
      await prisma.bugDependency.count({
        where: { OR: [{ blockerId: bugA.id }, { blocksId: bugA.id }] },
      }),
    ).toBe(0);
    expect(await activityOf(bugA.id)).toEqual([]);
  });

  it('returns 403 without creating the bug or any edge when the actor cannot edit a target', async () => {
    const f = await fixture('dep-create-denied');

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: f.headers,
      payload: createPayload(f, { dependsOn: [f.bugA.id] }),
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    const created = await prisma.bug.findFirst({ where: { summary: createPayload(f).summary } });
    expect(created).toBeNull();
    expect(
      await prisma.bugDependency.count({
        where: { OR: [{ blockerId: f.bugA.id }, { blocksId: f.bugA.id }] },
      }),
    ).toBe(0);
    expect(await activityOf(f.bugA.id)).toEqual([]);
  });

  it('rolls back the editable target too when one target is not editable (no partial writes)', async () => {
    const f = await fixture('dep-create-partial');
    // A target the actor CAN edit (in P1) plus one the actor CANNOT (in P2).
    const editable = await insertBug(f.p1, { summary: `${f.p1.product.name} editable target` });

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: f.headers,
      payload: createPayload(f, { dependsOn: [editable.id, f.bugA.id] }),
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    // No bug, no edge to the EDITABLE target either, no activity anywhere.
    const created = await prisma.bug.findFirst({ where: { summary: createPayload(f).summary } });
    expect(created).toBeNull();
    expect(
      await prisma.bugDependency.count({
        where: { OR: [{ blockerId: editable.id }, { blocksId: editable.id }] },
      }),
    ).toBe(0);
    expect(await activityOf(editable.id)).toEqual([]);
    expect(await activityOf(f.bugA.id)).toEqual([]);
  });
});
