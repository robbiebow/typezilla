/**
 * M4 task 68/79 — weekly standard report derived from collected chart snapshots.
 *
 * GET /rest/report/weekly?productId=0&weeks=2&end=2026-01-14 requires login and
 * returns { productId, data: [{ weekEnding, open, resolved, total }], total }.
 * Rows are chronological, one per seven-day window ending at `end` (then
 * end-7, end-14, …); each row reports the latest snapshot inside its window, so
 * daily snapshots do not become daily rows labelled weekEnding. `open` sums open
 * statuses (UNCONFIRMED, NEW, ASSIGNED, REOPENED); `resolved` sums RESOLVED,
 * VERIFIED and CLOSED regardless of resolution; total is their sum. It reads old
 * collectstats snapshots, not live bugs. Product 0 aggregates only products visible
 * to the requester; an inaccessible/unknown product is 404. weeks defaults to 8,
 * accepts 1..52; end is an ISO date anchoring the latest window (default: the
 * latest collected date).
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
  type TestUser,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

type Auth = { user: TestUser; headers: { authorization: string } };
async function authed(admin = false): Promise<Auth> {
  const user = await createUser();
  if (admin) {
    const group = await prisma.group.upsert({
      where: { name: 'admin' },
      create: { name: 'admin' },
      update: {},
    });
    await addToGroup(user.id, group.id);
  }
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

async function snapshot(admin: Auth, date: string) {
  const res = await app.inject({
    method: 'POST',
    url: '/rest/collectstats',
    headers: admin.headers,
    payload: { date },
  });
  expect(res.statusCode, res.body).toBe(200);
}

const weekly = (auth: Auth, query = '') =>
  app.inject({
    method: 'GET',
    url: `/rest/report/weekly${query ? `?${query}` : ''}`,
    headers: auth.headers,
  });

describe('GET /rest/report/weekly', () => {
  it('requires login and derives chronological weekly open, resolved and total counts from old-chart series', async () => {
    expect((await app.inject({ method: 'GET', url: '/rest/report/weekly' })).statusCode).toBe(401);
    const viewer = await authed();
    const admin = await authed(true);
    const taxonomy = await createTaxonomy('weekly');
    const bug = await insertBug(taxonomy, { status: 'NEW' });
    await snapshot(admin, '2026-01-07');
    await prisma.bug.update({
      where: { id: bug.id },
      data: { status: 'RESOLVED', resolution: 'FIXED' },
    });
    await snapshot(admin, '2026-01-14');

    const res = await weekly(viewer, 'weeks=2&end=2026-01-14');

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      productId: 0,
      data: [
        { weekEnding: '2026-01-07', open: 1, resolved: 0, total: 1 },
        { weekEnding: '2026-01-14', open: 0, resolved: 1, total: 1 },
      ],
      total: 2,
    });
  });

  it('groups daily snapshots into seven-day windows instead of one row per collected day', async () => {
    const viewer = await authed();
    const admin = await authed(true);
    const taxonomy = await createTaxonomy('weeklydaily');
    await insertBug(taxonomy, { status: 'NEW' });
    // One snapshot per day across a full seven-day window.
    for (let day = 8; day <= 14; day++) {
      await snapshot(admin, `2026-01-${String(day).padStart(2, '0')}`);
    }

    const res = await weekly(viewer, 'weeks=2&end=2026-01-14');

    expect(res.statusCode).toBe(200);
    // All seven daily snapshots fall in the window ending 2026-01-14; the
    // earlier window has no snapshots and is omitted. Counts stay the snapshot
    // values (the latest in the window), not a sum of the seven daily rows.
    expect(res.json().data).toEqual([{ weekEnding: '2026-01-14', open: 1, resolved: 0, total: 1 }]);
    expect(res.json().total).toBe(1);
  });

  it('does not change a previously collected week when live bugs change without another collection', async () => {
    const viewer = await authed();
    const admin = await authed(true);
    const taxonomy = await createTaxonomy('weeklyimmutable');
    const bug = await insertBug(taxonomy, { status: 'UNCONFIRMED' });
    await snapshot(admin, '2026-01-07');
    await prisma.bug.update({
      where: { id: bug.id },
      data: { status: 'CLOSED', resolution: 'FIXED' },
    });

    const res = await weekly(viewer, 'weeks=1&end=2026-01-07');

    expect(res.statusCode).toBe(200);
    expect(res.json().data).toEqual([{ weekEnding: '2026-01-07', open: 1, resolved: 0, total: 1 }]);
  });

  it('returns an empty report when no weekly snapshots exist', async () => {
    const viewer = await authed();

    const res = await weekly(viewer, 'weeks=8&end=2026-01-14');

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ productId: 0, data: [], total: 0 });
  });

  it('excludes hidden products and their bugs from all-products and rejects direct hidden-product access', async () => {
    const viewer = await authed();
    const admin = await authed(true);
    const visible = await createTaxonomy('weeklyvisible');
    const hidden = await createTaxonomy('weeklyhidden');
    const group = await createGroupRow('weekly-secret');
    await setControl(hidden.product.id, group.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    await insertBug(visible);
    await insertBug(hidden);
    await snapshot(admin, '2026-01-07');

    const all = await weekly(viewer, 'weeks=1&end=2026-01-07');
    expect(all.statusCode).toBe(200);
    expect(all.json().data).toEqual([{ weekEnding: '2026-01-07', open: 1, resolved: 0, total: 1 }]);
    expect(all.body).not.toContain(hidden.product.name);

    const denied = await weekly(viewer, `productId=${hidden.product.id}&weeks=1&end=2026-01-07`);
    expect(denied.statusCode).toBe(404);
    expect(denied.body).not.toContain(hidden.product.name);
  });

  it('validates week bounds, ISO end date and unknown products with an error envelope', async () => {
    const viewer = await authed();
    for (const query of [
      'weeks=0',
      'weeks=53',
      'weeks=nope',
      'end=01%2F14%2F2026',
      'productId=999999',
    ]) {
      const res = await weekly(viewer, query);
      expect(res.statusCode, query).toBe(query === 'productId=999999' ? 404 : 400);
      expect(res.json(), query).toEqual({
        error: true,
        code: query === 'productId=999999' ? 404 : 400,
        message: expect.any(String),
      });
    }
  });
});
