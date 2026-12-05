/**
 * Contract (M6 tasks 13-18): `listBugs(viewerUserId, query)` in bugRepository.ts, where
 * query = { quickSearch?, chart?, columns?, limit?, offset? }.
 * Returns { bugs: BugRow[], total }. Default columns: id, summary, status, priority, assignee, product
 * (assignee = component.defaultAssignee, product = product.name). Column whitelist:
 * id, summary, status, priority, severity, assignee, product, component, resolution, createdAt, updatedAt;
 * others throw ValidationError. limit default 50, clamped to 250. Ordered by id asc.
 * Visibility always ANDs with search filters. MySQL string compare is case-insensitive: avoid case assertions.
 */
import { describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { ValidationError } from '../../src/errors';
import { listBugs } from '../../src/repositories/bugRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

const ids = (r: { bugs: { id: number }[] }) => r.bugs.map((b) => b.id);

describe('listBugs columns', () => {
  it('returns exactly the default columns', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    await insertBug(t, { summary: 'hello', status: 'NEW', priority: 'P2' });

    const { bugs } = await listBugs(user.id, {});

    expect(Object.keys(bugs[0]).sort()).toEqual([
      'assignee',
      'id',
      'priority',
      'product',
      'status',
      'summary',
    ]);
    expect(bugs[0]).toMatchObject({
      summary: 'hello',
      status: 'NEW',
      priority: 'P2',
      assignee: 'a@x.io',
      product: 'Pa',
    });
  });

  it('flattens assignee from the component default assignee', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    await prisma.component.update({
      where: { id: t.component.id },
      data: { defaultAssignee: 'dev@x.com' },
    });
    await insertBug(t);

    expect((await listBugs(user.id, {})).bugs[0].assignee).toBe('dev@x.com');
  });

  it('returns the bug assigneeEmail in the assignee column after a reassignment', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const bug = await insertBug(t);
    await prisma.bug.update({ where: { id: bug.id }, data: { assigneeEmail: 'dev@x.com' } });
    await prisma.bug.update({ where: { id: bug.id }, data: { assigneeEmail: 'new@x.com' } }); // reassigned

    const { bugs } = await listBugs(user.id, { columns: ['id', 'assignee'] });

    expect(bugs[0].assignee).toBe('new@x.com');
  });

  it('returns only the requested columns', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    await insertBug(t, { severity: 'critical' });

    const { bugs } = await listBugs(user.id, { columns: ['id', 'severity'] });

    expect(Object.keys(bugs[0]).sort()).toEqual(['id', 'severity']);
    expect(bugs[0].severity).toBe('critical');
  });

  it('throws ValidationError for an unknown column', async () => {
    const user = await createUser();
    await expect(listBugs(user.id, { columns: ['id', 'nope'] })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('throws ValidationError for reporterEmail', async () => {
    const user = await createUser();
    await expect(listBugs(user.id, { columns: ['reporterEmail'] })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });
});

describe('listBugs quicksearch', () => {
  it('matches a bare word against the summary', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t, { summary: 'App crash on start' });
    await insertBug(t, { summary: 'typo' });

    expect(ids(await listBugs(user.id, { quickSearch: 'crash' }))).toEqual([hit.id]);
  });

  it('ANDs clauses', async () => {
    const user = await createUser();
    const foo = await createTaxonomy('Foo');
    const bar = await createTaxonomy('Bar');
    await prisma.product.update({ where: { id: foo.product.id }, data: { name: 'Foo' } });
    const hit = await insertBug(foo, { status: 'RESOLVED', resolution: 'FIXED' });
    await insertBug(foo, { status: 'NEW' });
    await insertBug(bar, { status: 'RESOLVED', resolution: 'FIXED' });

    const r = await listBugs(user.id, { quickSearch: 'status:RESOLVED product:Foo' });

    expect(ids(r)).toEqual([hit.id]);
    expect(r.total).toBe(1);
  });

  it('filters by the component assignee', async () => {
    const user = await createUser();
    const a = await createTaxonomy('a');
    const b = await createTaxonomy('b');
    await prisma.component.update({
      where: { id: a.component.id },
      data: { defaultAssignee: 'a@x.com' },
    });
    const hit = await insertBug(a);
    await insertBug(b);

    expect(ids(await listBugs(user.id, { quickSearch: 'assignee:a@x.com' }))).toEqual([hit.id]);
  });

  it('returns an empty result for an unmatched query', async () => {
    const user = await createUser();
    await insertBug(await createTaxonomy('a'));

    expect(await listBugs(user.id, { quickSearch: 'zzzznomatch' })).toEqual({
      bugs: [],
      total: 0,
      limit: 50,
    });
  });
});

describe('listBugs boolean chart', () => {
  async function seed() {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const n1 = await insertBug(t, { status: 'NEW', priority: 'P1' });
    const n2 = await insertBug(t, { status: 'NEW', priority: 'P2' });
    const r1 = await insertBug(t, { status: 'RESOLVED', priority: 'P1', resolution: 'FIXED' });
    return { user, n1, n2, r1 };
  }

  it('returns the union for an OR group', async () => {
    const { user, n2, r1 } = await seed();
    const chart: BooleanChart = [
      [
        { field: 'priority', operator: 'equals', value: 'P2' },
        { field: 'status', operator: 'equals', value: 'RESOLVED' },
      ],
    ];
    expect(ids(await listBugs(user.id, { chart }))).toEqual([n2.id, r1.id]);
  });

  it('returns the intersection for two groups', async () => {
    const { user, n1 } = await seed();
    const chart: BooleanChart = [
      [{ field: 'status', operator: 'equals', value: 'NEW' }],
      [{ field: 'priority', operator: 'equals', value: 'P1' }],
    ];
    expect(ids(await listBugs(user.id, { chart }))).toEqual([n1.id]);
  });

  it('supports notEquals', async () => {
    const { user, r1 } = await seed();
    const chart: BooleanChart = [[{ field: 'status', operator: 'notEquals', value: 'NEW' }]];
    expect(ids(await listBugs(user.id, { chart }))).toEqual([r1.id]);
  });

  it('supports isEmpty', async () => {
    const { user, n1, n2 } = await seed();
    const chart: BooleanChart = [[{ field: 'resolution', operator: 'isEmpty', value: '' }]];
    expect(ids(await listBugs(user.id, { chart }))).toEqual([n1.id, n2.id]);
  });

  it('supports isNotEmpty', async () => {
    const { user, r1 } = await seed();
    const chart: BooleanChart = [[{ field: 'resolution', operator: 'isNotEmpty', value: '' }]];
    expect(ids(await listBugs(user.id, { chart }))).toEqual([r1.id]);
  });

  it('applies quickSearch and chart together', async () => {
    const { user, n1 } = await seed();
    const chart: BooleanChart = [[{ field: 'priority', operator: 'equals', value: 'P1' }]];
    expect(ids(await listBugs(user.id, { quickSearch: 'status:NEW', chart }))).toEqual([n1.id]);
  });
});

describe('listBugs pagination', () => {
  async function many(n: number) {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const created: number[] = [];
    for (let i = 0; i < n; i++) created.push((await insertBug(t)).id);
    return { user, created };
  }

  it('defaults the limit to 50', async () => {
    const { user } = await many(55);
    const r = await listBugs(user.id, {});
    expect(r.bugs).toHaveLength(50);
    expect(r.total).toBe(55);
  });

  it('clamps limit to 250', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    await prisma.bug.createMany({
      data: Array.from({ length: 260 }, () => ({
        productId: t.product.id,
        componentId: t.component.id,
        versionId: t.version.id,
        summary: 's',
        status: 'NEW',
        reporterEmail: 'r@x.io',
      })),
    });
    const r = await listBugs(user.id, { limit: 1000 });
    expect(r.bugs).toHaveLength(250);
    expect(r.total).toBe(260);
  }, 30_000);

  it('skips rows with offset', async () => {
    const { user, created } = await many(4);
    expect(ids(await listBugs(user.id, { offset: 2 }))).toEqual(created.slice(2));
  });

  it('reports total ignoring the limit', async () => {
    const { user } = await many(5);
    expect((await listBugs(user.id, { limit: 2 })).total).toBe(5);
  });

  it('orders by id ascending', async () => {
    const { user, created } = await many(3);
    expect(ids(await listBugs(user.id, {}))).toEqual(created);
  });
});

describe('listBugs visibility under search', () => {
  async function setup() {
    const group = await createGroupRow('secret');
    const open = await createTaxonomy('open');
    const hidden = await createTaxonomy('Hidden');
    await prisma.product.update({ where: { id: hidden.product.id }, data: { name: 'Hidden' } });
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    const user = await createUser();
    const visibleBug = await insertBug(open, { summary: 'crash visible' });
    const hiddenBug = await insertBug(hidden, { summary: 'crash hidden' });
    return { group, user, visibleBug, hiddenBug };
  }

  it('excludes a hidden bug matching quicksearch from bugs and total', async () => {
    const { user, visibleBug } = await setup();
    const r = await listBugs(user.id, { quickSearch: 'crash' });
    expect(ids(r)).toEqual([visibleBug.id]);
    expect(r.total).toBe(1);
  });

  it('excludes a hidden bug matching a chart from bugs and total', async () => {
    const { user, visibleBug } = await setup();
    const chart: BooleanChart = [[{ field: 'summary', operator: 'contains', value: 'crash' }]];
    const r = await listBugs(user.id, { chart });
    expect(ids(r)).toEqual([visibleBug.id]);
    expect(r.total).toBe(1);
  });

  it('shows the hidden bug to a group member', async () => {
    const { user, group, visibleBug, hiddenBug } = await setup();
    await addToGroup(user.id, group.id);
    const r = await listBugs(user.id, { quickSearch: 'crash' });
    expect(ids(r)).toEqual([visibleBug.id, hiddenBug.id]);
    expect(r.total).toBe(2);
  });

  it('does not leak a hidden bug through a product equals chart', async () => {
    const { user } = await setup();
    const chart: BooleanChart = [[{ field: 'product', operator: 'equals', value: 'Hidden' }]];
    expect(await listBugs(user.id, { chart })).toEqual({ bugs: [], total: 0, limit: 50 });
  });
});
