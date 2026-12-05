/**
 * M4 task 68/79 — most-frequently-reported (duplicates.cgi).
 *
 * Contract (apps/server/src/repositories/standardReportRepository.ts):
 *   duplicateReport(viewer, query): Promise<{
 *     changedsince: number; sortby: 'count'|'delta'|'id';
 *     rows: { bugId, summary, status, resolution, product, component, count, delta }[];
 *   }>
 *
 * `count` is the number of bugs that are (directly or through a chain) duplicates of
 * the target, and `delta` the number whose resolution became DUPLICATE within
 * `changedsince` days. A target with fewer than 2 total duplicates is omitted
 * (Bugzilla's MOST_FREQUENT_THRESHOLD). Defaults: changedsince 7, maxrows 20,
 * sortby 'count' descending, fully-excluded status CLOSED, partly-excluded VERIFIED
 * unless the resolution is INVALID/WONTFIX. Only visible targets are reported.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { duplicateReport } from '../../src/repositories/standardReportRepository';
import {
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

const DAY = 86_400_000;
const now = () => new Date();
const daysAgo = (days: number) => new Date(Date.now() - days * DAY);

/** Marks `dupeId` a duplicate of `targetId`, with the matching resolution activity. */
async function markDuplicate(dupeId: number, targetId: number, when?: Date) {
  await prisma.bug.update({
    where: { id: dupeId },
    data: { resolution: 'DUPLICATE', duplicateOfId: targetId },
  });
  await prisma.bugActivity.create({
    data: {
      bugId: dupeId,
      actorEmail: 'r@x.io',
      field: 'resolution',
      oldValue: '',
      newValue: 'DUPLICATE',
      ...(when && { createdAt: when }),
    },
  });
}

describe('duplicateReport', () => {
  it('counts direct duplicates and reports the target with product/component data', async () => {
    const viewer = await createUser({ email: 'dupe-viewer@x.io' });
    const t = await createTaxonomy('dup');
    const target = await insertBug(t, { summary: 'frequent crash' });
    const d1 = await insertBug(t);
    const d2 = await insertBug(t);
    await markDuplicate(d1.id, target.id);
    await markDuplicate(d2.id, target.id);

    const report = await duplicateReport({ id: viewer.id, email: viewer.email }, {});

    expect(report.changedsince).toBe(7);
    expect(report.sortby).toBe('count');
    expect(report.rows).toHaveLength(1);
    expect(report.rows[0]).toMatchObject({
      bugId: target.id,
      summary: 'frequent crash',
      status: 'UNCONFIRMED',
      resolution: null,
      product: 'Pdup',
      component: 'Compdup',
      count: 2,
      delta: 2,
    });
  });

  it('aggregates indirect chains under the ultimate target', async () => {
    const viewer = await createUser({ email: 'dupe-viewer2@x.io' });
    const t = await createTaxonomy('dup2');
    const target = await insertBug(t);
    const middle = await insertBug(t);
    const leaf = await insertBug(t);
    await markDuplicate(middle.id, target.id);
    await markDuplicate(leaf.id, middle.id);

    const report = await duplicateReport({ id: viewer.id, email: viewer.email }, {});

    expect(report.rows).toHaveLength(1);
    expect(report.rows[0]).toMatchObject({ bugId: target.id, count: 2, delta: 2 });
  });

  it('omits targets below the two-duplicate threshold', async () => {
    const viewer = await createUser({ email: 'dupe-viewer3@x.io' });
    const t = await createTaxonomy('dup3');
    const target = await insertBug(t);
    const only = await insertBug(t);
    await markDuplicate(only.id, target.id);

    const report = await duplicateReport({ id: viewer.id, email: viewer.email }, {});

    expect(report.rows).toEqual([]);
  });

  it('counts delta only for duplicates resolved inside the changedsince window', async () => {
    const viewer = await createUser({ email: 'dupe-viewer4@x.io' });
    const t = await createTaxonomy('dup4');
    const target = await insertBug(t);
    const recent = await insertBug(t);
    const old = await insertBug(t);
    await markDuplicate(recent.id, target.id, daysAgo(1));
    await markDuplicate(old.id, target.id, daysAgo(30));

    const report = await duplicateReport(
      { id: viewer.id, email: viewer.email },
      { changedsince: 7 },
    );

    expect(report.rows[0]).toMatchObject({ count: 2, delta: 1 });
  });

  it('applies the default status exclusions, openonly and the product filter', async () => {
    const viewer = await createUser({ email: 'dupe-viewer5@x.io' });
    const t = await createTaxonomy('dup5');
    const t2 = await createTaxonomy('dup6');
    const open = await insertBug(t);
    const closed = await insertBug(t, { status: 'CLOSED', resolution: 'FIXED' });
    const verifiedInvalid = await insertBug(t, { status: 'VERIFIED', resolution: 'INVALID' });
    const otherProduct = await insertBug(t2, { status: 'RESOLVED', resolution: 'FIXED' });
    for (const target of [open, closed, verifiedInvalid, otherProduct]) {
      const a = await insertBug(t);
      const b = await insertBug(t);
      await markDuplicate(a.id, target.id);
      await markDuplicate(b.id, target.id);
    }

    const view = { id: viewer.id, email: viewer.email };
    const defaults = await duplicateReport(view, {});
    expect(defaults.rows.map((r) => r.bugId).sort()).toEqual(
      [open.id, verifiedInvalid.id, otherProduct.id].sort(),
    );

    const openOnly = await duplicateReport(view, { openonly: true });
    expect(openOnly.rows.map((r) => r.bugId)).toEqual([open.id]);

    const byProduct = await duplicateReport(view, { product: 'Pdup6' });
    expect(byProduct.rows.map((r) => r.bugId)).toEqual([otherProduct.id]);
  });

  it('sorts by delta, id or count and honours maxrows', async () => {
    const viewer = await createUser({ email: 'dupe-viewer6@x.io' });
    const t = await createTaxonomy('dup7');
    const many = await insertBug(t);
    const recent = await insertBug(t);
    for (let i = 0; i < 3; i++) {
      const d = await insertBug(t);
      await markDuplicate(d.id, many.id, daysAgo(30));
    }
    for (let i = 0; i < 2; i++) {
      const d = await insertBug(t);
      await markDuplicate(d.id, recent.id, daysAgo(1));
    }

    const view = { id: viewer.id, email: viewer.email };
    const byCount = await duplicateReport(view, { sortby: 'count' });
    expect(byCount.rows.map((r) => r.bugId)).toEqual([many.id, recent.id]);

    const byDelta = await duplicateReport(view, { sortby: 'delta' });
    expect(byDelta.rows.map((r) => r.bugId)).toEqual([recent.id, many.id]);

    const byId = await duplicateReport(view, { sortby: 'id' });
    expect(byId.rows.map((r) => r.bugId)).toEqual([many.id, recent.id].sort((a, b) => a - b));

    const capped = await duplicateReport(view, { maxrows: 1 });
    expect(capped.rows).toHaveLength(1);
    expect(capped.rows[0].bugId).toBe(many.id);
  });

  it('only reports targets the viewer can see', async () => {
    const viewer = await createUser({ email: 'dupe-viewer7@x.io' });
    const group = await createGroupRow('dupe-secret');
    const t = await createTaxonomy('dup8');
    await setControl(t.product.id, group.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    const target = await insertBug(t);
    for (let i = 0; i < 2; i++) {
      const d = await insertBug(t);
      await markDuplicate(d.id, target.id);
    }

    const report = await duplicateReport({ id: viewer.id, email: viewer.email }, {});

    expect(report.rows).toEqual([]);
  });
});

describe('GET /rest/report/duplicates', () => {
  it('requires login and returns the report', async () => {
    expect((await app.inject({ method: 'GET', url: '/rest/report/duplicates' })).statusCode).toBe(
      401,
    );

    const user = await createUser({ email: 'dupe-route@x.io' });
    const { key } = await createApiKeyFor(user);
    const t = await createTaxonomy('dup9');
    const target = await insertBug(t, { summary: 'route target' });
    for (let i = 0; i < 2; i++) {
      const d = await insertBug(t);
      await markDuplicate(d.id, target.id);
    }

    const res = await app.inject({
      method: 'GET',
      url: '/rest/report/duplicates?maxrows=5&sortby=delta',
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.sortby).toBe('delta');
    expect(body.changedsince).toBe(7);
    expect(body.data[0]).toMatchObject({ bugId: target.id, summary: 'route target' });
    expect(body.total).toBe(1);
  });

  it('validates changedsince, maxrows and sortby with 400', async () => {
    const user = await createUser({ email: 'dupe-route2@x.io' });
    const { key } = await createApiKeyFor(user);
    const headers = { authorization: `ApiKey ${key}` };

    for (const query of ['changedsince=-1', 'changedsince=abc', 'maxrows=0', 'sortby=nope']) {
      const res = await app.inject({
        method: 'GET',
        url: `/rest/report/duplicates?${query}`,
        headers,
      });
      expect(res.statusCode, query).toBe(400);
    }
  });
});
