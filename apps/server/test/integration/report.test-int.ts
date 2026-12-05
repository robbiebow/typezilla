/**
 * M4 Wave B tasks 7-8. Contract for the builder:
 *
 * `runReport` (`apps/server/src/repositories/reportRepository.ts`):
 *   runReport(userId: number, input: {
 *     groupBy: string;
 *     chart?: BooleanChart;        // exactly one of chart / savedSearchId / quicksearch
 *     savedSearchId?: number;      //   (run as the saved search's chart, via getSavedSearch)
 *     quicksearch?: string;
 *   }): Promise<{ groupBy: string; total: number; capped: boolean; groups: { value: string; count: number }[] }>
 * - Groups the caller's visible bugs (same visibility as listBugs — hidden products
 *   excluded), counts in JS from rows selecting only the group key, reads at most
 *   REPORT_ROW_CAP = 10_000 rows and sets `capped: true` when `total` exceeds it.
 * - `cf_*` grouping works for SELECT fields (the group value is the option value;
 *   MULTI_SELECT counts once per chosen option; unset → "").
 * - Groups sort count desc then value asc (groupRows).
 * - An ungroupable groupBy throws ValidationError; a missing/forbidden savedSearchId
 *   throws NotFoundError (same rule as getSavedSearch).
 *
 * Route (`routes/rest.ts`): `GET /rest/report?groupBy=<field>` with exactly one of
 * `chart` (JSON string), `savedSearchId` or `quicksearch`. Returns the report shape
 * above; bad groupBy → 400 envelope (message names the field), missing/forbidden saved
 * search → 404 envelope, bad chart JSON → 400 envelope, no query source → 400 envelope.
 *
 * Perf approach (the cap test): batch-insert with `prisma.bug.createMany` scoped by a
 * unique quicksearch marker, cleaned up in afterAll — same as csvRoutes.test-int.ts.
 */
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { runReport } from '../../src/repositories/reportRepository';
import { createCustomField, invalidate } from '../../src/repositories/customFieldRepository';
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
  invalidate();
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

const chart = (field: string, value: string): string =>
  encodeURIComponent(JSON.stringify([[{ field, operator: 'equals', value }]] as BooleanChart));

const asChart = (field: string, value: string): BooleanChart =>
  [[{ field, operator: 'equals', value }]] as unknown as BooleanChart;

const get = (url: string, headers: Record<string, string> = {}) =>
  app.inject({ method: 'GET', url, headers });

describe('runReport repository', () => {
  it('returns grouped counts for a chart input, sorted count desc', async () => {
    const { user } = await authed();
    const t = await createTaxonomy('rep1');
    await insertBug(t, { summary: 'rep row', status: 'NEW' });
    await insertBug(t, { summary: 'rep row', status: 'NEW' });
    await insertBug(t, { summary: 'rep row', status: 'RESOLVED' });

    const report = await runReport(user.id, {
      groupBy: 'status',
      chart: asChart('summary', 'rep row'),
    });

    expect(report).toEqual({
      groupBy: 'status',
      total: 3,
      capped: false,
      groups: [
        { value: 'NEW', count: 2 },
        { value: 'RESOLVED', count: 1 },
      ],
    });
  });

  it('runs a savedSearchId input as its chart', async () => {
    const { user } = await authed();
    const t = await createTaxonomy('rep2');
    await insertBug(t, { summary: 'repss row', status: 'NEW' });
    await insertBug(t, { summary: 'repss row', status: 'NEW' });
    await insertBug(t, { summary: 'repss row', status: 'RESOLVED' });
    const saved = await createSavedSearch(user.id, 'new only', [
      [{ field: 'status', operator: 'equals', value: 'NEW' }],
    ] as unknown as BooleanChart);

    const report = await runReport(user.id, { groupBy: 'status', savedSearchId: saved.id });

    expect(report.total).toBe(2);
    expect(report.groups).toEqual([{ value: 'NEW', count: 2 }]);
  });

  it('returns grouped counts for a quicksearch input', async () => {
    const { user } = await authed();
    const t = await createTaxonomy('rep3');
    await insertBug(t, { summary: 'repqs row', priority: 'P1' });
    await insertBug(t, { summary: 'repqs row', priority: 'P2' });
    await insertBug(t, { summary: 'repqs row', priority: 'P2' });

    const report = await runReport(user.id, { groupBy: 'priority', quicksearch: 'repqs row' });

    expect(report.groups).toEqual([
      { value: 'P2', count: 2 },
      { value: 'P1', count: 1 },
    ]);
  });

  it('counts only bugs in products the caller can see', async () => {
    const { user } = await authed();
    const open = await createTaxonomy('repvis');
    const hidden = await createTaxonomy('rephid');
    const group = await createGroupRow('repsecret');
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    await insertBug(open, { summary: 'repvis row', status: 'NEW' });
    await insertBug(hidden, { summary: 'repvis row', status: 'RESOLVED' });

    const report = await runReport(user.id, { groupBy: 'status', quicksearch: 'repvis row' });

    expect(report.total).toBe(1);
    expect(report.groups).toEqual([{ value: 'NEW', count: 1 }]);
  });

  it('groups by a cf_* SELECT field (option values, unset → "")', async () => {
    const { user } = await authed();
    const t = await createTaxonomy('repcf');
    const team = await createCustomField({
      name: 'cf_r_team',
      label: 'Team',
      type: 'SELECT',
      options: [{ value: 'A' }, { value: 'B' }],
    });
    const option = (value: string) => team.options.find((o) => o.value === value)!.id;
    const bugs = [
      await insertBug(t, { summary: 'repcf row' }),
      await insertBug(t, { summary: 'repcf row' }),
      await insertBug(t, { summary: 'repcf row' }),
      await insertBug(t, { summary: 'repcf row' }),
      await insertBug(t, { summary: 'repcf row' }),
      await insertBug(t, { summary: 'repcf row' }),
    ];
    await prisma.bugCustomValue.createMany({
      data: [
        { bugId: bugs[0].id, fieldId: team.id, optionId: option('A') },
        { bugId: bugs[1].id, fieldId: team.id, optionId: option('A') },
        { bugId: bugs[2].id, fieldId: team.id, optionId: option('A') },
        { bugId: bugs[3].id, fieldId: team.id, optionId: option('B') },
        { bugId: bugs[4].id, fieldId: team.id, optionId: option('B') },
      ],
    });

    const report = await runReport(user.id, { groupBy: 'cf_r_team', quicksearch: 'repcf row' });

    expect(report.groups).toEqual([
      { value: 'A', count: 3 },
      { value: 'B', count: 2 },
      { value: '', count: 1 },
    ]);
  });

  it('groups a reassigned bug under its assigneeEmail, not the component default', async () => {
    const { user } = await authed();
    const t = await createTaxonomy('repasg'); // component default assignee a@x.io
    const kept = await insertBug(t, { summary: 'repasg row' });
    const moved = await insertBug(t, { summary: 'repasg row' });
    await prisma.bug.update({
      where: { id: kept.id },
      data: { assigneeEmail: t.component.defaultAssignee },
    });
    await prisma.bug.update({
      where: { id: moved.id },
      data: { assigneeEmail: t.component.defaultAssignee },
    });
    await prisma.bug.update({ where: { id: moved.id }, data: { assigneeEmail: 'new@x.io' } }); // reassigned

    const report = await runReport(user.id, { groupBy: 'assignee', quicksearch: 'repasg row' });

    // `moved` counts under its new assignee only; the old default's group holds just `kept`.
    expect(report.groups).toEqual([
      { value: 'a@x.io', count: 1 },
      { value: 'new@x.io', count: 1 },
    ]);
  });

  it('sets capped true when more than 10,000 bugs match', async () => {
    const { user } = await authed();
    const t = await createTaxonomy('repcap');
    cleanupProductIds.push(t.product.id);
    await prisma.bug.createMany({
      data: Array.from({ length: 10_001 }, (_, i) => ({
        productId: t.product.id,
        componentId: t.component.id,
        versionId: t.version.id,
        summary: `repcapA row ${i}`,
        status: 'NEW',
        reporterEmail: 'rep-cap@x.io',
      })),
    });

    const report = await runReport(user.id, { groupBy: 'status', quicksearch: 'repcapA' });

    expect(report.total).toBe(10_001);
    expect(report.capped).toBe(true);
    expect(report.groups).toEqual([{ value: 'NEW', count: 10_000 }]);
  });
});

describe('GET /rest/report', () => {
  it('returns grouped counts for a chart input', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('repr1');
    await insertBug(t, { summary: 'repr chart row', status: 'NEW' });
    await insertBug(t, { summary: 'repr chart row', status: 'NEW' });
    await insertBug(t, { summary: 'repr chart row', status: 'RESOLVED' });

    const res = await get(
      `/rest/report?groupBy=status&chart=${chart('summary', 'repr chart row')}`,
      headers,
    );

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      groupBy: 'status',
      total: 3,
      capped: false,
      groups: [
        { value: 'NEW', count: 2 },
        { value: 'RESOLVED', count: 1 },
      ],
    });
  });

  it('returns grouped counts for a savedSearchId input', async () => {
    const { user, headers } = await authed();
    const t = await createTaxonomy('repr2');
    await insertBug(t, { summary: 'repr ss row', status: 'NEW' });
    await insertBug(t, { summary: 'repr ss row', status: 'RESOLVED' });
    const saved = await createSavedSearch(user.id, 'new only', [
      [{ field: 'status', operator: 'equals', value: 'NEW' }],
    ] as unknown as BooleanChart);

    const res = await get(`/rest/report?groupBy=status&savedSearchId=${saved.id}`, headers);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      groupBy: 'status',
      total: 1,
      capped: false,
      groups: [{ value: 'NEW', count: 1 }],
    });
  });

  it('returns grouped counts for a quicksearch input', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy('repr3');
    await insertBug(t, { summary: 'repr qs row', priority: 'P1' });
    await insertBug(t, { summary: 'repr qs row', priority: 'P1' });

    const res = await get(`/rest/report?groupBy=priority&quicksearch=repr qs row`, headers);

    expect(res.statusCode).toBe(200);
    expect(res.json().groups).toEqual([{ value: 'P1', count: 2 }]);
  });

  it('returns the 400 envelope naming the field for an ungroupable groupBy', async () => {
    const { headers } = await authed();
    const res = await get(`/rest/report?groupBy=summary&quicksearch=repr bad`, headers);
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(res.json().message).toContain('summary');
  });

  it('returns the 404 envelope for a missing saved search', async () => {
    const { headers } = await authed();
    const res = await get(`/rest/report?groupBy=status&savedSearchId=999999`, headers);
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns the 404 envelope for another user’s private saved search', async () => {
    const { headers } = await authed();
    const owner = await createUser();
    const saved = await createSavedSearch(owner.id, 'private', [
      [{ field: 'status', operator: 'equals', value: 'NEW' }],
    ] as unknown as BooleanChart);

    const res = await get(`/rest/report?groupBy=status&savedSearchId=${saved.id}`, headers);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns the 400 envelope for bad chart JSON', async () => {
    const { headers } = await authed();
    const res = await get(`/rest/report?groupBy=status&chart=%7Bnot-json`, headers);
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns the 400 envelope when no query source is given', async () => {
    const { headers } = await authed();
    const res = await get(`/rest/report?groupBy=status`, headers);
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('documents the report response schema in the OpenAPI document', async () => {
    const spec = await get(`/documentation/json`);
    expect(spec.statusCode).toBe(200);
    const doc = spec.json();
    const get_ = doc.paths['/rest/report']?.get;
    expect(get_, '/rest/report documented').toBeDefined();
    const schema = get_.responses?.['200']?.content?.['application/json']?.schema;
    expect(schema?.properties?.groupBy, 'report: groupBy').toBeDefined();
    expect(schema?.properties?.total, 'report: total').toBeDefined();
    expect(schema?.properties?.capped, 'report: capped').toBeDefined();
    expect(schema?.properties?.groups, 'report: groups').toBeDefined();
  });
});

const cleanupProductIds: number[] = [];
afterAll(async () => {
  // Perf-fixture cleanup: remove the 10k+ cap rows so later files never see them
  // (the cap query is marker-scoped anyway; this is belt and braces).
  for (const productId of cleanupProductIds) {
    await prisma.bug.deleteMany({ where: { productId } });
    await prisma.product.deleteMany({ where: { id: productId } }).catch(() => {});
  }
});
