/**
 * Contract for the builder (M3 tasks 11-12):
 * `src/repositories/bugRepository.ts` exports
 * - `getBug(id, viewerUserId)`: the bug row, or throws `NotFoundError` if it is missing or its
 *   product is not visible to the viewer (existence is not leaked).
 * - `listBugs(viewerUserId, query?)` -> `{ bugs: Bug[]; total: number }`; `query` is `{ limit?, offset? }`.
 *   Only bugs in visible products; ordered by id ascending; `total` counts the visible set.
 */
import { describe, expect, it } from 'vitest';
import { NotFoundError } from '../../src/errors';
import { getBug, listBugs } from '../../src/repositories/bugRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

async function hiddenAndVisible() {
  const group = await createGroupRow('secret');
  const open = await createTaxonomy('open');
  const hidden = await createTaxonomy('hidden');
  await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
  const user = await createUser();
  return { group, user, open, hidden };
}

describe('getBug', () => {
  it('returns a bug in a visible product', async () => {
    const { user, open } = await hiddenAndVisible();
    const bug = await insertBug(open);

    const result = await getBug(bug.id, user.id);

    expect(result.id).toBe(bug.id);
  });

  it('throws NotFoundError for a bug in a hidden product', async () => {
    const { user, hidden } = await hiddenAndVisible();
    const bug = await insertBug(hidden);

    await expect(getBug(bug.id, user.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('returns a hidden-product bug to a member of the required group', async () => {
    const { user, hidden, group } = await hiddenAndVisible();
    const bug = await insertBug(hidden);
    await addToGroup(user.id, group.id);

    expect((await getBug(bug.id, user.id)).id).toBe(bug.id);
  });

  it('throws NotFoundError for a missing bug', async () => {
    const user = await createUser();

    await expect(getBug(999_999, user.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('listBugs', () => {
  it('omits bugs from hidden products', async () => {
    const { user, open, hidden } = await hiddenAndVisible();
    const visibleBug = await insertBug(open);
    await insertBug(hidden);

    const { bugs } = await listBugs(user.id);

    expect(bugs.map((b) => b.id)).toEqual([visibleBug.id]);
  });

  it('includes hidden-product bugs once the user joins the group', async () => {
    const { user, open, hidden, group } = await hiddenAndVisible();
    const a = await insertBug(open);
    const b = await insertBug(hidden);
    expect((await listBugs(user.id)).bugs.map((x) => x.id)).toEqual([a.id]);

    await addToGroup(user.id, group.id);

    expect((await listBugs(user.id)).bugs.map((x) => x.id)).toEqual([a.id, b.id]);
  });

  it('counts only visible bugs in total', async () => {
    const { user, open, hidden } = await hiddenAndVisible();
    await insertBug(open);
    await insertBug(open);
    await insertBug(hidden);

    const { total } = await listBugs(user.id);

    expect(total).toBe(2);
  });

  it('applies limit and offset to the visible set', async () => {
    const { user, open, hidden } = await hiddenAndVisible();
    const ids: number[] = [];
    ids.push((await insertBug(open)).id);
    await insertBug(hidden);
    ids.push((await insertBug(open)).id);
    ids.push((await insertBug(open)).id);

    const { bugs, total } = await listBugs(user.id, { limit: 1, offset: 1 });

    expect(bugs.map((b) => b.id)).toEqual([ids[1]]);
    expect(total).toBe(3);
  });

  it('returns an empty page and total 0 when nothing is visible', async () => {
    const { user, hidden } = await hiddenAndVisible();
    await insertBug(hidden);

    expect(await listBugs(user.id)).toEqual({ bugs: [], total: 0, limit: 50 });
  });
});
