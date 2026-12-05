/**
 * Contract for the builder (M5 tasks 10-16):
 * `src/repositories/flagRepository.ts` exports:
 * - `createFlagType(userId, data)` -> FlagType row. `data` is validated with
 *   `createFlagTypeSchema` (Zod error, e.g. empty name). Caller must be an editbugs member
 *   (`isEditbugsMember`), otherwise (including unknown user) `ForbiddenError` and no row.
 *   Duplicate name (P2002 via `prismaCode`) -> `ConflictError`.
 * - `setFlag(bugId, attachmentId | null, flagTypeId, status, setterEmail, requesteeEmail?)` -> Flag.
 *   Lookups: missing bug / flagType / attachment -> `NotFoundError`. Then `ValidationError` for:
 *   attachment belonging to another bug; inactive type; target excludes bug (attachmentId null)
 *   or attachment; '?' on non-requestable type; '?' without requesteeEmail; requesteeEmail with
 *   '+' or '-'; requesteeEmail on non-requestable type. All checks run before any write.
 *   Writes run in one `prisma.$transaction` together with one `BugActivity` row:
 *   field `flag:<typeName>`, actorEmail = setterEmail, oldValue = previous status or null,
 *   newValue = new status.
 *   Non-multiplicable type: if a flag exists for { bugId, attachmentId, flagTypeId } (including
 *   attachmentId null) it is updated, else created. `requesteeEmail` is cleared when status != '?'.
 *   Setting the SAME status again still records an activity row (oldValue === newValue).
 *   Multiplicable type: always creates a new flag; each activity has oldValue null.
 * - `clearFlag(flagId, actorEmail)`: deletes the flag and records activity
 *   `flag:<typeName>`, oldValue = previous status, newValue = null, in one transaction.
 *   Missing id -> `NotFoundError`.
 * - `listFlags(bugId)` -> flags for that bug only, ordered by id ascending, each with
 *   `flagType: { name }` (the type name is read as `flag.flagType.name`). No flags -> `[]`.
 */
import { describe, expect, it, vi } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { addCc } from '../../src/repositories/bugCcRepository';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../src/errors';
import {
  clearFlag,
  createFlagType,
  listFlags,
  setFlag,
} from '../../src/repositories/flagRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

const makeBug = (suffix = '1') => createTaxonomy(suffix).then(insertBug);

type TypeOver = Partial<{
  name: string;
  isActive: boolean;
  isRequestable: boolean;
  isMultiplicable: boolean;
  targetBugs: boolean;
  targetAttachments: boolean;
}>;
const makeType = (over: TypeOver = {}) =>
  prisma.flagType.create({ data: { name: 'review', ...over } });

function makeAttachment(bugId: number) {
  return prisma.attachment.create({
    data: {
      bugId,
      authorEmail: 'a@x.io',
      filename: 'f',
      mimeType: 'text/plain',
      size: 1,
      content: Buffer.from('x'),
    },
  });
}

async function makeAdmin() {
  const admin = await createUser();
  const g =
    (await prisma.group.findUnique({ where: { name: 'editbugs' } })) ??
    (await createGroupRow('editbugs'));
  await addToGroup(admin.id, g.id);
  return admin;
}

const activities = (bugId: number) =>
  prisma.bugActivity.findMany({ where: { bugId }, orderBy: { id: 'asc' } });

/**
 * Interactive-transaction clients are separate objects from `prisma`, so spying on
 * `prisma.bugActivity.create` cannot reach them. Wrap `$transaction` so the `tx` handed to the
 * callback throws on `bugActivity.create` (the second write); the first write is real.
 */
function failActivityInTransaction() {
  const original = prisma.$transaction.bind(prisma) as (
    fn: (tx: any) => Promise<unknown>,
  ) => Promise<unknown>;
  return vi.spyOn(prisma, '$transaction').mockImplementation(((fn: (tx: any) => Promise<unknown>) =>
    original((tx) =>
      fn(
        new Proxy(tx, {
          get: (target, prop) =>
            prop === 'bugActivity'
              ? { create: () => Promise.reject(new Error('activity boom')) }
              : target[prop],
        }),
      ),
    )) as never);
}

describe('createFlagType (task 10)', () => {
  it('lets an editbugs member create a type with the given fields', async () => {
    const admin = await makeAdmin();

    const t = await createFlagType(admin.id, {
      name: 'review',
      description: 'd',
      isRequestable: true,
    });

    expect(t).toMatchObject({
      name: 'review',
      description: 'd',
      isRequestable: true,
      isActive: true,
      isMultiplicable: false,
    });
    expect(await prisma.flagType.count()).toBe(1);
  });

  it('throws ForbiddenError for a non-member and creates no row', async () => {
    const user = await createUser();
    await createGroupRow('editbugs');

    await expect(createFlagType(user.id, { name: 'review' })).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    expect(await prisma.flagType.count()).toBe(0);
  });

  it('throws ForbiddenError for an unknown user', async () => {
    await expect(createFlagType(999999, { name: 'review' })).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('throws ConflictError for a duplicate name', async () => {
    const admin = await makeAdmin();
    await createFlagType(admin.id, { name: 'review' });

    await expect(createFlagType(admin.id, { name: 'review' })).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('throws a Zod error for an empty name', async () => {
    const admin = await makeAdmin();

    await expect(createFlagType(admin.id, { name: '' })).rejects.toMatchObject({
      name: 'ZodError',
    });
  });
});

describe('setFlag validation (task 11)', () => {
  it("rejects '?' on a non-requestable type", async () => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: false });

    await expect(setFlag(bug.id, null, t.id, '?', 's@x.io', 'r@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.flag.count()).toBe(0);
  });

  it("rejects '?' without requesteeEmail on a requestable type", async () => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: true });

    await expect(setFlag(bug.id, null, t.id, '?', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.flag.count()).toBe(0);
  });

  it.each(['+', '-'])("rejects requesteeEmail with '%s'", async (status) => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: true });

    await expect(setFlag(bug.id, null, t.id, status, 's@x.io', 'r@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.flag.count()).toBe(0);
  });

  it('rejects requesteeEmail on a non-requestable type', async () => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: false });

    await expect(setFlag(bug.id, null, t.id, '+', 's@x.io', 'r@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('accepts a requestable type with a requestee', async () => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: true });

    const flag = await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r@x.io');

    expect(flag).toMatchObject({ status: '?', requesteeEmail: 'r@x.io' });
  });

  it('throws NotFoundError for a missing bug', async () => {
    const t = await makeType();

    await expect(setFlag(999999, null, t.id, '+', 's@x.io')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws NotFoundError for a missing flag type', async () => {
    const bug = await makeBug();

    await expect(setFlag(bug.id, null, 999999, '+', 's@x.io')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('throws NotFoundError for a missing attachment', async () => {
    const bug = await makeBug();
    const t = await makeType();

    await expect(setFlag(bug.id, 999999, t.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('throws ValidationError when the attachment belongs to a different bug', async () => {
    const bug = await makeBug('1');
    const other = await makeBug('2');
    const att = await makeAttachment(other.id);
    const t = await makeType();

    await expect(setFlag(bug.id, att.id, t.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.flag.count()).toBe(0);
  });

  it('throws ValidationError for an inactive flag type', async () => {
    const bug = await makeBug();
    const t = await makeType({ isActive: false });

    await expect(setFlag(bug.id, null, t.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('throws ValidationError when the type does not target bugs', async () => {
    const bug = await makeBug();
    const t = await makeType({ targetBugs: false });

    await expect(setFlag(bug.id, null, t.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('throws ValidationError when the type does not target attachments', async () => {
    const bug = await makeBug();
    const att = await makeAttachment(bug.id);
    const t = await makeType({ targetAttachments: false });

    await expect(setFlag(bug.id, att.id, t.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('writes no activity when validation fails', async () => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: false });

    await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r@x.io').catch(() => undefined);

    expect(await activities(bug.id)).toEqual([]);
  });
});

describe('setFlag create path (task 12)', () => {
  it('creates and returns the flag', async () => {
    const bug = await makeBug();
    const t = await makeType();

    const flag = await setFlag(bug.id, null, t.id, '+', 's@x.io');

    expect(flag).toMatchObject({
      bugId: bug.id,
      flagTypeId: t.id,
      attachmentId: null,
      status: '+',
      setterEmail: 's@x.io',
      requesteeEmail: null,
    });
    expect(await prisma.flag.count()).toBe(1);
  });

  it('records exactly one activity row for the new flag', async () => {
    const bug = await makeBug();
    const t = await makeType({ name: 'review' });

    await setFlag(bug.id, null, t.id, '+', 's@x.io');

    const rows = await activities(bug.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      field: 'flag:review',
      oldValue: null,
      newValue: '+',
      actorEmail: 's@x.io',
    });
  });

  it('rolls back the flag when the activity write fails', async () => {
    const bug = await makeBug();
    const t = await makeType();
    const spy = failActivityInTransaction();

    try {
      await expect(setFlag(bug.id, null, t.id, '+', 's@x.io')).rejects.toThrow('activity boom');
    } finally {
      spy.mockRestore();
    }

    expect(await prisma.flag.findFirst({ where: { bugId: bug.id } })).toBeNull();
  });

  it('stores the attachmentId for an attachment-level flag', async () => {
    const bug = await makeBug();
    const att = await makeAttachment(bug.id);
    const t = await makeType();

    const flag = await setFlag(bug.id, att.id, t.id, '+', 's@x.io');

    expect(flag.attachmentId).toBe(att.id);
  });
});

describe('setFlag non-multiplicable upsert (task 13)', () => {
  it('updates the existing flag instead of adding a row', async () => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: true });
    const first = await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r@x.io');

    const second = await setFlag(bug.id, null, t.id, '+', 'other@x.io');

    expect(second.id).toBe(first.id);
    expect(await prisma.flag.count()).toBe(1);
    expect(second).toMatchObject({ status: '+', setterEmail: 'other@x.io' });
  });

  it("clears requesteeEmail when the status changes from '?'", async () => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: true });
    await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r@x.io');

    await setFlag(bug.id, null, t.id, '+', 's@x.io');

    expect((await prisma.flag.findFirstOrThrow()).requesteeEmail).toBeNull();
  });

  it('records the transition ? -> + in the second activity row', async () => {
    const bug = await makeBug();
    const t = await makeType({ name: 'review', isRequestable: true });
    await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r@x.io');

    await setFlag(bug.id, null, t.id, '+', 's@x.io');

    const rows = await activities(bug.id);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({ field: 'flag:review', oldValue: '?', newValue: '+' });
  });

  it('prevents duplicate bug-level flags even though the DB index ignores NULLs', async () => {
    const bug = await makeBug();
    const t = await makeType();

    await setFlag(bug.id, null, t.id, '+', 's@x.io');
    await setFlag(bug.id, null, t.id, '-', 's@x.io');
    await setFlag(bug.id, null, t.id, '+', 's@x.io');

    expect(await prisma.flag.count({ where: { bugId: bug.id, attachmentId: null } })).toBe(1);
  });

  it('keeps separate flags for the same type on an attachment and on the bug', async () => {
    const bug = await makeBug();
    const att = await makeAttachment(bug.id);
    const t = await makeType();

    await setFlag(bug.id, null, t.id, '+', 's@x.io');
    await setFlag(bug.id, att.id, t.id, '+', 's@x.io');

    expect(await prisma.flag.count()).toBe(2);
  });

  it('keeps separate flags for the same type on different attachments', async () => {
    const bug = await makeBug();
    const a1 = await makeAttachment(bug.id);
    const a2 = await makeAttachment(bug.id);
    const t = await makeType();

    await setFlag(bug.id, a1.id, t.id, '+', 's@x.io');
    await setFlag(bug.id, a2.id, t.id, '+', 's@x.io');

    expect(await prisma.flag.count()).toBe(2);
  });

  it('still records an activity row when the same status is set twice (oldValue === newValue)', async () => {
    const bug = await makeBug();
    const t = await makeType();
    await setFlag(bug.id, null, t.id, '+', 's@x.io');

    await setFlag(bug.id, null, t.id, '+', 's@x.io');

    const rows = await activities(bug.id);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({ oldValue: '+', newValue: '+' });
  });
});

describe('setFlag multiplicable (task 14)', () => {
  it('creates a second row for a different requestee', async () => {
    const bug = await makeBug();
    const t = await makeType({ isRequestable: true, isMultiplicable: true });

    const a = await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r1@x.io');
    const b = await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r2@x.io');

    expect(a.id).not.toBe(b.id);
    expect(await prisma.flag.count()).toBe(2);
    expect([a.requesteeEmail, b.requesteeEmail]).toEqual(['r1@x.io', 'r2@x.io']);
  });

  it('records each call as its own activity with oldValue null', async () => {
    const bug = await makeBug();
    const t = await makeType({ name: 'review', isRequestable: true, isMultiplicable: true });

    await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r1@x.io');
    await setFlag(bug.id, null, t.id, '?', 's@x.io', 'r2@x.io');

    const rows = await activities(bug.id);
    expect(rows).toHaveLength(2);
    for (const row of rows)
      expect(row).toMatchObject({ field: 'flag:review', oldValue: null, newValue: '?' });
  });
});

describe('clearFlag (task 15)', () => {
  it('rolls back the delete when the activity write fails', async () => {
    const bug = await makeBug();
    const t = await makeType();
    const flag = await setFlag(bug.id, null, t.id, '+', 's@x.io');
    const spy = failActivityInTransaction();

    try {
      await expect(clearFlag(flag.id, 'actor@x.io')).rejects.toThrow('activity boom');
    } finally {
      spy.mockRestore();
    }

    expect(await prisma.flag.findFirst({ where: { id: flag.id } })).not.toBeNull();
  });

  it('deletes the flag and records one activity row with the previous status', async () => {
    const bug = await makeBug();
    const t = await makeType({ name: 'review' });
    const flag = await setFlag(bug.id, null, t.id, '+', 's@x.io');

    await clearFlag(flag.id, 'actor@x.io');

    expect(await prisma.flag.count()).toBe(0);
    const rows = await activities(bug.id);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({
      field: 'flag:review',
      oldValue: '+',
      newValue: null,
      actorEmail: 'actor@x.io',
    });
  });

  it('throws NotFoundError for a missing id and writes no activity', async () => {
    await expect(clearFlag(999999, 'actor@x.io')).rejects.toBeInstanceOf(NotFoundError);
    expect(await prisma.bugActivity.count()).toBe(0);
  });
});

describe('listFlags (task 16)', () => {
  it('returns only the bugs flags ordered by id, each with flagType.name', async () => {
    const bug = await makeBug('1');
    const other = await makeBug('2');
    const review = await makeType({ name: 'review' });
    const qa = await makeType({ name: 'qa' });
    const f1 = await setFlag(bug.id, null, review.id, '+', 's@x.io');
    await setFlag(other.id, null, review.id, '+', 's@x.io');
    const f2 = await setFlag(bug.id, null, qa.id, '-', 's@x.io');

    const rows = await listFlags(bug.id);

    expect(rows.map((r: { id: number }) => r.id)).toEqual([f1.id, f2.id]);
    expect(rows.map((r: { flagType: { name: string } }) => r.flagType.name)).toEqual([
      'review',
      'qa',
    ]);
  });

  it('returns [] for a bug with no flags', async () => {
    const bug = await makeBug();

    expect(await listFlags(bug.id)).toEqual([]);
  });
});

describe('flag notifications (M10b)', () => {
  it('setFlag mails CCs mentioning the flag type', async () => {
    const bug = await makeBug();
    await addCc(bug.id, 'cc@x.io');
    await createUser({ email: 'cc@x.io' }); // unknown-recipient suppression: registered only
    const t = await makeType({ name: 'review' });
    clearSentMails();

    await setFlag(bug.id, null, t.id, '+', 's@x.io');

    const mail = getSentMails().find((m) => String(m.to) === 'cc@x.io');
    expect(mail?.text).toContain('flag:review');
  });

  it('clearFlag mails CCs mentioning the flag type', async () => {
    const bug = await makeBug();
    await addCc(bug.id, 'cc@x.io');
    await createUser({ email: 'cc@x.io' }); // unknown-recipient suppression: registered only
    const t = await makeType({ name: 'review' });
    const flag = await setFlag(bug.id, null, t.id, '+', 's@x.io');
    clearSentMails();

    await clearFlag(flag.id, 'actor@x.io');

    const mail = getSentMails().find((m) => String(m.to) === 'cc@x.io');
    expect(mail?.text).toContain('flag:review');
  });
});
