/**
 * Contract (M4 Wave A tasks 2-3): `GET /rest/bug.csv` (routes/rest.ts) accepts the same
 * listBugsQuery as GET /rest/bug (`quicksearch`, `chart`, `columns`, `limit`, `offset`)
 * plus `savedSearchId` (runs the saved search, its chart applies).
 * - 200 with `Content-Type: text/csv; charset=utf-8`,
 *   `Content-Disposition: attachment; filename="bugs.csv"`, and a CRLF body equal to
 *   `bugsToCSV` of the same query (id order).
 * - Product visibility applies (hidden-product bugs excluded).
 * - Unknown column or bad chart JSON → the 400 error envelope.
 * - Row cap: >10,000 matching bugs truncate the body at exactly 10,000 data rows and set
 *   `X-Truncated-At: 10000`; at exactly 10,000 there is no truncation header.
 * - `limit` lowers the row count.
 *
 * Perf approach: the 10k tests batch-insert bugs with `prisma.bug.createMany` (one INSERT
 * batch per call, ~10k rows in seconds) and scope every query with a unique quicksearch
 * marker so rows from other test files never match; the rows are deleted in afterAll.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bugsToCSV, type BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { listBugs } from '../../src/repositories/bugRepository';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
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

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authed() {
  const user = await createUser();
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

const get = (url: string, headers: Record<string, string> = {}) =>
  app.inject({ method: 'GET', url, headers });

const chart = (field: string, value: string): string =>
  encodeURIComponent(JSON.stringify([[{ field, operator: 'equals', value }]] as BooleanChart));

const dataRows = (csv: string) => csv.split('\r\n').slice(1);

const cleanupProductIds: number[] = [];
afterAll(async () => {
  // Perf-fixture cleanup: remove the 20k cap rows so later files never see them
  // (every cap query is marker-scoped anyway; this is belt and braces).
  for (const productId of cleanupProductIds) {
    await prisma.bug.deleteMany({ where: { productId } });
    await prisma.product.deleteMany({ where: { id: productId } }).catch(() => {});
  }
});

describe('GET /rest/bug.csv basic contract', () => {
  it('returns text/csv with attachment headers and a CRLF body matching bugsToCSV', async () => {
    const { user, headers } = await authed();
    const t = await createTaxonomy('csv1');
    await insertBug(t, { summary: 'first', status: 'NEW', priority: 'P1' });
    await insertBug(t, { summary: 'second', status: 'NEW', priority: 'P2' });
    const c = chart('status', 'NEW');

    const res = await get(`/rest/bug.csv?chart=${c}&columns=id,summary,status,priority`, headers);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(res.headers['content-disposition']).toBe('attachment; filename="bugs.csv"');
    const { bugs } = await listBugs(user.id, {
      chart: JSON.parse(decodeURIComponent(c)) as BooleanChart,
      columns: ['id', 'summary', 'status', 'priority'],
      limit: 50,
    });
    expect(res.body).toBe(bugsToCSV(bugs, ['id', 'summary', 'status', 'priority']));
    expect(res.body).toContain('\r\n');
  });

  it('uses the default columns when none are given', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('csv2');
    await insertBug(t, { summary: 'csvdefaults' });

    const res = await get(`/rest/bug.csv?quicksearch=csvdefaults`, headers);

    expect(res.statusCode).toBe(200);
    expect(res.body.split('\r\n')[0]).toBe('id,summary,status,priority,assignee,product');
  });

  it('exports the bug assigneeEmail in the assignee column after a reassignment', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('csvasg');
    const bug = await insertBug(t, { summary: 'csvasg row' });
    await prisma.bug.update({ where: { id: bug.id }, data: { assigneeEmail: 'new@x.io' } }); // reassigned

    const res = await get(`/rest/bug.csv?quicksearch=csvasg&columns=id,assignee`, headers);

    expect(res.statusCode).toBe(200);
    expect(dataRows(res.body)).toEqual([`${bug.id},new@x.io`]);
  });

  it('excludes bugs in products the caller cannot see', async () => {
    const { headers } = await authed();
    const open = await createTaxonomy('csvvis');
    const hidden = await createTaxonomy('csvhid');
    const group = await createGroupRow('csvsecret');
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    const visible = await insertBug(open, { summary: 'csvvis row' });
    await insertBug(hidden, { summary: 'csvvis row' });

    const res = await get(`/rest/bug.csv?quicksearch=csvvis&columns=id`, headers);

    expect(res.statusCode).toBe(200);
    expect(dataRows(res.body)).toEqual([String(visible.id)]);
  });

  it('returns the 400 error envelope for an unknown column', async () => {
    const { headers } = await authed();
    const res = await get(`/rest/bug.csv?columns=id,nope`, headers);
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns the 400 error envelope for bad chart JSON', async () => {
    const { headers } = await authed();
    const res = await get(`/rest/bug.csv?chart=%7Bnot-json`, headers);
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns an empty body with just the header for no matches', async () => {
    const { headers } = await authed();
    const res = await get(`/rest/bug.csv?quicksearch=csvnomatchxyz&columns=id`, headers);
    expect(res.statusCode).toBe(200);
    expect(res.body).toBe('id');
  });
});

describe('GET /rest/bug.csv query sources', () => {
  it('runs the saved search via savedSearchId (its chart applies)', async () => {
    const { user, headers } = await authed();
    const t = await createTaxonomy('csvss');
    const a = await insertBug(t, { summary: 'ss one', status: 'NEW' });
    const b = await insertBug(t, { summary: 'ss two', status: 'NEW' });
    await insertBug(t, { summary: 'ss three', status: 'RESOLVED' });
    const saved = await createSavedSearch(user.id, 'new only', [
      [{ field: 'status', operator: 'equals', value: 'NEW' }],
    ] as unknown as BooleanChart);

    const res = await get(`/rest/bug.csv?savedSearchId=${saved.id}&columns=id`, headers);

    expect(res.statusCode).toBe(200);
    expect(dataRows(res.body)).toEqual([String(a.id), String(b.id)]);
  });

  it('lowers the row count with limit', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('csvlim');
    await insertBug(t, { summary: 'csvlim row' });
    await insertBug(t, { summary: 'csvlim row' });
    await insertBug(t, { summary: 'csvlim row' });

    const res = await get(`/rest/bug.csv?quicksearch=csvlim&columns=id&limit=2`, headers);

    expect(res.statusCode).toBe(200);
    expect(dataRows(res.body)).toHaveLength(2);
  });
});

describe('GET /rest/bug.csv row cap', () => {
  // Batch-insert helper: one createMany per call keeps the 10k fixture at seconds, not minutes.
  async function createManyBugs(
    t: { product: { id: number }; component: { id: number }; version: { id: number } },
    count: number,
    summary: string,
  ) {
    cleanupProductIds.push(t.product.id);
    await prisma.bug.createMany({
      data: Array.from({ length: count }, (_, i) => ({
        productId: t.product.id,
        componentId: t.component.id,
        versionId: t.version.id,
        summary: `${summary} ${i}`,
        status: 'NEW',
        reporterEmail: 'csv-cap@x.io',
      })),
    });
  }

  it('truncates at exactly 10,000 data rows with X-Truncated-At: 10000 beyond the cap', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('csvcap1');
    // 10,001 matching bugs: one beyond the cap.
    await createManyBugs(t, 10_001, 'csvcapA row');

    const res = await get(`/rest/bug.csv?quicksearch=csvcapA&columns=id`, headers);

    expect(res.statusCode).toBe(200);
    expect(dataRows(res.body)).toHaveLength(10_000);
    expect(res.headers['x-truncated-at']).toBe('10000');
  });

  it('does not set X-Truncated-At at exactly 10,000 rows', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('csvcap2');
    await createManyBugs(t, 10_000, 'csvcapB row');

    const res = await get(`/rest/bug.csv?quicksearch=csvcapB&columns=id`, headers);

    expect(res.statusCode).toBe(200);
    expect(dataRows(res.body)).toHaveLength(10_000);
    expect(res.headers['x-truncated-at']).toBeUndefined();
  });
});
