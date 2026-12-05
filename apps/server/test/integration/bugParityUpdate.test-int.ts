/**
 * PV1 M1 wave B, tasks 4, 5 and 6 (update side).
 * Contract for the builder:
 * - `updateBug` accepts assigneeEmail, qaContactEmail, alias, whiteboard, targetMilestoneId, deadline
 *   (deadline as ISO date string, stored as DateTime; activity values are the String() of the stored value
 *   — tests only assert for the string fields and ids to stay representation-neutral for dates).
 * - One BugActivity row per changed field (field = property name), old/new via activityEntry.
 * - These fields are gated by canEditBug (ForbiddenError / REST 403).
 * - Duplicate alias (case-insensitive) -> ConflictError / REST 409.
 * - Milestone of another product -> REST 400.
 * - First move out of UNCONFIRMED to CONFIRMED sets everconfirmed=true and never resets.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ConflictError, ForbiddenError } from '../../src/errors';
import { createBug, listActivity, updateBug } from '../../src/repositories/bugRepository';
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

const ACTOR = 'editor@x.io';
const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });
const reload = (id: number) => prisma.bug.findUniqueOrThrow({ where: { id } });
const milestone = (productId: number, name = 'M1') =>
  prisma.milestone.create({ data: { name, productId } });

/** Product with an editBugs group and a canConfirm group; the actor edits, optionally confirms. */
async function setup(opts: { canConfirm?: boolean; status?: string } = {}) {
  const t = await createTaxonomy();
  const editors = await createGroupRow('editors');
  const confirmers = await createGroupRow('confirmers');
  await setControl(t.product.id, editors.id, { editBugs: true });
  await setControl(t.product.id, confirmers.id, { canConfirm: true });
  const actor = await createUser({ email: ACTOR });
  await addToGroup(actor.id, editors.id);
  if (opts.canConfirm) await addToGroup(actor.id, confirmers.id);
  const bug = await insertBug(t, { status: opts.status ?? 'UNCONFIRMED' });
  return { t, actor, bug };
}

/** Same product shape, but the actor is NOT an editor. */
async function setupOutsider() {
  const { t, bug } = await setup();
  const outsider = await createUser();
  return { t, bug, outsider };
}

describe('everconfirmed transition (task 4)', () => {
  it('sets everconfirmed=true on UNCONFIRMED -> CONFIRMED', async () => {
    const { bug, actor } = await setup({ canConfirm: true });
    await prisma.bug.update({ where: { id: bug.id }, data: { everconfirmed: false } });

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR, actor.id);

    expect((await reload(bug.id)).everconfirmed).toBe(true);
  });

  it('writes an everconfirmed activity row (false -> true) on that transition', async () => {
    const { bug, actor } = await setup({ canConfirm: true });
    await prisma.bug.update({ where: { id: bug.id }, data: { everconfirmed: false } });

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR, actor.id);

    const rows = (await listActivity(bug.id)).filter((r) => r.field === 'everconfirmed');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ actorEmail: ACTOR, oldValue: 'false', newValue: 'true' });
  });

  it('does not reset everconfirmed when the bug is later resolved and reopened', async () => {
    const { bug, actor } = await setup({ canConfirm: true });
    await prisma.bug.update({ where: { id: bug.id }, data: { everconfirmed: false } });
    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR, actor.id);
    await updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, ACTOR, actor.id);

    await updateBug(bug.id, { status: 'REOPENED' }, ACTOR, actor.id);

    expect((await reload(bug.id)).everconfirmed).toBe(true);
  });

  it('keeps everconfirmed=false when an UNCONFIRMED bug is resolved without confirming', async () => {
    const { bug, actor } = await setup();
    await prisma.bug.update({ where: { id: bug.id }, data: { everconfirmed: false } });

    await updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, ACTOR, actor.id);

    expect((await reload(bug.id)).everconfirmed).toBe(false);
  });

  it('rejects confirming without canconfirm with ForbiddenError and leaves everconfirmed false', async () => {
    const { bug, actor } = await setup();
    await prisma.bug.update({ where: { id: bug.id }, data: { everconfirmed: false } });

    await expect(
      updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR, actor.id),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect((await reload(bug.id)).everconfirmed).toBe(false);
  });
});

describe('updatable parity fields and activity (task 5)', () => {
  const stringFields = [
    ['assigneeEmail', 'old@x.io', 'new@x.io'],
    ['qaContactEmail', 'qa1@x.io', 'qa2@x.io'],
    ['alias', 'old-alias', 'new-alias'],
    ['whiteboard', 'wip', 'done'],
  ] as const;

  for (const [field, before, after] of stringFields) {
    it(`writes exactly one activity row with old and new value when ${field} changes`, async () => {
      const { bug, actor } = await setup();
      await prisma.bug.update({ where: { id: bug.id }, data: { [field]: before } });

      await updateBug(bug.id, { [field]: after }, ACTOR, actor.id);

      const rows = (await listActivity(bug.id)).filter((r) => r.field === field);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ actorEmail: ACTOR, oldValue: before, newValue: after });
      expect((await reload(bug.id))[field]).toBe(after);
    });

    it(`records null -> value for ${field}`, async () => {
      const { bug, actor } = await setup();
      await prisma.bug.update({ where: { id: bug.id }, data: { [field]: null } });

      await updateBug(bug.id, { [field]: after }, ACTOR, actor.id);

      const rows = (await listActivity(bug.id)).filter((r) => r.field === field);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ oldValue: null, newValue: after });
    });

    it(`records value -> null for ${field}`, async () => {
      const { bug, actor } = await setup();
      await prisma.bug.update({ where: { id: bug.id }, data: { [field]: before } });

      await updateBug(bug.id, { [field]: null }, ACTOR, actor.id);

      const rows = (await listActivity(bug.id)).filter((r) => r.field === field);
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ oldValue: before, newValue: null });
      expect((await reload(bug.id))[field]).toBeNull();
    });
  }

  it('writes one targetMilestoneId activity row with old and new ids', async () => {
    const { t, bug, actor } = await setup();
    const m1 = await milestone(t.product.id, 'M1');
    const m2 = await milestone(t.product.id, 'M2');
    await prisma.bug.update({ where: { id: bug.id }, data: { targetMilestoneId: m1.id } });

    await updateBug(bug.id, { targetMilestoneId: m2.id }, ACTOR, actor.id);

    const rows = (await listActivity(bug.id)).filter((r) => r.field === 'targetMilestoneId');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ oldValue: String(m1.id), newValue: String(m2.id) });
  });

  it('records null -> id for targetMilestoneId', async () => {
    const { t, bug, actor } = await setup();
    const m = await milestone(t.product.id);

    await updateBug(bug.id, { targetMilestoneId: m.id }, ACTOR, actor.id);

    const rows = (await listActivity(bug.id)).filter((r) => r.field === 'targetMilestoneId');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ oldValue: null, newValue: String(m.id) });
  });

  it('writes one deadline activity row for null -> date and stores the date', async () => {
    const { bug, actor } = await setup();

    await updateBug(bug.id, { deadline: '2030-05-17' }, ACTOR, actor.id);

    const rows = (await listActivity(bug.id)).filter((r) => r.field === 'deadline');
    expect(rows).toHaveLength(1);
    expect(rows[0].oldValue).toBeNull();
    expect(rows[0].newValue).toContain('2030-05-17');
    expect((await reload(bug.id)).deadline?.toISOString().slice(0, 10)).toBe('2030-05-17');
  });

  it('writes one deadline activity row for date -> null', async () => {
    const { bug, actor } = await setup();
    await prisma.bug.update({ where: { id: bug.id }, data: { deadline: new Date('2030-05-17') } });

    await updateBug(bug.id, { deadline: null }, ACTOR, actor.id);

    const rows = (await listActivity(bug.id)).filter((r) => r.field === 'deadline');
    expect(rows).toHaveLength(1);
    expect(rows[0].oldValue).toContain('2030-05-17');
    expect(rows[0].newValue).toBeNull();
  });

  it('writes no activity row when a parity field is set to its current value', async () => {
    const { bug, actor } = await setup();
    await prisma.bug.update({ where: { id: bug.id }, data: { whiteboard: 'same' } });

    await updateBug(bug.id, { whiteboard: 'same' }, ACTOR, actor.id);

    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('writes one row per changed field when several parity fields change together', async () => {
    const { bug, actor } = await setup();

    await updateBug(bug.id, { whiteboard: 'w', assigneeEmail: 'n@x.io' }, ACTOR, actor.id);

    const fields = (await listActivity(bug.id)).map((r) => r.field).sort();
    expect(fields).toEqual(['assigneeEmail', 'whiteboard']);
  });

  for (const [field, value] of [
    ['assigneeEmail', 'n@x.io'],
    ['qaContactEmail', 'n@x.io'],
    ['alias', 'nope'],
    ['whiteboard', 'nope'],
    ['deadline', '2030-01-01'],
  ] as const) {
    it(`throws ForbiddenError for ${field} without editbugs and changes nothing`, async () => {
      const { bug, outsider } = await setupOutsider();

      await expect(
        updateBug(bug.id, { [field]: value }, outsider.email, outsider.id),
      ).rejects.toBeInstanceOf(ForbiddenError);
      expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(0);
    });
  }

  it('returns 403 with the envelope over REST when a non-editor changes assigneeEmail', async () => {
    const { bug, outsider } = await setupOutsider();
    const { key } = await createApiKeyFor(outsider);

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: { authorization: `ApiKey ${key}` },
      payload: { assigneeEmail: 'n@x.io' },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('throws ConflictError when updating alias to one used by another bug (case-insensitive)', async () => {
    const { t, bug, actor } = await setup();
    await createBug({
      summary: 'o',
      productId: t.product.id,
      componentId: t.component.id,
      versionId: t.version.id,
      reporterEmail: 'r@x.io',
      alias: 'Taken',
    });

    await expect(updateBug(bug.id, { alias: 'taken' }, ACTOR, actor.id)).rejects.toBeInstanceOf(
      ConflictError,
    );
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('returns 409 with the envelope over REST for a duplicate alias on update', async () => {
    const { t, bug } = await setup();
    await createBug({
      summary: 'o',
      productId: t.product.id,
      componentId: t.component.id,
      versionId: t.version.id,
      reporterEmail: 'r@x.io',
      alias: 'taken',
    });
    const { key } = await createApiKeyFor(await createUser({ email: 'e2@x.io' }));
    const editors = await prisma.group.findUniqueOrThrow({ where: { name: 'editors' } });
    await addToGroup(
      (await prisma.user.findUniqueOrThrow({ where: { email: 'e2@x.io' } })).id,
      editors.id,
    );

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: { authorization: `ApiKey ${key}` },
      payload: { alias: 'taken' },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });
});

describe('updateBug milestone validation (task 6)', () => {
  it('returns 400 over REST for a targetMilestoneId from another product and leaves the bug unchanged', async () => {
    const { bug } = await setup();
    const other = await createTaxonomy('other');
    const foreign = await milestone(other.product.id);
    const user = await createUser({ email: 'e3@x.io' });
    const editors = await prisma.group.findUniqueOrThrow({ where: { name: 'editors' } });
    await addToGroup(user.id, editors.id);
    const { key } = await createApiKeyFor(user);

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: { authorization: `ApiKey ${key}` },
      payload: { targetMilestoneId: foreign.id },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect((await reload(bug.id)).targetMilestoneId).toBeNull();
  });

  it("accepts a targetMilestoneId from the bug's own product over REST", async () => {
    const { t, bug } = await setup();
    const m = await milestone(t.product.id);
    const user = await createUser({ email: 'e4@x.io' });
    const editors = await prisma.group.findUniqueOrThrow({ where: { name: 'editors' } });
    await addToGroup(user.id, editors.id);
    const { key } = await createApiKeyFor(user);

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: { authorization: `ApiKey ${key}` },
      payload: { targetMilestoneId: m.id },
    });

    expect(res.statusCode).toBe(200);
    expect((await reload(bug.id)).targetMilestoneId).toBe(m.id);
  });
});
