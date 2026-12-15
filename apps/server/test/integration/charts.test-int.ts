/**
 * M4 tasks 67/78 — Bugzilla 5.2 old/new charts and collectstats.
 *
 * REST contract specified by this file:
 *   POST   /rest/series                 { name, category, subcategory, quicksearch,
 *                                         frequency, public? } -> 201 series
 *   GET    /rest/series                 -> { data: series[], total }
 *   GET    /rest/series/:id             -> series (owner or visible public only)
 *   PATCH  /rest/series/:id             -> updated series (owner/admin)
 *   DELETE /rest/series/:id             -> 204 (owner/admin)
 *   GET    /rest/series/categories      -> { data: [{ id, name, subcategories }] }
 *   POST   /rest/series/:id/subscription -> 201 first time, 200 when present
 *   DELETE /rest/series/:id/subscription -> 204; subscriptions are per viewer
 *   POST   /rest/collectstats           { date: YYYY-MM-DD } -> 200, admin only
 *   GET    /rest/chart/data?line=1,2&label=Combined&dateFrom=&dateTo=
 *       -> { dates: string[], lines: [{ label, values: (number|null)[] }] }
 *   GET    /rest/chart/old?productId=0&datasets=UNCONFIRMED
 *       -> { productId, datasets: [{ name, points: [{ date, value }] }] }
 *
 * A series also exposes id, ownerId, isPublic, subscribed and its category names.
 * Categories are created by name with their series and pruned when their last
 * series is deleted. Collection is explicit and request-scoped: creating a series,
 * building the app, or importing the collector never starts a timer or samples data.
 * New-series samples use the creator's current bug visibility. Old-chart reads hide
 * inaccessible products and their bugs, including from the all-products aggregate.
 *
 * Migration required before implementation: SeriesCategory, Series, SeriesData,
 * OldChartData, SeriesSubscription and CategoryGroupMap, with foreign keys for every
 * owner/category/series/user/group relationship. (seriesId,date) and
 * (seriesId,userId) are unique; old snapshots are unique per product/date/dataset.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RowDataPacket } from 'mysql2';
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
  type TestUser,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
  vi.restoreAllMocks();
});

type Auth = { user: TestUser; headers: { authorization: string } };

async function authed(groups: string[] = []): Promise<Auth> {
  const user = await createUser();
  for (const name of groups) {
    const wellKnown = name === 'admin' || name === 'editbugs' || name === 'chartgroup';
    const group = wellKnown
      ? await prisma.group.upsert({ where: { name }, create: { name }, update: {} })
      : await createGroupRow(`${name}-${user.id}`);
    await addToGroup(user.id, group.id);
  }
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

async function createSeries(
  auth: Auth,
  overrides: Record<string, unknown> = {},
): Promise<{ id: number; [key: string]: unknown }> {
  const res = await app.inject({
    method: 'POST',
    url: '/rest/series',
    headers: auth.headers,
    payload: {
      name: `Open ${auth.user.id}`,
      category: 'Triage',
      subcategory: 'Status',
      quicksearch: `chart-${auth.user.id}`,
      frequency: 7,
      ...overrides,
    },
  });
  expect(res.statusCode, res.body).toBe(201);
  return res.json();
}

async function collect(admin: Auth, date: string) {
  const res = await app.inject({
    method: 'POST',
    url: '/rest/collectstats',
    headers: admin.headers,
    payload: { date },
  });
  expect(res.statusCode, res.body).toBe(200);
  return res;
}

const chartData = (auth: Auth, query: string) =>
  app.inject({
    method: 'GET',
    url: `/rest/chart/data?${query}`,
    headers: auth.headers,
  });

describe('series and category CRUD', () => {
  it('requires authentication and creates, lists, updates and deletes an owned series and orphan categories', async () => {
    expect((await app.inject({ method: 'GET', url: '/rest/series' })).statusCode).toBe(401);
    const auth = await authed(['editbugs']);
    const series = await createSeries(auth);
    expect(series).toMatchObject({
      name: `Open ${auth.user.id}`,
      category: 'Triage',
      subcategory: 'Status',
      frequency: 7,
      ownerId: auth.user.id,
      isPublic: false,
      subscribed: false,
    });

    const listed = await app.inject({ method: 'GET', url: '/rest/series', headers: auth.headers });
    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toMatchObject({ total: 1, data: [{ id: series.id }] });

    const updated = await app.inject({
      method: 'PATCH',
      url: `/rest/series/${series.id}`,
      headers: auth.headers,
      payload: { name: 'Renamed open bugs', frequency: 14 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.json()).toMatchObject({
      id: series.id,
      name: 'Renamed open bugs',
      frequency: 14,
    });

    const categories = await app.inject({
      method: 'GET',
      url: '/rest/series/categories',
      headers: auth.headers,
    });
    expect(categories.statusCode).toBe(200);
    expect(categories.json().data).toEqual([
      expect.objectContaining({
        name: 'Triage',
        subcategories: [expect.objectContaining({ name: 'Status' })],
      }),
    ]);

    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: `/rest/series/${series.id}`,
          headers: auth.headers,
        })
      ).statusCode,
    ).toBe(204);
    expect(
      (await app.inject({ method: 'GET', url: `/rest/series/${series.id}`, headers: auth.headers }))
        .statusCode,
    ).toBe(404);
    const remaining = await app.inject({
      method: 'GET',
      url: '/rest/series/categories',
      headers: auth.headers,
    });
    expect(remaining.json()).toEqual({ data: [] });
  });

  it('retains a shared category until its final series is deleted', async () => {
    const auth = await authed(['editbugs']);
    const first = await createSeries(auth, { name: 'First' });
    const second = await createSeries(auth, { name: 'Second' });

    await app.inject({ method: 'DELETE', url: `/rest/series/${first.id}`, headers: auth.headers });
    const categories = await app.inject({
      method: 'GET',
      url: '/rest/series/categories',
      headers: auth.headers,
    });
    expect(categories.json().data).toHaveLength(1);
    expect(categories.json().data[0].name).toBe('Triage');

    await app.inject({ method: 'DELETE', url: `/rest/series/${second.id}`, headers: auth.headers });
    const empty = await app.inject({
      method: 'GET',
      url: '/rest/series/categories',
      headers: auth.headers,
    });
    expect(empty.json().data).toEqual([]);
  });

  it('rejects blank required fields, invalid cadence and unknown ids with an error envelope', async () => {
    const auth = await authed(['editbugs']);
    for (const payload of [
      { name: '', category: 'C', subcategory: 'S', quicksearch: 'q', frequency: 7 },
      { name: 'N', category: '', subcategory: 'S', quicksearch: 'q', frequency: 7 },
      { name: 'N', category: 'C', subcategory: '', quicksearch: 'q', frequency: 7 },
      { name: 'N', category: 'C', subcategory: 'S', quicksearch: '', frequency: 7 },
      { name: 'N', category: 'C', subcategory: 'S', quicksearch: 'q', frequency: 6 },
      { name: 'N', category: 'C', subcategory: 'S', quicksearch: 'q', frequency: -1 },
    ]) {
      const res = await app.inject({
        method: 'POST',
        url: '/rest/series',
        headers: auth.headers,
        payload,
      });
      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    }
    for (const url of ['/rest/series/999999', '/rest/chart/data?line=999999&label=Missing']) {
      const res = await app.inject({ method: 'GET', url, headers: auth.headers });
      expect(res.statusCode).toBe(404);
      expect(res.json()).toEqual({ error: true, code: 404, message: expect.any(String) });
    }
  });

  it('allows editbugs members to create series but requires admin for public series and sub-weekly cadence', async () => {
    const plain = await authed();
    const denied = await app.inject({
      method: 'POST',
      url: '/rest/series',
      headers: plain.headers,
      payload: { name: 'N', category: 'C', subcategory: 'S', quicksearch: 'q', frequency: 7 },
    });
    expect(denied.statusCode).toBe(403);

    const editor = await authed(['editbugs']);
    const attemptedPublic = await createSeries(editor, { public: true });
    expect(attemptedPublic.isPublic).toBe(false);

    const admin = await authed(['admin']);
    const dailyPublic = await createSeries(admin, {
      name: 'Daily public',
      public: true,
      frequency: 1,
    });
    expect(dailyPublic).toMatchObject({ isPublic: true, frequency: 1 });
  });
});

describe('series ownership and visibility', () => {
  it('hides private series from other users and permits only owner or admin modification', async () => {
    const owner = await authed(['editbugs']);
    const other = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const series = await createSeries(owner, { name: 'Owner secret series' });

    for (const method of ['GET', 'PATCH', 'DELETE'] as const) {
      const res = await app.inject({
        method,
        url: `/rest/series/${series.id}`,
        headers: other.headers,
        ...(method === 'PATCH' ? { payload: { name: 'Stolen' } } : {}),
      });
      expect(res.statusCode).toBe(404);
      expect(res.body).not.toContain('Owner secret series');
    }
    expect(
      (await app.inject({ method: 'GET', url: '/rest/series', headers: other.headers })).body,
    ).not.toContain('Owner secret series');

    const administered = await app.inject({
      method: 'PATCH',
      url: `/rest/series/${series.id}`,
      headers: admin.headers,
      payload: { name: 'Admin rename' },
    });
    expect(administered.statusCode).toBe(200);
    expect(administered.json().name).toBe('Admin rename');
  });

  it('rejects a non-admin owner patching frequency to daily (1)', async () => {
    const owner = await authed(['editbugs']);
    const series = await createSeries(owner);
    const res = await app.inject({
      method: 'PATCH',
      url: `/rest/series/${series.id}`,
      headers: owner.headers,
      payload: { frequency: 1 },
    });
    expect(res.statusCode).toBe(403);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${series.id}`,
          headers: owner.headers,
        })
      ).json().frequency,
    ).toBe(7);
  });

  it('exposes public series for charting without transferring ownership', async () => {
    const owner = await authed(['admin']);
    const viewer = await authed(['editbugs']);
    const series = await createSeries(owner, { name: 'Public status', public: true });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/series/${series.id}`,
      headers: viewer.headers,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: series.id, ownerId: owner.user.id });
    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: `/rest/series/${series.id}`,
          headers: viewer.headers,
        })
      ).statusCode,
    ).toBe(403);
  });
});

describe('restricted series categories (imported category_group_map)', () => {
  async function restrictCategory(categoryName: string, groupId: number) {
    const category = await prisma.seriesCategory.findUniqueOrThrow({
      where: { name: categoryName },
    });
    await prisma.categoryGroupMap.create({ data: { categoryId: category.id, groupId } });
  }

  it('hides restricted-category series from nonmembers but shows them to active group members and the owner', async () => {
    const owner = await authed(['admin']);
    const member = await authed();
    const outsider = await authed();
    const group = await createGroupRow(`restrict-${owner.user.id}`);
    await addToGroup(member.user.id, group.id);
    const pub = await createSeries(owner, {
      name: 'Restricted public',
      category: 'RestrictedCat',
      public: true,
    });
    const priv = await createSeries(owner, {
      name: 'Restricted private',
      category: 'RestrictedCat',
    });
    await restrictCategory('RestrictedCat', group.id);

    const outsiderRes = await app.inject({
      method: 'GET',
      url: '/rest/series',
      headers: outsider.headers,
    });
    expect(outsiderRes.body).not.toContain('Restricted public');
    expect(outsiderRes.body).not.toContain('Restricted private');
    expect(outsiderRes.body).not.toContain(`chart-${owner.user.id}`);

    // 5.2 rule: the mapped groups gate the category's PUBLIC series; a private
    // series stays owner-only, even for a member of every mapped group.
    const memberRes = await app.inject({
      method: 'GET',
      url: '/rest/series',
      headers: member.headers,
    });
    const memberIds = memberRes.json().data.map((s: { id: number }) => s.id);
    expect(memberIds).toEqual(expect.arrayContaining([pub.id]));
    expect(memberIds).not.toContain(priv.id);

    const ownerRes = await app.inject({
      method: 'GET',
      url: '/rest/series',
      headers: owner.headers,
    });
    const ownerIds = ownerRes.json().data.map((s: { id: number }) => s.id);
    expect(ownerIds).toEqual(expect.arrayContaining([pub.id, priv.id]));
  });

  it('hides a restricted category (name and subcategories) from nonmembers but not from members or the owner', async () => {
    const owner = await authed(['admin']);
    const member = await authed();
    const outsider = await authed();
    const group = await createGroupRow(`restrictcat-${owner.user.id}`);
    await addToGroup(member.user.id, group.id);
    const catName = `SecCat${owner.user.id}`;
    await createSeries(owner, { name: 'In restricted cat', category: catName, public: true });
    await restrictCategory(catName, group.id);

    const list = (headers: { authorization: string }) =>
      app.inject({ method: 'GET', url: '/rest/series/categories', headers });

    const outsiderRes = await list(outsider.headers);
    expect(outsiderRes.body).not.toContain(catName);

    const memberRes = await list(member.headers);
    expect(memberRes.json().data).toEqual([
      expect.objectContaining({
        name: catName,
        subcategories: [expect.objectContaining({ name: 'Status' })],
      }),
    ]);

    const ownerRes = await list(owner.headers);
    expect(ownerRes.json().data).toEqual([
      expect.objectContaining({
        name: catName,
        subcategories: [expect.objectContaining({ name: 'Status' })],
      }),
    ]);
  });

  it('requires membership in EVERY mapped group of a restricted category (one of two is not enough)', async () => {
    const owner = await authed(['admin']);
    const oneGroup = await authed();
    const bothGroups = await authed();
    const groupA = await createGroupRow(`twogroups-a-${owner.user.id}`);
    const groupB = await createGroupRow(`twogroups-b-${owner.user.id}`);
    await addToGroup(oneGroup.user.id, groupA.id);
    await addToGroup(bothGroups.user.id, groupA.id);
    await addToGroup(bothGroups.user.id, groupB.id);
    const catName = `TwoGroups${owner.user.id}`;
    const pub = await createSeries(owner, {
      name: 'Two groups public',
      category: catName,
      public: true,
    });
    await restrictCategory(catName, groupA.id);
    const category = await prisma.seriesCategory.findUniqueOrThrow({ where: { name: catName } });
    await prisma.categoryGroupMap.create({ data: { categoryId: category.id, groupId: groupB.id } });

    // One of the two mapped groups is not enough: no list entry, no read, no category.
    const oneRes = await app.inject({
      method: 'GET',
      url: '/rest/series',
      headers: oneGroup.headers,
    });
    expect(oneRes.body).not.toContain('Two groups public');
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${pub.id}`,
          headers: oneGroup.headers,
        })
      ).statusCode,
    ).toBe(404);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: '/rest/series/categories',
          headers: oneGroup.headers,
        })
      ).body,
    ).not.toContain(catName);

    // Belonging to every mapped group is enough for the public series.
    const bothRes = await app.inject({
      method: 'GET',
      url: '/rest/series',
      headers: bothGroups.headers,
    });
    const bothIds = bothRes.json().data.map((s: { id: number }) => s.id);
    expect(bothIds).toEqual(expect.arrayContaining([pub.id]));
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${pub.id}`,
          headers: bothGroups.headers,
        })
      ).statusCode,
    ).toBe(200);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: '/rest/series/categories',
          headers: bothGroups.headers,
        })
      ).body,
    ).toContain(catName);
  });

  it('never shows a restricted-category private series to a viewer in every mapped group', async () => {
    const owner = await authed(['admin']);
    const fullMember = await authed();
    const groupA = await createGroupRow(`twopriv-a-${owner.user.id}`);
    const groupB = await createGroupRow(`twopriv-b-${owner.user.id}`);
    await addToGroup(fullMember.user.id, groupA.id);
    await addToGroup(fullMember.user.id, groupB.id);
    const catName = `TwoPriv${owner.user.id}`;
    const priv = await createSeries(owner, { name: 'Two groups private', category: catName });
    await restrictCategory(catName, groupA.id);
    const category = await prisma.seriesCategory.findUniqueOrThrow({ where: { name: catName } });
    await prisma.categoryGroupMap.create({ data: { categoryId: category.id, groupId: groupB.id } });

    // 5.2: a non-owner reads only public series, even in a fully matched
    // restricted category; the owner still sees their own.
    const res = await app.inject({
      method: 'GET',
      url: '/rest/series',
      headers: fullMember.headers,
    });
    expect(res.body).not.toContain('Two groups private');
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${priv.id}`,
          headers: fullMember.headers,
        })
      ).statusCode,
    ).toBe(404);
    expect(
      (await app.inject({ method: 'GET', url: '/rest/series', headers: owner.headers })).body,
    ).toContain('Two groups private');
  });

  it('refuses a subscription from a viewer in only one of two mapped groups and allows one in every group', async () => {
    const owner = await authed(['admin']);
    const oneGroup = await authed();
    const bothGroups = await authed();
    const groupA = await createGroupRow(`twosub-a-${owner.user.id}`);
    const groupB = await createGroupRow(`twosub-b-${owner.user.id}`);
    await addToGroup(oneGroup.user.id, groupA.id);
    await addToGroup(bothGroups.user.id, groupA.id);
    await addToGroup(bothGroups.user.id, groupB.id);
    const catName = `TwoSub${owner.user.id}`;
    const pub = await createSeries(owner, {
      name: 'Two groups sub',
      category: catName,
      public: true,
    });
    await restrictCategory(catName, groupA.id);
    const category = await prisma.seriesCategory.findUniqueOrThrow({ where: { name: catName } });
    await prisma.categoryGroupMap.create({ data: { categoryId: category.id, groupId: groupB.id } });

    const denied = await app.inject({
      method: 'POST',
      url: `/rest/series/${pub.id}/subscription`,
      headers: oneGroup.headers,
    });
    expect(denied.statusCode).toBe(404);
    expect(denied.json()).toEqual({ error: true, code: 404, message: expect.any(String) });

    const allowed = await app.inject({
      method: 'POST',
      url: `/rest/series/${pub.id}/subscription`,
      headers: bothGroups.headers,
    });
    expect(allowed.statusCode).toBe(201);
  });

  it('returns 404 for a restricted public series to nonmembers while members, the owner and admins read it', async () => {
    const owner = await authed(['admin']);
    const member = await authed();
    const outsider = await authed();
    const admin = await authed(['admin']);
    const group = await createGroupRow(`restrictpub-${owner.user.id}`);
    await addToGroup(member.user.id, group.id);
    const catName = `PubSec${owner.user.id}`;
    const series = await createSeries(owner, {
      name: 'Public restricted',
      category: catName,
      public: true,
    });
    await restrictCategory(catName, group.id);

    const outsiderRes = await app.inject({
      method: 'GET',
      url: `/rest/series/${series.id}`,
      headers: outsider.headers,
    });
    expect(outsiderRes.statusCode).toBe(404);
    expect(outsiderRes.body).not.toContain('Public restricted');
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${series.id}`,
          headers: member.headers,
        })
      ).statusCode,
    ).toBe(200);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${series.id}`,
          headers: owner.headers,
        })
      ).statusCode,
    ).toBe(200);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${series.id}`,
          headers: admin.headers,
        })
      ).statusCode,
    ).toBe(200);
  });
});

describe('public series scope safety', () => {
  it('fails closed (no count leak) when a viewer cannot see the owner scope of a public series', async () => {
    const owner = await authed(['admin']);
    const viewer = await authed(['editbugs']);
    const hidden = await createTaxonomy(`pubhid${owner.user.id}`);
    const group = await createGroupRow(`pub-secret-${owner.user.id}`);
    await setControl(hidden.product.id, group.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    await addToGroup(owner.user.id, group.id);
    const query = `chart-${owner.user.id}`;
    await insertBug(hidden, { summary: query });
    const series = await createSeries(owner, { name: 'Public hidden-backed', public: true });
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    await collect(owner, dueDay);

    const own = await chartData(owner, `line=${series.id}&label=X`);
    expect(own.statusCode).toBe(200);
    expect(own.json().lines[0].values).toEqual([1]);

    const res = await chartData(viewer, `line=${series.id}&label=X`);
    expect(res.statusCode).toBe(404);
    expect(res.body).not.toContain('Public hidden-backed');
  });
});

describe('explicit old/new collectstats and chart data', () => {
  it('does not sample at series creation and replaces same-day samples instead of duplicating them', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const taxonomy = await createTaxonomy(`chart${owner.user.id}`);
    const quicksearch = `chart-${owner.user.id}`;
    await insertBug(taxonomy, { summary: quicksearch });
    await insertBug(taxonomy, { summary: quicksearch });
    const series = await createSeries(owner);
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    const nextDueDay = new Date(Date.UTC(2026, 0, 8 + offset + 7)).toISOString().slice(0, 10);

    const before = await chartData(owner, `line=${series.id}&label=Open`);
    expect(before.statusCode).toBe(200);
    expect(before.json()).toEqual({ dates: [], lines: [{ label: 'Open', values: [] }] });

    await collect(admin, dueDay);
    await insertBug(taxonomy, { summary: quicksearch });
    await collect(admin, dueDay);
    const sameDay = await chartData(owner, `line=${series.id}&label=Open`);
    expect(sameDay.json()).toEqual({ dates: [dueDay], lines: [{ label: 'Open', values: [3] }] });

    await collect(admin, nextDueDay);
    const nextDay = await chartData(owner, `line=${series.id}&label=Open`);
    expect(nextDay.json()).toEqual({
      dates: [dueDay, nextDueDay],
      lines: [{ label: 'Open', values: [3, 3] }],
    });
  });

  it('collects a weekly series only on its distributed due day', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const series = await createSeries(owner);
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    const notDueDay = new Date(Date.UTC(2026, 0, 8 + offset + 1)).toISOString().slice(0, 10);

    await collect(admin, notDueDay);
    expect((await chartData(owner, `line=${series.id}&label=Open`)).json().dates).toEqual([]);
    await collect(admin, dueDay);
    expect((await chartData(owner, `line=${series.id}&label=Open`)).json().dates).toEqual([dueDay]);
  });

  it('sums selected series into chart lines and validates date bounds', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const first = await createSeries(owner, { name: 'First' });
    const second = await createSeries(owner, { name: 'Second' });
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const dueFor = (seriesId: number, frequency: number) => {
      const offset = (frequency - ((epochDay + seriesId) % frequency)) % frequency;
      return new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    };
    const firstDue = dueFor(first.id as number, first.frequency as number);
    const secondDue = dueFor(second.id as number, second.frequency as number);
    await collect(admin, firstDue);
    await collect(admin, secondDue);

    const expectedDates = [...new Set([firstDue, secondDue])].sort();
    const res = await chartData(
      owner,
      `line=${first.id},${second.id}&label=Combined&dateFrom=${expectedDates[0]}&dateTo=${expectedDates[expectedDates.length - 1]}`,
    );
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      dates: expectedDates,
      lines: [{ label: 'Combined', values: expectedDates.map(() => 0) }],
    });
    for (const query of [
      `line=${first.id}&dateFrom=not-a-date`,
      `line=${first.id}&dateFrom=2026-01-09&dateTo=2026-01-08`,
    ]) {
      const invalid = await chartData(owner, query);
      expect(invalid.statusCode).toBe(400);
      expect(invalid.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    }
  });

  it('uses the series creator visibility at collection time and never leaks hidden bugs or products', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const visible = await createTaxonomy(`visible${owner.user.id}`);
    const hidden = await createTaxonomy(`hidden${owner.user.id}`);
    const group = await createGroupRow(`chart-secret-${owner.user.id}`);
    await setControl(hidden.product.id, group.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    const query = `chart-${owner.user.id}`;
    await insertBug(visible, { summary: query });
    await insertBug(hidden, { summary: query });
    const series = await createSeries(owner);
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    await collect(admin, dueDay);

    const chart = await chartData(owner, `line=${series.id}&label=Visible only`);
    expect(chart.json().lines[0].values).toEqual([1]);
    const oldAll = await app.inject({
      method: 'GET',
      url: '/rest/chart/old?productId=0&datasets=UNCONFIRMED',
      headers: owner.headers,
    });
    expect(oldAll.statusCode).toBe(200);
    expect(oldAll.json().datasets[0].points).toEqual([{ date: dueDay, value: 1 }]);
    expect(oldAll.body).not.toContain(hidden.product.name);
    const oldHidden = await app.inject({
      method: 'GET',
      url: `/rest/chart/old?productId=${hidden.product.id}&datasets=UNCONFIRMED`,
      headers: owner.headers,
    });
    expect(oldHidden.statusCode).toBe(404);
    expect(oldHidden.body).not.toContain(hidden.product.name);
  });

  it('has no import-time scheduler side effect', async () => {
    const timer = vi.spyOn(globalThis, 'setInterval');
    const modulePath = '../../src/charts/collectstats';
    try {
      await import(modulePath);
    } catch {
      throw new Error('request-scoped collectstats module is not implemented');
    }
    expect(timer).not.toHaveBeenCalled();
  });
});

describe('collection hardening', () => {
  it('deletes a stale zero sample on same-date recollection', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const taxonomy = await createTaxonomy(`stale${owner.user.id}`);
    const quicksearch = `chart-${owner.user.id}`;
    const bug = await insertBug(taxonomy, { summary: quicksearch });
    const series = await createSeries(owner);
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);

    await collect(admin, dueDay);
    expect((await chartData(owner, `line=${series.id}&label=Open`)).json().lines[0].values).toEqual(
      [1],
    );

    await prisma.bug.delete({ where: { id: bug.id } });
    await collect(admin, dueDay);
    const after = await chartData(owner, `line=${series.id}&label=Open`);
    // Overwritten to zero, not deleted, so the date still renders.
    expect(after.json()).toEqual({ dates: [dueDay], lines: [{ label: 'Open', values: [0] }] });

    // Stale old-chart snapshots for the same product/date must not linger either.
    const weekly = await app.inject({
      method: 'GET',
      url: `/rest/report/weekly?weeks=1&end=${dueDay}`,
      headers: owner.headers,
    });
    expect(weekly.statusCode).toBe(200);
    expect(weekly.json().data).toEqual([]);
  });

  it('isolates an invalid series and returns per-series errors while still collecting the valid ones', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const taxonomy = await createTaxonomy(`iso${owner.user.id}`);
    const quicksearch = `chart-${owner.user.id}`;
    await insertBug(taxonomy, { summary: quicksearch });
    const valid = await createSeries(owner, { name: 'Valid' });
    const validRow = await prisma.series.findUnique({ where: { id: valid.id } });
    const bad = await prisma.series.create({
      data: {
        name: 'Bad',
        categoryId: validRow!.categoryId,
        subcategory: 'S',
        quicksearch: 'chart-bad-marker-xyz',
        frequency: 7,
        ownerId: owner.user.id,
        isPublic: false,
      },
    });
    // Make exactly this series fail during collection (its query references the
    // marker quicksearch); everything else stays unmocked.
    const realCount = prisma.bug.count.bind(prisma.bug);
    vi.spyOn(prisma.bug, 'count').mockImplementation(async (args: any) => {
      if (JSON.stringify(args).includes('chart-bad-marker-xyz'))
        throw new Error('simulated collection failure');
      return realCount(args);
    });
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const dueFor = (id: number) => {
      const offset = (7 - ((epochDay + id) % 7)) % 7;
      return new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    };
    const validDue = dueFor(valid.id);
    const badDue = dueFor(bad.id);

    const res = await app.inject({
      method: 'POST',
      url: '/rest/collectstats',
      headers: admin.headers,
      payload: { date: badDue },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.errors).toEqual([
      expect.objectContaining({ seriesId: bad.id, message: expect.any(String) }),
    ]);

    await app.inject({
      method: 'POST',
      url: '/rest/collectstats',
      headers: admin.headers,
      payload: { date: validDue },
    });
    expect((await chartData(owner, `line=${valid.id}&label=Open`)).json().lines[0].values).toEqual([
      1,
    ]);
  });

  it('serializes concurrent collection for a date into a single run', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const taxonomy = await createTaxonomy(`conc${owner.user.id}`);
    await insertBug(taxonomy, { summary: `chart-${owner.user.id}` });
    const series = await createSeries(owner);
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);

    const [r1, r2] = await Promise.all([
      app.inject({
        method: 'POST',
        url: '/rest/collectstats',
        headers: admin.headers,
        payload: { date: dueDay },
      }),
      app.inject({
        method: 'POST',
        url: '/rest/collectstats',
        headers: admin.headers,
        payload: { date: dueDay },
      }),
    ]);
    expect(r1.statusCode).toBe(200);
    expect(r2.statusCode).toBe(200);
    const rows = await prisma.seriesData.findMany({ where: { seriesId: series.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0].value).toBe(1);
  });

  it('rejects impossible calendar dates', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const series = await createSeries(owner);
    const badCollect = await app.inject({
      method: 'POST',
      url: '/rest/collectstats',
      headers: admin.headers,
      payload: { date: '2026-02-30' },
    });
    expect(badCollect.statusCode).toBe(400);
    for (const query of [
      `line=${series.id}&dateFrom=2026-02-30`,
      `line=${series.id}&dateTo=2026-02-30`,
      `line=${series.id}&dateFrom=2026-13-01`,
    ]) {
      const res = await chartData(owner, query);
      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    }
  });

  it('bounds name and quicksearch to 191 characters with a 400', async () => {
    const owner = await authed(['editbugs']);
    const long = 'x'.repeat(192);
    const base = { category: 'C', subcategory: 'S', quicksearch: 'q', frequency: 7 };
    for (const payload of [
      { ...base, name: long, quicksearch: 'q' },
      { ...base, name: 'N', quicksearch: long },
    ]) {
      const res = await app.inject({
        method: 'POST',
        url: '/rest/series',
        headers: owner.headers,
        payload,
      });
      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    }
    const series = await createSeries(owner);
    const res = await app.inject({
      method: 'PATCH',
      url: `/rest/series/${series.id}`,
      headers: owner.headers,
      payload: { name: long },
    });
    expect(res.statusCode).toBe(400);
  });

  it('prunes only the deleted series category, not other orphan categories', async () => {
    const owner = await authed(['editbugs']);
    const inA = await createSeries(owner, { name: 'In A', category: 'CatA' });
    const inB = await createSeries(owner, { name: 'In B', category: 'CatB' });
    await prisma.series.delete({ where: { id: inB.id } });
    expect((await prisma.seriesCategory.findUnique({ where: { name: 'CatB' } })) === null).toBe(
      false,
    );
    await app.inject({ method: 'DELETE', url: `/rest/series/${inA.id}`, headers: owner.headers });
    expect(await prisma.seriesCategory.findUnique({ where: { name: 'CatA' } })).toBeNull();
    expect(await prisma.seriesCategory.findUnique({ where: { name: 'CatB' } })).not.toBeNull();
  });

  it('returns ONE aggregated line summing comma-separated series', async () => {
    const owner = await authed(['editbugs']);
    const first = await createSeries(owner, { name: 'First' });
    const second = await createSeries(owner, { name: 'Second' });
    await prisma.seriesData.createMany({
      data: [
        { seriesId: first.id, date: '2026-01-08', value: 3 },
        { seriesId: second.id, date: '2026-01-08', value: 4 },
        { seriesId: first.id, date: '2026-01-15', value: 5 },
      ],
    });

    const res = await chartData(owner, `line=${first.id},${second.id}&label=Combined`);
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      dates: ['2026-01-08', '2026-01-15'],
      lines: [{ label: 'Combined', values: [7, 5] }],
    });
  });

  it('dedupes repeated chart line ids instead of summing a series twice', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const taxonomy = await createTaxonomy(`dedupe${owner.user.id}`);
    await insertBug(taxonomy, { summary: `chart-${owner.user.id}` });
    const series = await createSeries(owner);
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    await collect(admin, dueDay);
    const res = await chartData(owner, `line=${series.id},${series.id}&label=Open`);
    expect(res.json().lines[0].values).toEqual([1]);
  });
});

describe('per-user chart subscriptions', () => {
  it('subscribes idempotently, lists only the viewer subscription and unsubscribes without affecting others', async () => {
    const owner = await authed(['admin']);
    const viewer = await authed(['editbugs']);
    const series = await createSeries(owner, { public: true });

    const first = await app.inject({
      method: 'POST',
      url: `/rest/series/${series.id}/subscription`,
      headers: viewer.headers,
    });
    expect(first.statusCode).toBe(201);
    const duplicate = await app.inject({
      method: 'POST',
      url: `/rest/series/${series.id}/subscription`,
      headers: viewer.headers,
    });
    expect(duplicate.statusCode).toBe(200);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${series.id}`,
          headers: viewer.headers,
        })
      ).json().subscribed,
    ).toBe(true);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${series.id}`,
          headers: owner.headers,
        })
      ).json().subscribed,
    ).toBe(false);

    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: `/rest/series/${series.id}/subscription`,
          headers: viewer.headers,
        })
      ).statusCode,
    ).toBe(204);
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/series/${series.id}`,
          headers: viewer.headers,
        })
      ).json().subscribed,
    ).toBe(false);
  });

  it('does not allow subscribing to private or nonexistent series and returns 404 for an absent subscription', async () => {
    const owner = await authed(['editbugs']);
    const viewer = await authed(['editbugs']);
    const series = await createSeries(owner);
    for (const id of [series.id, 999999]) {
      const res = await app.inject({
        method: 'POST',
        url: `/rest/series/${id}/subscription`,
        headers: viewer.headers,
      });
      expect(res.statusCode).toBe(404);
      expect(res.json()).toEqual({ error: true, code: 404, message: expect.any(String) });
    }
    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: `/rest/series/${series.id}/subscription`,
          headers: owner.headers,
        })
      ).statusCode,
    ).toBe(404);
  });
});

describe('charts migration', () => {
  it('creates the relational tables needed for snapshots, categories and subscriptions', async () => {
    const rows = await prisma.$queryRaw<{ tableName: string }[]>`
      SELECT TABLE_NAME AS tableName FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME IN ('SeriesCategory', 'Series', 'SeriesData', 'OldChartData', 'SeriesSubscription', 'CategoryGroupMap')
    `;
    expect(rows.map((row) => row.tableName).sort()).toEqual([
      'CategoryGroupMap',
      'OldChartData',
      'Series',
      'SeriesCategory',
      'SeriesData',
      'SeriesSubscription',
    ]);
  });
});

describe('collection hardening — DB per-date lock', () => {
  it('serializes concurrent collection across independent module state via a DB lock', async () => {
    const owner = await authed(['editbugs']);
    const admin = await authed(['admin']);
    const taxonomy = await createTaxonomy(`dblock${owner.user.id}`);
    await insertBug(taxonomy, { summary: `chart-${owner.user.id}` });
    const series = await createSeries(owner);
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);

    // Direct concurrent calls that bypass any in-process bookkeeping.
    const { collectStats } = await import('../../src/charts/collectstats');

    const [r1, r2] = await Promise.all([collectStats(dueDay), collectStats(dueDay)]);
    expect(r1.errors).toEqual([]);
    expect(r2.errors).toEqual([]);

    const rows = await prisma.seriesData.findMany({ where: { seriesId: series.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0].value).toBe(1);

    // Lock released: a follow-up collection works.
    const r3 = await collectStats(dueDay);
    expect(r3.errors).toEqual([]);
  });
});

describe('collection lock release regression', () => {
  async function lockFree(date: string): Promise<boolean> {
    const mysql = await import('mysql2/promise');
    const conn = await mysql.createConnection(process.env.DATABASE_URL!);
    try {
      const [rows] = await conn.query<RowDataPacket[]>('SELECT IS_FREE_LOCK(?) AS free', [
        `typezilla:collectstats:${date}`,
      ]);
      return Number(rows[0]?.free) === 1;
    } finally {
      await conn.end();
    }
  }

  it('releases the per-date lock after a long/erroring collection and allows a subsequent successful collection', async () => {
    const owner = await authed(['editbugs']);
    const taxonomy = await createTaxonomy(`releaser-${owner.user.id}`);
    await insertBug(taxonomy, { summary: `chart-${owner.user.id}` });
    const series = await createSeries(owner);
    // Isolated date pool: MySQL user locks (GET_LOCK) are server-global across
    // every worker's schema, so the derived January dates could collide with
    // another file's collection. No other test collects in June 2026.
    const epochDay = Date.UTC(2026, 5, 1) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 5, 1 + offset)).toISOString().slice(0, 10);

    const { collectStats } = await import('../../src/charts/collectstats');

    // Force a collection-level (non-series-isolated) failure that outlives the
    // 5s Prisma interactive-transaction budget the old implementation relied
    // on (shortest reliable hold: 5.1s). The per-date lock must still be
    // released so a later collection for the same date succeeds.
    vi.spyOn(prisma.bug, 'groupBy').mockImplementationOnce((async () => {
      await new Promise((r) => setTimeout(r, 5100));
      throw new Error('simulated old-chart failure');
    }) as never);
    await expect(collectStats(dueDay)).rejects.toThrow();

    expect(await lockFree(dueDay)).toBe(true);
    const r = await collectStats(dueDay);
    expect(r.errors).toEqual([]);
    expect((await chartData(owner, `line=${series.id}&label=Open`)).json().lines[0].values).toEqual(
      [1],
    );
    expect(await lockFree(dueDay)).toBe(true);
  }, 60_000);

  it('rejects on lock timeout without touching the external holder’s lock, then succeeds after it releases', async () => {
    const owner = await authed(['editbugs']);
    const taxonomy = await createTaxonomy(`timeout-${owner.user.id}`);
    await insertBug(taxonomy, { summary: `chart-${owner.user.id}` });
    const series = await createSeries(owner);
    // Isolated date pool (see the lock-release test above): this 30s external
    // holder must never contend with another file's collection for the same
    // lock name.
    const epochDay = Date.UTC(2026, 5, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 5, 8 + offset)).toISOString().slice(0, 10);

    const mysql = await import('mysql2/promise');
    const holder = await mysql.createConnection(process.env.DATABASE_URL!);
    try {
      const [rows] = await holder.query<RowDataPacket[]>('SELECT GET_LOCK(?, 30) AS r', [
        `typezilla:collectstats:${dueDay}`,
      ]);
      expect(Number(rows[0]?.r)).toBe(1);

      const { collectStats } = await import('../../src/charts/collectstats');
      await expect(collectStats(dueDay)).rejects.toThrow();
      // External holder still owns the lock.
      const [still] = await holder.query<RowDataPacket[]>('SELECT IS_USED_LOCK(?) AS r', [
        `typezilla:collectstats:${dueDay}`,
      ]);
      expect(Number(still[0]?.r)).not.toBe(0);

      await holder.query('SELECT RELEASE_LOCK(?)', [`typezilla:collectstats:${dueDay}`]);

      const r = await collectStats(dueDay);
      expect(r.errors).toEqual([]);
      expect(
        (await chartData(owner, `line=${series.id}&label=Open`)).json().lines[0].values,
      ).toEqual([1]);
    } finally {
      await holder.end();
    }
  }, 60_000);
});

describe('public series scope safety — fail-closed', () => {
  it('denies an ordinary non-owner without counts even with equal products and groups (secret bug group)', async () => {
    const owner = await authed(['admin']);
    const viewer = await authed(['editbugs']);
    const taxonomy = await createTaxonomy(`secgrp${owner.user.id}`);
    const secret = await createGroupRow(`secret-${owner.user.id}`);
    // Visible product, but the bug is restricted by a secret group.
    const bug = await insertBug(taxonomy, { summary: `chart-${owner.user.id}` });
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: secret.id } });
    await addToGroup(owner.user.id, secret.id);
    const series = await createSeries(owner, { name: 'Public secret-group series', public: true });
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    await collect(owner, dueDay);

    const own = await chartData(owner, `line=${series.id}&label=X`);
    expect(own.statusCode).toBe(200);
    expect(own.json().lines[0].values).toEqual([1]);

    const res = await chartData(viewer, `line=${series.id}&label=X`);
    expect(res.statusCode).toBe(404);
    expect(res.body).not.toContain('Public secret-group series');
    expect(res.body).not.toContain('1');
  });

  it('allows admin viewers the counts for a public series', async () => {
    const owner = await authed(['admin']);
    const adminViewer = await authed(['admin']);
    const taxonomy = await createTaxonomy(`secgrp-admin${owner.user.id}`);
    await insertBug(taxonomy, { summary: `chart-${owner.user.id}` });
    const series = await createSeries(owner, { name: 'Public admin-viewable', public: true });
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + series.id) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);
    await collect(owner, dueDay);

    const res = await chartData(adminViewer, `line=${series.id}&label=X`);
    expect(res.statusCode).toBe(200);
    expect(res.json().lines[0].values).toEqual([1]);
  });
});

describe('chart input validation', () => {
  it('rejects non-positive line ids and caps the number of lines', async () => {
    const owner = await authed(['editbugs']);
    const series = await createSeries(owner);
    const bad = await chartData(owner, 'line=0&label=X');
    expect(bad.statusCode).toBe(400);
    const tooMany = Array.from({ length: 11 }, (_, i) => i + 1).join(',');
    const res = await chartData(owner, `line=${tooMany}&label=X`);
    expect(res.statusCode).toBe(400);
    const ok = await chartData(owner, `line=${series.id}&label=X`);
    expect(ok.statusCode).toBe(200);
  });

  it('caps the number of datasets in old chart requests', async () => {
    const owner = await authed(['editbugs']);
    const datasets = Array.from({ length: 21 }, (_, i) => `UNCONFIRMED${i}`).join(',');
    const res = await app.inject({
      method: 'GET',
      url: `/rest/chart/old?productId=0&datasets=${datasets}`,
      headers: owner.headers,
    });
    expect(res.statusCode).toBe(400);
  });
});
