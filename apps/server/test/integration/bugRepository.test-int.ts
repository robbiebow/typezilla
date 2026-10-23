/**
 * Contract for the builder (tasks 12-15, 18-20):
 * - `src/errors.ts` exports `InvalidReferenceError` (extends Error; message is the reason).
 * - `src/repositories/bugRepository.ts` exports:
 *   - `createBug(input)`: parses with `createBugSchema`, returns the created bug row (with `id`).
 *     `input` carries `reporterEmail` and optional `description`.
 *   - `createBug(input, actorUserId?)` (M4 task 10): when an actor is given, requires `canEnterBug`
 *     for the product's controls, else `ForbiddenError` (after reference checks, before any write).
 *   - `updateBug(id, patch, actorEmail)`: writes one `BugActivity` row per changed field.
 *   - `listActivity(bugId)`: `BugActivity[]` ordered by id ascending.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ForbiddenError, InvalidReferenceError } from '../../src/errors';
import { createBug, listActivity, updateBug } from '../../src/repositories/bugRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  setControl,
  type Taxonomy,
} from '../helpers/fixtures';

function validInput(t: Taxonomy) {
  return {
    summary: 'Crash on startup',
    description: 'Steps to reproduce',
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    reporterEmail: 'r@x.io',
  };
}

async function makeBugViaRepo() {
  const t = await createTaxonomy();
  const bug = await createBug(validInput(t));
  return { t, bug };
}

describe('createBug reference validation (tasks 12-14)', () => {
  it('rejects with InvalidReferenceError "product not found" when the product does not exist', async () => {
    const t = await createTaxonomy();

    const result = createBug({ ...validInput(t), productId: 999_999 });

    await expect(result).rejects.toBeInstanceOf(InvalidReferenceError);
    await expect(result).rejects.toThrow('product not found');
  });

  it('rejects with "component not found" when the component does not exist', async () => {
    const t = await createTaxonomy();

    const result = createBug({ ...validInput(t), componentId: 999_999 });

    await expect(result).rejects.toBeInstanceOf(InvalidReferenceError);
    await expect(result).rejects.toThrow('component not found');
  });

  it('rejects with "component not found" when the component belongs to another product', async () => {
    const t1 = await createTaxonomy('1');
    const t2 = await createTaxonomy('2');

    const result = createBug({ ...validInput(t1), componentId: t2.component.id });

    await expect(result).rejects.toBeInstanceOf(InvalidReferenceError);
    await expect(result).rejects.toThrow('component not found');
  });

  it('rejects with "version not found" when the version does not exist', async () => {
    const t = await createTaxonomy();

    const result = createBug({ ...validInput(t), versionId: 999_999 });

    await expect(result).rejects.toBeInstanceOf(InvalidReferenceError);
    await expect(result).rejects.toThrow('version not found');
  });

  it('rejects with "version not found" when the version belongs to another product', async () => {
    const t1 = await createTaxonomy('1');
    const t2 = await createTaxonomy('2');

    const result = createBug({ ...validInput(t1), versionId: t2.version.id });

    await expect(result).rejects.toBeInstanceOf(InvalidReferenceError);
    await expect(result).rejects.toThrow('version not found');
  });

  it('persists no bug or comment when validation fails', async () => {
    const t = await createTaxonomy();

    await createBug({ ...validInput(t), versionId: 999_999 }).catch(() => undefined);

    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
  });

  it('rejects a payload that fails schema validation (missing summary) without touching the DB', async () => {
    const t = await createTaxonomy();
    const { summary: _summary, ...invalid } = validInput(t);

    const result = createBug(invalid as ReturnType<typeof validInput>);

    await expect(result).rejects.not.toBeInstanceOf(InvalidReferenceError);
    expect(await prisma.bug.count()).toBe(0);
  });
});

describe('createBug persistence (task 15)', () => {
  it('persists the bug with status UNCONFIRMED and the given references', async () => {
    const t = await createTaxonomy();

    const bug = await createBug(validInput(t));

    const found = await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } });
    expect(found).toMatchObject({
      summary: 'Crash on startup',
      status: 'UNCONFIRMED',
      productId: t.product.id,
      componentId: t.component.id,
      versionId: t.version.id,
      reporterEmail: 'r@x.io',
    });
  });

  it('writes the description as the first public comment authored by the reporter', async () => {
    const t = await createTaxonomy();

    const bug = await createBug(validInput(t));

    const comments = await prisma.bugComment.findMany({ where: { bugId: bug.id } });
    expect(comments).toHaveLength(1);
    expect(comments[0]).toMatchObject({
      text: 'Steps to reproduce',
      isPrivate: false,
      authorEmail: 'r@x.io',
    });
  });
});

describe('updateBug audit trail (tasks 18-19)', () => {
  it('writes a BugActivity row with field, old value, new value, actor and a current createdAt', async () => {
    const { bug } = await makeBugViaRepo();
    const before = Date.now();

    await updateBug(bug.id, { summary: 'New summary' }, 'editor@x.io');

    const rows = await prisma.bugActivity.findMany({ where: { bugId: bug.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      field: 'summary',
      oldValue: 'Crash on startup',
      newValue: 'New summary',
      actorEmail: 'editor@x.io',
    });
    expect(Math.abs(rows[0]!.createdAt.getTime() - before)).toBeLessThan(10_000);
  });

  it('applies the update to the bug row', async () => {
    const { bug } = await makeBugViaRepo();

    await updateBug(bug.id, { summary: 'New summary' }, 'editor@x.io');

    const found = await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } });
    expect(found.summary).toBe('New summary');
  });

  it('writes exactly two BugActivity rows when two fields change', async () => {
    const { bug } = await makeBugViaRepo();

    await updateBug(bug.id, { summary: 'New summary', priority: 'P1' }, 'editor@x.io');

    const rows = await prisma.bugActivity.findMany({
      where: { bugId: bug.id },
      orderBy: { field: 'asc' },
    });
    expect(rows.map((r) => [r.field, r.oldValue, r.newValue])).toEqual([
      ['priority', 'P3', 'P1'],
      ['summary', 'Crash on startup', 'New summary'],
    ]);
  });

  it('writes no BugActivity rows when the value is unchanged', async () => {
    const { bug } = await makeBugViaRepo();

    await updateBug(bug.id, { summary: 'Crash on startup' }, 'editor@x.io');

    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('writes rows only for the changed field when one of two fields is unchanged', async () => {
    const { bug } = await makeBugViaRepo();

    await updateBug(bug.id, { summary: 'Crash on startup', priority: 'P1' }, 'editor@x.io');

    const rows = await prisma.bugActivity.findMany({ where: { bugId: bug.id } });
    expect(rows.map((r) => r.field)).toEqual(['priority']);
  });

  it('records a null old value when a previously empty field is set', async () => {
    const { bug } = await makeBugViaRepo();

    await updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, 'editor@x.io');

    const row = await prisma.bugActivity.findFirstOrThrow({
      where: { bugId: bug.id, field: 'resolution' },
    });
    expect(row.oldValue).toBeNull();
    expect(row.newValue).toBe('FIXED');
  });
});

describe('listActivity (task 20)', () => {
  it('returns the audit rows for the bug oldest to newest with who/field/old/new/when populated', async () => {
    const { bug } = await makeBugViaRepo();
    await updateBug(bug.id, { summary: 'Second' }, 'one@x.io');
    await updateBug(bug.id, { summary: 'Third' }, 'two@x.io');

    const activity = await listActivity(bug.id);

    expect(activity.map((a) => [a.actorEmail, a.field, a.oldValue, a.newValue])).toEqual([
      ['one@x.io', 'summary', 'Crash on startup', 'Second'],
      ['two@x.io', 'summary', 'Second', 'Third'],
    ]);
    expect(activity[0]!.id).toBeLessThan(activity[1]!.id);
    expect(activity[0]!.createdAt).toBeInstanceOf(Date);
  });

  it("excludes other bugs' activity", async () => {
    const { t, bug } = await makeBugViaRepo();
    const other = await createBug(validInput(t));
    await updateBug(bug.id, { summary: 'Changed' }, 'one@x.io');
    await updateBug(other.id, { summary: 'Other changed' }, 'two@x.io');

    const activity = await listActivity(bug.id);

    expect(activity).toHaveLength(1);
    expect(activity[0]!.bugId).toBe(bug.id);
  });

  it('returns an empty array for a bug with no changes', async () => {
    const { bug } = await makeBugViaRepo();

    expect(await listActivity(bug.id)).toEqual([]);
  });
});

describe('createBug canEnterBug guard (M4 task 10)', () => {
  async function productWithEntryGroup() {
    const t = await createTaxonomy();
    const entryGroup = await createGroupRow('entrants');
    await setControl(t.product.id, entryGroup.id, { entry: true });
    return { t, entryGroup };
  }

  it('throws ForbiddenError for an actor lacking entry and creates no bug or comment', async () => {
    const { t } = await productWithEntryGroup();
    const actor = await createUser();

    await expect(createBug(validInput(t), actor.id)).rejects.toBeInstanceOf(ForbiddenError);
    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
  });

  it('creates the bug for an actor in a group with entry', async () => {
    const { t, entryGroup } = await productWithEntryGroup();
    const actor = await createUser();
    await addToGroup(actor.id, entryGroup.id);

    const bug = await createBug(validInput(t), actor.id);

    expect(await prisma.bug.findUnique({ where: { id: bug.id } })).not.toBeNull();
  });

  it('skips the check when no actor is given', async () => {
    const { t } = await productWithEntryGroup();

    const bug = await createBug(validInput(t));

    expect(bug.id).toBeGreaterThan(0);
  });

  it('reports a missing reference before the permission failure', async () => {
    const { t } = await productWithEntryGroup();
    const actor = await createUser();

    await expect(
      createBug({ ...validInput(t), versionId: 999_999 }, actor.id),
    ).rejects.toBeInstanceOf(InvalidReferenceError);
  });
});
