/**
 * Contract (M6 tasks 12, 19-20): Prisma model SavedSearch(id, userId, name, chart Json,
 * isShared default false, createdAt; onDelete Cascade from User) and
 * `src/repositories/savedSearchRepository.ts`:
 * - createSavedSearch(userId, name, chart, isShared?) validates chart (ValidationError)
 * - getSavedSearch(id, requestingUserId): own or shared; NotFoundError for missing or private-of-others
 * - runSavedSearch(id, requestingUserId, pagination?) = listBugs(requestingUserId, { chart, ...pagination })
 */
import { describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { ForbiddenError, NotFoundError, ValidationError } from '../../src/errors';
import { listBugs } from '../../src/repositories/bugRepository';
import {
  createSavedSearch,
  deleteSavedSearch,
  getSavedSearch,
  listSavedSearches,
  runSavedSearch,
} from '../../src/repositories/savedSearchRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

describe('SavedSearch model', () => {
  it('round-trips a Json chart, defaults isShared to false, and cascades on user delete', async () => {
    const user = await createUser();

    const created = await prisma.savedSearch.create({
      data: { userId: user.id, name: 'n', chart },
    });
    const found = await prisma.savedSearch.findUniqueOrThrow({ where: { id: created.id } });
    expect(found.chart).toEqual(chart);
    expect(found.isShared).toBe(false);

    await prisma.user.delete({ where: { id: user.id } });
    expect(await prisma.savedSearch.count({ where: { id: created.id } })).toBe(0);
  });
});

describe('createSavedSearch / getSavedSearch', () => {
  it('persists a private search by default', async () => {
    const user = await createUser();
    const s = await createSavedSearch(user.id, 'n', chart);
    const row = await prisma.savedSearch.findUniqueOrThrow({ where: { id: s.id } });
    expect(row).toMatchObject({ userId: user.id, name: 'n', isShared: false });
    expect(row.chart).toEqual(chart);
  });

  it('lets the owner read it', async () => {
    const user = await createUser();
    const s = await createSavedSearch(user.id, 'n', chart);
    expect((await getSavedSearch(s.id, user.id)).id).toBe(s.id);
  });

  it('throws NotFoundError for another user reading a private search', async () => {
    const owner = await createUser();
    const other = await createUser();
    const s = await createSavedSearch(owner.id, 'n', chart);
    await expect(getSavedSearch(s.id, other.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('lets another user read a shared search', async () => {
    const owner = await createUser();
    const other = await createUser();
    const s = await createSavedSearch(owner.id, 'n', chart, true);
    expect((await getSavedSearch(s.id, other.id)).id).toBe(s.id);
  });

  it('throws NotFoundError for a missing id', async () => {
    const user = await createUser();
    await expect(getSavedSearch(999_999, user.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('rejects an invalid chart with ValidationError', async () => {
    const user = await createUser();
    const bad = [[{ field: 'summary', operator: 'regex', value: 'x' }]] as unknown as BooleanChart;
    await expect(createSavedSearch(user.id, 'n', bad)).rejects.toBeInstanceOf(ValidationError);
  });

  // M5 follow-up: the ValidationError names the first chart issue, not a generic
  // 'invalid chart', so the API and UI can explain what was wrong.
  it.each([
    [
      'a non-canonical votes value',
      [[{ field: 'votes', operator: 'equals', value: 'abc' }]],
      'votes requires a canonical integer value',
    ],
    [
      'an out-of-range votes value',
      [[{ field: 'votes', operator: 'greaterThan', value: '2147483648' }]],
      'votes value must fit in a signed 32-bit integer',
    ],
    [
      'a string operator on votes',
      [[{ field: 'votes', operator: 'contains', value: '1' }]],
      'votes supports only numeric and empty operators',
    ],
  ] as [string, unknown, string][])(
    'rejects a saved search with %s, naming the exact chart problem',
    async (_label, badChart, message) => {
      const user = await createUser();
      await expect(createSavedSearch(user.id, 'n', badChart as BooleanChart)).rejects.toMatchObject(
        {
          name: 'ValidationError',
          message,
        },
      );
    },
  );
});

describe('runSavedSearch', () => {
  it('returns the same result as listBugs with the chart', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    await insertBug(t, { status: 'NEW' });
    await insertBug(t, { status: 'RESOLVED', resolution: 'FIXED' });
    const s = await createSavedSearch(user.id, 'n', chart);

    expect(await runSavedSearch(s.id, user.id)).toEqual(await listBugs(user.id, { chart }));
  });

  it('honors pagination', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const a = await insertBug(t, { status: 'NEW' });
    const b = await insertBug(t, { status: 'NEW' });
    await insertBug(t, { status: 'NEW' });
    const s = await createSavedSearch(user.id, 'n', chart);

    const r = await runSavedSearch(s.id, user.id, { limit: 1, offset: 1 });

    expect(r.bugs.map((x: { id: number }) => x.id)).toEqual([b.id]);
    expect(r.total).toBe(3);
    expect(a.id).toBeLessThan(b.id);
  });

  it("filters a shared search by the runner's visibility, not the owner's", async () => {
    const group = await createGroupRow('secret');
    const open = await createTaxonomy('open');
    const hidden = await createTaxonomy('hid');
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    const owner = await createUser();
    await addToGroup(owner.id, group.id);
    const runner = await createUser();
    const visibleBug = await insertBug(open, { status: 'NEW' });
    await insertBug(hidden, { status: 'NEW' });
    const s = await createSavedSearch(owner.id, 'n', chart, true);

    const r = await runSavedSearch(s.id, runner.id);

    expect(r.bugs.map((x: { id: number }) => x.id)).toEqual([visibleBug.id]);
    expect(r.total).toBe(1);
  });

  it('throws NotFoundError when another user runs a private search', async () => {
    const owner = await createUser();
    const other = await createUser();
    const s = await createSavedSearch(owner.id, 'n', chart);
    await expect(runSavedSearch(s.id, other.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('listSavedSearches', () => {
  it("returns the user's own searches plus others' shared ones", async () => {
    const a = await createUser();
    const b = await createUser();
    const aPrivate = await createSavedSearch(a.id, 'ap', chart);
    const aShared = await createSavedSearch(a.id, 'as', chart, true);
    const bPrivate = await createSavedSearch(b.id, 'bp', chart);

    expect((await listSavedSearches(a.id)).map((s) => s.id)).toEqual([aPrivate.id, aShared.id]);
    expect((await listSavedSearches(b.id)).map((s) => s.id)).toEqual([aShared.id, bPrivate.id]);
  });
});

describe('deleteSavedSearch', () => {
  it('lets the owner delete', async () => {
    const a = await createUser();
    const s = await createSavedSearch(a.id, 'n', chart);
    await deleteSavedSearch(s.id, a.id);
    expect(await prisma.savedSearch.count({ where: { id: s.id } })).toBe(0);
  });

  it('throws ForbiddenError for a non-owner of a shared search', async () => {
    const a = await createUser();
    const b = await createUser();
    const s = await createSavedSearch(a.id, 'n', chart, true);
    await expect(deleteSavedSearch(s.id, b.id)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('throws NotFoundError for a missing id', async () => {
    const a = await createUser();
    await expect(deleteSavedSearch(999_999, a.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});
