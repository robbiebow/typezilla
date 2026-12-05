/**
 * Contract for the builder (M3 tasks 9-10, 13-14):
 * - `src/repositories/permissionRepository.ts` exports
 *   `getUserGroupIds(userId): Promise<number[]>`,
 *   `getVisibleProductIds(userId): Promise<number[]>` (filters with shared `canSeeProduct`),
 *   `getInsiderGroupId(): Promise<number | null>` (group named `insider`).
 * - `listComments(bugId, query, viewerUserId?)`: when a viewer is given and is not in the
 *   insider group, private comments are excluded from both `comments` and `total`.
 *   Omitting the viewer leaves behavior unchanged.
 * - `updateBug(id, patch, actorEmail, actorUserId?)`: when `actorUserId` is given, `canEditBug`
 *   is checked against the bug's product controls; failure throws `ForbiddenError` before any write.
 *   A missing bug throws `NotFoundError`.
 */
import { canSeeProduct } from '@typezilla/shared';
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ForbiddenError, NotFoundError } from '../../src/errors';
import { listActivity, updateBug } from '../../src/repositories/bugRepository';
import { listComments } from '../../src/repositories/commentRepository';
import {
  getInsiderGroupId,
  getUserGroupIds,
  getVisibleProductIds,
  isEditbugsMember,
} from '../../src/repositories/permissionRepository';
import {
  addToGroup,
  createGroupRow,
  createProduct,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

const sorted = (ids: number[]) => [...ids].sort((a, b) => a - b);

describe('getUserGroupIds', () => {
  it('returns the ids of the groups the user belongs to', async () => {
    const user = await createUser();
    const g1 = await createGroupRow('g1');
    const g2 = await createGroupRow('g2');
    await createGroupRow('g3');
    await addToGroup(user.id, g1.id);
    await addToGroup(user.id, g2.id);

    expect(sorted(await getUserGroupIds(user.id))).toEqual(sorted([g1.id, g2.id]));
  });

  it('returns an empty array for an unknown user', async () => {
    expect(await getUserGroupIds(999_999)).toEqual([]);
  });
});

describe('getVisibleProductIds', () => {
  it('includes a product with no controls for any user', async () => {
    const user = await createUser();
    const product = await createProduct('open');

    expect(await getVisibleProductIds(user.id)).toEqual([product.id]);
  });

  it('hides a Mandatory member-control product from non-members', async () => {
    const user = await createUser();
    const group = await createGroupRow('secret');
    const product = await createProduct('hidden');
    await setControl(product.id, group.id, { memberControl: 'Mandatory' });

    expect(await getVisibleProductIds(user.id)).toEqual([]);
  });

  it('shows a Mandatory member-control product to members', async () => {
    const user = await createUser();
    const group = await createGroupRow('secret');
    const product = await createProduct('hidden');
    await setControl(product.id, group.id, { memberControl: 'Mandatory' });
    await addToGroup(user.id, group.id);

    expect(await getVisibleProductIds(user.id)).toEqual([product.id]);
  });

  it('shows a product to non-members when otherControl is Open', async () => {
    const user = await createUser();
    const group = await createGroupRow('g');
    const product = await createProduct('p');
    await setControl(product.id, group.id, { otherControl: 'Open' });

    expect(await getVisibleProductIds(user.id)).toEqual([product.id]);
  });

  it('hides a product from non-members when otherControl is Mandatory', async () => {
    const user = await createUser();
    const group = await createGroupRow('g');
    const product = await createProduct('p');
    await setControl(product.id, group.id, { otherControl: 'Mandatory' });

    expect(await getVisibleProductIds(user.id)).toEqual([]);
  });

  it('shows a user with no groups only the unrestricted products', async () => {
    const user = await createUser();
    const group = await createGroupRow('g');
    const free = await createProduct('free');
    const locked = await createProduct('locked');
    await setControl(locked.id, group.id, { memberControl: 'Mandatory' });

    expect(await getVisibleProductIds(user.id)).toEqual([free.id]);
  });

  it('shows an unknown user ID only the unrestricted products', async () => {
    const group = await createGroupRow('g');
    const free = await createProduct('free');
    const locked = await createProduct('locked');
    await setControl(locked.id, group.id, { memberControl: 'Mandatory' });

    expect(await getVisibleProductIds(999_999)).toEqual([free.id]);
  });

  it('matches canSeeProduct evaluated per product', async () => {
    const user = await createUser();
    const g1 = await createGroupRow('g1');
    const g2 = await createGroupRow('g2');
    await addToGroup(user.id, g1.id);
    const products = [
      await createProduct('a'),
      await createProduct('b'),
      await createProduct('c'),
      await createProduct('d'),
    ];
    await setControl(products[1].id, g1.id, { memberControl: 'Mandatory' });
    await setControl(products[2].id, g2.id, { memberControl: 'Mandatory' });
    await setControl(products[3].id, g2.id, { otherControl: 'Mandatory' });
    await setControl(products[3].id, g1.id, { memberControl: 'Open' });

    const groups = await getUserGroupIds(user.id);
    const expected: number[] = [];
    for (const p of products) {
      const controls = await prisma.productGroupControl.findMany({ where: { productId: p.id } });
      if (canSeeProduct(groups, controls)) expected.push(p.id);
    }

    expect(expected.length).toBeGreaterThan(0);
    expect(expected.length).toBeLessThan(products.length);
    expect(sorted(await getVisibleProductIds(user.id))).toEqual(sorted(expected));
  });
});

describe('getInsiderGroupId', () => {
  it('returns the id of the group named insider', async () => {
    await createGroupRow('other');
    const insider = await createGroupRow('insider');

    expect(await getInsiderGroupId()).toBe(insider.id);
  });

  it('returns null when no insider group exists', async () => {
    await createGroupRow('other');

    expect(await getInsiderGroupId()).toBeNull();
  });
});

describe('listComments private filtering', () => {
  async function setup() {
    const bug = await createTaxonomy('1').then(insertBug);
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'a@x.io', text: 'public' },
    });
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'a@x.io', text: 'secret', isPrivate: true },
    });
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'a@x.io', text: 'public2' },
    });
    return bug;
  }

  it('returns private comments to an insider viewer', async () => {
    const bug = await setup();
    const insider = await createGroupRow('insider');
    const user = await createUser();
    await addToGroup(user.id, insider.id);

    const { comments, total } = await listComments(bug.id, {}, user.id);

    expect(comments.map((c) => c.text)).toEqual(['public', 'secret', 'public2']);
    expect(total).toBe(3);
  });

  it('hides private comments from a non-insider viewer and excludes them from total', async () => {
    const bug = await setup();
    await createGroupRow('insider');
    const user = await createUser();

    const { comments, total } = await listComments(bug.id, {}, user.id);

    expect(comments.map((c) => c.text)).toEqual(['public', 'public2']);
    expect(total).toBe(2);
  });

  it('applies pagination to the filtered set for a non-insider', async () => {
    const bug = await setup();
    await createGroupRow('insider');
    const user = await createUser();

    const { comments, total } = await listComments(bug.id, { limit: 1, offset: 1 }, user.id);

    expect(comments.map((c) => c.text)).toEqual(['public2']);
    expect(total).toBe(2);
  });

  it('returns all comments when the viewer is omitted', async () => {
    const bug = await setup();

    const { comments, total } = await listComments(bug.id);

    expect(comments.map((c) => c.text)).toEqual(['public', 'secret', 'public2']);
    expect(total).toBe(3);
  });

  it('hides private comments from everyone when no insider group exists', async () => {
    const bug = await setup();
    const user = await createUser();
    const other = await createGroupRow('other');
    await addToGroup(user.id, other.id);

    const { comments, total } = await listComments(bug.id, {}, user.id);

    expect(comments.map((c) => c.text)).toEqual(['public', 'public2']);
    expect(total).toBe(2);
  });
});

describe('updateBug edit guard', () => {
  async function setup() {
    const t = await createTaxonomy('1');
    const bug = await insertBug(t);
    const group = await createGroupRow('editors');
    const user = await createUser();
    return { t, bug, group, user };
  }

  it('throws ForbiddenError and writes nothing when the actor is not in an editBugs group', async () => {
    const { t, bug, group, user } = await setup();
    await setControl(t.product.id, group.id, { editBugs: true });

    await expect(
      updateBug(bug.id, { summary: 'changed' }, 'a@x.io', user.id),
    ).rejects.toBeInstanceOf(ForbiddenError);

    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).summary).toBe('s');
    expect(await listActivity(bug.id)).toEqual([]);
  });

  it('allows a member of the editBugs group to update', async () => {
    const { t, bug, group, user } = await setup();
    await setControl(t.product.id, group.id, { editBugs: true });
    await addToGroup(user.id, group.id);

    const updated = await updateBug(bug.id, { summary: 'changed' }, 'a@x.io', user.id);

    expect(updated.summary).toBe('changed');
    expect(await listActivity(bug.id)).toHaveLength(1);
  });

  it('allows the update when the product has no editBugs rows', async () => {
    const { t, bug, group, user } = await setup();
    await setControl(t.product.id, group.id, { entry: true });

    const updated = await updateBug(bug.id, { summary: 'changed' }, 'a@x.io', user.id);

    expect(updated.summary).toBe('changed');
  });

  it('leaves behavior unchanged when actorUserId is omitted', async () => {
    const { t, bug, group } = await setup();
    await setControl(t.product.id, group.id, { editBugs: true });

    const updated = await updateBug(bug.id, { summary: 'changed' }, 'a@x.io');

    expect(updated.summary).toBe('changed');
  });

  it('throws NotFoundError for a missing bug when actorUserId is given', async () => {
    const user = await createUser();

    await expect(updateBug(999_999, { summary: 'x' }, 'a@x.io', user.id)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe('isEditbugsMember (M5 task 6)', () => {
  it('is true for a member of the editbugs group', async () => {
    const user = await createUser();
    const g = await createGroupRow('editbugs');
    await addToGroup(user.id, g.id);

    expect(await isEditbugsMember(user.id)).toBe(true);
  });

  it('is false for a user who is not in the editbugs group', async () => {
    const user = await createUser();
    await createGroupRow('editbugs');

    expect(await isEditbugsMember(user.id)).toBe(false);
  });

  it('is false for a member of a different group', async () => {
    const user = await createUser();
    const other = await createGroupRow('other');
    await createGroupRow('editbugs');
    await addToGroup(user.id, other.id);

    expect(await isEditbugsMember(user.id)).toBe(false);
  });

  it('is false when the editbugs group does not exist', async () => {
    const user = await createUser();

    expect(await isEditbugsMember(user.id)).toBe(false);
  });
});
