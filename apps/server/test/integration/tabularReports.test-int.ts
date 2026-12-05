/**
 * M4 tabular reports (Bugzilla 5.2 report.cgi) — builder contract.
 *
 * GET /rest/report/table accepts the same exactly-one query source as /rest/report
 * (chart, savedSearchId or quicksearch), plus:
 *   row=<groupable field> (required), column=<groupable field> (optional),
 *   page=<groupable field> (optional), format=json|csv|svg|png (default json),
 *   plot=bar|line|pie (required for svg/png).
 * Axes must be distinct. Dimension values sort lexicographically, with "" last.
 *
 * JSON shape:
 * {
 *   row, column: string|null, page: string|null, total: number, capped: boolean,
 *   pages: [{
 *     value: string|null, rows: string[], columns: string[],
 *     cells: number[][], rowTotals: number[], columnTotals: number[], total: number
 *   }]
 * }
 * A 1D table has columns ["Total"]. Missing intersections are zero. The outer total
 * is the number of matching visible bugs; each page total is that page's visible bugs.
 * Custom SELECT/MULTI_SELECT/BOOLEAN fields use the existing report grouping rules.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createCustomField, invalidate } from '../../src/repositories/customFieldRepository';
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
  invalidate();
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function authed() {
  const user = await createUser();
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

const get = (query: string, headers: Record<string, string>) =>
  app.inject({ method: 'GET', url: `/rest/report/table?${query}`, headers });

describe('GET /rest/report/table dimensional tables', () => {
  it('builds a one-dimensional table with a total column and grand totals', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('tab1d');
    await insertBug(t, { summary: 'tab1d needle', status: 'NEW' });
    await insertBug(t, { summary: 'tab1d needle', status: 'NEW' });
    await insertBug(t, { summary: 'tab1d needle', status: 'RESOLVED', resolution: 'FIXED' });

    const res = await get('row=status&quicksearch=tab1d%20needle', headers);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      row: 'status',
      column: null,
      page: null,
      total: 3,
      capped: false,
      pages: [
        {
          value: null,
          rows: ['NEW', 'RESOLVED'],
          columns: ['Total'],
          cells: [[2], [1]],
          rowTotals: [2, 1],
          columnTotals: [3],
          total: 3,
        },
      ],
    });
  });

  it('builds a two-dimensional cross-tab with zero cells and independent totals', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('tab2d');
    await insertBug(t, { summary: 'tab2d needle', status: 'NEW' });
    await insertBug(t, { summary: 'tab2d needle', status: 'NEW' });
    await insertBug(t, { summary: 'tab2d needle', status: 'RESOLVED', resolution: 'FIXED' });

    const res = await get('row=status&column=resolution&quicksearch=tab2d%20needle', headers);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      row: 'status',
      column: 'resolution',
      page: null,
      total: 3,
      capped: false,
      pages: [
        {
          value: null,
          rows: ['NEW', 'RESOLVED'],
          columns: ['', 'FIXED'],
          cells: [
            [2, 0],
            [0, 1],
          ],
          rowTotals: [2, 1],
          columnTotals: [2, 1],
          total: 3,
        },
      ],
    });
  });

  it('partitions a three-dimensional table into pages with page-local axes and totals', async () => {
    const { headers } = await authed();
    const first = await createTaxonomy('tab3da');
    const second = await createTaxonomy('tab3db');
    await insertBug(first, { summary: 'tab3d needle', status: 'NEW', priority: 'P1' });
    await insertBug(first, { summary: 'tab3d needle', status: 'NEW', priority: 'P2' });
    await insertBug(first, { summary: 'tab3d needle', status: 'RESOLVED', priority: 'P1' });
    await insertBug(second, { summary: 'tab3d needle', status: 'NEW', priority: 'P2' });

    const res = await get(
      'row=status&column=priority&page=product&quicksearch=tab3d%20needle',
      headers,
    );

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      row: 'status',
      column: 'priority',
      page: 'product',
      total: 4,
      capped: false,
      pages: [
        {
          value: 'Ptab3da',
          rows: ['NEW', 'RESOLVED'],
          columns: ['P1', 'P2'],
          cells: [
            [1, 1],
            [1, 0],
          ],
          rowTotals: [2, 1],
          columnTotals: [2, 1],
          total: 3,
        },
        {
          value: 'Ptab3db',
          rows: ['NEW'],
          columns: ['P2'],
          cells: [[1]],
          rowTotals: [1],
          columnTotals: [1],
          total: 1,
        },
      ],
    });
  });

  it('uses an existing custom SELECT field as a table dimension', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('tabcf');
    const team = await createCustomField({
      name: 'cf_tab_team',
      label: 'Tab team',
      type: 'SELECT',
      options: [{ value: 'Alpha' }, { value: 'Beta' }],
    });
    const alpha = await insertBug(t, { summary: 'tabcf needle', status: 'NEW' });
    const beta = await insertBug(t, { summary: 'tabcf needle', status: 'RESOLVED' });
    await insertBug(t, { summary: 'tabcf needle', status: 'NEW' });
    const option = (value: string) => team.options.find((o) => o.value === value)!.id;
    await prisma.bugCustomValue.createMany({
      data: [
        { bugId: alpha.id, fieldId: team.id, optionId: option('Alpha') },
        { bugId: beta.id, fieldId: team.id, optionId: option('Beta') },
      ],
    });

    const res = await get('row=cf_tab_team&column=status&quicksearch=tabcf%20needle', headers);

    expect(res.statusCode).toBe(200);
    expect(res.json().pages[0]).toEqual({
      value: null,
      rows: ['Alpha', 'Beta', ''],
      columns: ['NEW', 'RESOLVED'],
      cells: [
        [1, 0],
        [0, 1],
        [1, 0],
      ],
      rowTotals: [1, 1, 1],
      columnTotals: [2, 1],
      total: 3,
    });
  });

  it('excludes hidden-product bugs from cells, axes and every total', async () => {
    const { headers } = await authed();
    const visible = await createTaxonomy('tabvisible');
    const hidden = await createTaxonomy('tabhidden');
    const group = await createGroupRow('tabsecret');
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    await insertBug(visible, { summary: 'tabvis needle', status: 'NEW', priority: 'P1' });
    await insertBug(hidden, { summary: 'tabvis needle', status: 'RESOLVED', priority: 'P5' });

    const res = await get('row=product&column=status&quicksearch=tabvis%20needle', headers);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      row: 'product',
      column: 'status',
      page: null,
      total: 1,
      capped: false,
      pages: [
        {
          value: null,
          rows: ['Ptabvisible'],
          columns: ['NEW'],
          cells: [[1]],
          rowTotals: [1],
          columnTotals: [1],
          total: 1,
        },
      ],
    });
    expect(res.body).not.toContain('Ptabhidden');
    expect(res.body).not.toContain('RESOLVED');
  });

  it('rejects duplicate dimensions and unsupported output selections with a 400 envelope', async () => {
    const { headers } = await authed();

    for (const query of [
      'row=status&column=status&quicksearch=tabbad',
      'row=status&quicksearch=tabbad&format=png',
      'row=status&quicksearch=tabbad&format=svg&plot=scatter',
    ]) {
      const res = await get(query, headers);
      expect(res.statusCode, query).toBe(400);
      expect(res.json(), query).toEqual({ error: true, code: 400, message: expect.any(String) });
    }
  });
});

describe('GET /rest/report/table downloads and plots', () => {
  it('returns an escaped CSV attachment of the table', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('tab,csv');
    await insertBug(t, { summary: 'tabcsv needle', status: 'NEW' });

    const res = await get('row=product&quicksearch=tabcsv%20needle&format=csv', headers);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(res.headers['content-disposition']).toBe('attachment; filename="report.csv"');
    expect(res.body).toBe('product,Total\r\n"Ptab,csv",1\r\nTotal,1');
  });

  it.each(['bar', 'line', 'pie'])(
    'returns a deterministic %s SVG with the correct content type',
    async (plot) => {
      const { headers } = await authed();
      const t = await createTaxonomy('tabsvg');
      await insertBug(t, { summary: 'tabsvg needle', status: 'NEW' });
      await insertBug(t, { summary: 'tabsvg needle', status: 'NEW' });

      const query = `row=status&quicksearch=tabsvg%20needle&format=svg&plot=${plot}`;
      const first = await get(query, headers);
      const second = await get(query, headers);

      expect(first.statusCode).toBe(200);
      expect(first.headers['content-type']).toBe('image/svg+xml; charset=utf-8');
      expect(first.headers['content-disposition']).toBe('attachment; filename="report.svg"');
      expect(first.body).toContain('<svg');
      expect(first.body).toContain('NEW');
      // The count must render as text content, not merely as a digit in an SVG
      // coordinate: a <text> element holding "2" (bar) or the "NEW 2" label
      // (line/pie).
      expect(first.body).toMatch(/<text[^>]*>(?:NEW )?2<\/text>/);
      expect(second.body).toBe(first.body);
    },
  );

  it('returns a deterministic PNG with the correct content type', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('tabpng');
    await insertBug(t, { summary: 'tabpng needle', status: 'NEW' });

    const query = 'row=status&quicksearch=tabpng%20needle&format=png&plot=bar';
    const first = await get(query, headers);
    const second = await get(query, headers);

    expect(first.statusCode).toBe(200);
    expect(first.headers['content-type']).toBe('image/png');
    expect(first.headers['content-disposition']).toBe('attachment; filename="report.png"');
    expect(first.rawPayload.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(second.rawPayload.equals(first.rawPayload)).toBe(true);
  });
});

const cleanupProductIds: number[] = [];
afterAll(async () => {
  for (const productId of cleanupProductIds) {
    await prisma.bug.deleteMany({ where: { productId } });
    await prisma.product.deleteMany({ where: { id: productId } }).catch(() => {});
  }
});

describe('GET /rest/report/table capped rows', () => {
  it('reports capped: true when more than 10,000 bugs match', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('tabcap');
    cleanupProductIds.push(t.product.id);
    await prisma.bug.createMany({
      data: Array.from({ length: 10_001 }, (_, i) => ({
        productId: t.product.id,
        componentId: t.component.id,
        versionId: t.version.id,
        summary: `tabcapA row ${i}`,
        status: 'NEW',
        reporterEmail: 'tab-cap@x.io',
      })),
    });

    const res = await get('row=status&quicksearch=tabcapA', headers);

    expect(res.statusCode).toBe(200);
    expect(res.json().total).toBe(10_001);
    expect(res.json().capped).toBe(true);
  });
});
