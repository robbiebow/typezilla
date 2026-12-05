import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  type Taxonomy,
  type TestUser,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

type Actor = { user: TestUser; headers: { authorization: string } };

async function actor(user: TestUser): Promise<Actor> {
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

/** Both actors may edit bugs; only member belongs to the configured time group. */
async function setupAccess() {
  await setSystemParameter('timetrackinggroup', 'timers');
  const t = await createTaxonomy('time');
  const editors = await createGroupRow('editbugs');
  const timers = await createGroupRow('timers');
  await setControl(t.product.id, editors.id, { editBugs: true });
  const memberUser = await createUser({ email: 'timer@example.com' });
  const outsiderUser = await createUser({ email: 'outsider@example.com' });
  await addToGroup(memberUser.id, editors.id);
  await addToGroup(outsiderUser.id, editors.id);
  await addToGroup(memberUser.id, timers.id);
  const bug = await insertBug(t, { summary: 'time tracking sentinel' });
  return { t, bug, member: await actor(memberUser), outsider: await actor(outsiderUser) };
}

function bugInput(t: Taxonomy, extra: Record<string, unknown> = {}) {
  return {
    summary: 'Created with time',
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    reporterEmail: 'timer@example.com',
    ...extra,
  };
}

async function setTimes(
  bugId: number,
  estimatedTime: string | null = '10.25',
  remainingTime: string | null = '4.50',
) {
  await prisma.bug.update({ where: { id: bugId }, data: { estimatedTime, remainingTime } });
}

function addWork(bugId: number, workTime: string | null, text = 'work') {
  return prisma.bugComment.create({
    data: { bugId, authorEmail: 'timer@example.com', text, workTime },
  });
}

function chart(...groups: { field: string; operator: string; value?: string }[][]): string {
  return encodeURIComponent(JSON.stringify(groups as BooleanChart));
}

const TIME_FIELDS = ['estimatedTime', 'remainingTime', 'actualTime'] as const;
const NULL_TIMES = { estimatedTime: null, remainingTime: null, actualTime: null };

describe('private time reads and authorized writes', () => {
  it('returns numeric stored times and summed comment work time to a configured-group member', async () => {
    const { bug, member } = await setupAccess();
    await setTimes(bug.id);
    await addWork(bug.id, '1.25');
    await addWork(bug.id, '0.75', 'more work');

    const detail = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
    });
    const comments = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/comment`,
      headers: member.headers,
    });

    expect(detail.statusCode).toBe(200);
    expect(detail.json()).toMatchObject({
      estimatedTime: 10.25,
      remainingTime: 4.5,
      actualTime: 2,
    });
    expect(comments.json().data.map((c: { workTime: unknown }) => c.workTime)).toEqual([
      1.25, 0.75,
    ]);
  });

  it('uses the editbugs default and reports actualTime zero without comments', async () => {
    const t = await createTaxonomy('default-time');
    const editors = await createGroupRow('editbugs');
    const user = await createUser();
    await addToGroup(user.id, editors.id);
    const member = await actor(user);
    const bug = await insertBug(t);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ estimatedTime: null, remainingTime: null, actualTime: 0 });
  });

  it('redacts bug and historical comment times from a non-member', async () => {
    const { bug, outsider } = await setupAccess();
    await setTimes(bug.id);
    await addWork(bug.id, '3.25');

    const detail = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: outsider.headers,
    });
    const comments = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/comment`,
      headers: outsider.headers,
    });

    expect(detail.statusCode).toBe(200);
    expect(detail.json()).toMatchObject(NULL_TIMES);
    expect(comments.json().data[0].workTime).toBeNull();
  });

  it.each(['', 'missing-time-group'])(
    'redacts all times when timetrackinggroup is %s',
    async (groupName) => {
      const { bug, member } = await setupAccess();
      await setSystemParameter('timetrackinggroup', groupName);
      await setTimes(bug.id);
      await addWork(bug.id, '3.25');

      const detail = await app.inject({
        method: 'GET',
        url: `/rest/bug/${bug.id}`,
        headers: member.headers,
      });
      const comments = await app.inject({
        method: 'GET',
        url: `/rest/bug/${bug.id}/comment`,
        headers: member.headers,
      });

      expect(detail.json()).toMatchObject(NULL_TIMES);
      expect(comments.json().data[0].workTime).toBeNull();
    },
  );

  it('creates a bug with decimal and zero times and returns JSON numbers to a member', async () => {
    const { t, member } = await setupAccess();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: member.headers,
      payload: bugInput(t, { estimatedTime: 12.34, remainingTime: 0 }),
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ estimatedTime: 12.34, remainingTime: 0, actualTime: 0 });
    const stored = await prisma.bug.findUniqueOrThrow({ where: { id: res.json().id } });
    expect(stored.estimatedTime?.toString()).toBe('12.34');
    expect(stored.remainingTime?.toString()).toBe('0.00');
  });

  it('rejects a non-member create containing time without creating a bug', async () => {
    const { t, outsider } = await setupAccess();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: outsider.headers,
      payload: bugInput(t, { estimatedTime: 1 }),
    });

    expect(res.statusCode).toBe(403);
    // The shared sentinel bug from setupAccess is always present, so the whole-
    // table count can never be 0; scope to the rejected create's fixture.
    expect(await prisma.bug.count({ where: { summary: 'Created with time' } })).toBe(0);
  });

  it.each(['', 'missing-time-group'])(
    'rejects time input when timetrackinggroup is %s',
    async (groupName) => {
      const { t, member } = await setupAccess();
      await setSystemParameter('timetrackinggroup', groupName);

      const res = await app.inject({
        method: 'POST',
        url: '/rest/bug',
        headers: member.headers,
        payload: bugInput(t, { remainingTime: 1 }),
      });

      expect(res.statusCode).toBe(403);
      expect(await prisma.bug.count({ where: { summary: 'Created with time' } })).toBe(0);
    },
  );

  it('allows a non-member to create without time and redacts the response', async () => {
    const { t, outsider } = await setupAccess();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: outsider.headers,
      payload: bugInput(t),
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject(NULL_TIMES);
  });

  it('returns 400 for invalid create time values', async () => {
    const { t, member } = await setupAccess();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: member.headers,
      payload: bugInput(t, { estimatedTime: 1.234 }),
    });

    expect(res.statusCode).toBe(400);
    expect(await prisma.bug.count({ where: { summary: 'Created with time' } })).toBe(0);
  });

  it('changes and clears both time fields and records their old and new activity values', async () => {
    const { bug, member } = await setupAccess();
    await setTimes(bug.id, '1.25', '2.50');

    const changed = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
      payload: { estimatedTime: 3.75, remainingTime: 0 },
    });
    const cleared = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
      payload: { estimatedTime: null, remainingTime: null },
    });
    const history = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/history`,
      headers: member.headers,
    });

    expect(changed.json()).toMatchObject({ estimatedTime: 3.75, remainingTime: 0, actualTime: 0 });
    expect(cleared.json()).toMatchObject({
      estimatedTime: null,
      remainingTime: null,
      actualTime: 0,
    });
    expect(history.json().data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'estimatedTime', oldValue: '1.25', newValue: '3.75' }),
        expect.objectContaining({ field: 'estimatedTime', oldValue: '3.75', newValue: null }),
        expect.objectContaining({ field: 'remainingTime', oldValue: '2.50', newValue: '0.00' }),
        expect.objectContaining({ field: 'remainingTime', oldValue: '0.00', newValue: null }),
      ]),
    );
  });

  it('leaves omitted times unchanged and writes no activity for a numeric no-op', async () => {
    const { bug, member } = await setupAccess();
    await setTimes(bug.id, '1.25', '0');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
      payload: { summary: 'Renamed only', estimatedTime: 1.25 },
    });

    expect(res.json()).toMatchObject({
      summary: 'Renamed only',
      estimatedTime: 1.25,
      remainingTime: 0,
    });
    const rows = await prisma.bugActivity.findMany({ where: { bugId: bug.id } });
    expect(rows.map((row) => row.field)).toEqual(['summary']);
  });

  it('rejects a non-member time patch without mutation or activity', async () => {
    const { bug, outsider } = await setupAccess();
    await setTimes(bug.id, '1.25', '2.50');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: outsider.headers,
      payload: { estimatedTime: 9 },
    });

    expect(res.statusCode).toBe(403);
    expect(
      (await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).estimatedTime?.toString(),
    ).toBe('1.25');
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('allows an ordinary non-member update but redacts times in its response', async () => {
    const { bug, outsider } = await setupAccess();
    await setTimes(bug.id);

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: outsider.headers,
      payload: { summary: 'Ordinary update' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ summary: 'Ordinary update', ...NULL_TIMES });
  });

  it('persists decimal and zero comment work time, derives the actual sum, and records workTime activity', async () => {
    const { bug, member } = await setupAccess();

    const first = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/comment`,
      headers: member.headers,
      payload: { text: 'first', workTime: 1.25 },
    });
    const second = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/comment`,
      headers: member.headers,
      payload: { text: 'second', workTime: 0 },
    });
    const detail = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
    });
    const history = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/history`,
      headers: member.headers,
    });

    expect(first.statusCode).toBe(201);
    expect(first.json().workTime).toBe(1.25);
    expect(second.json().workTime).toBe(0);
    expect(detail.json().actualTime).toBe(1.25);
    expect(history.json().data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'workTime', oldValue: null, newValue: '1.25' }),
        expect.objectContaining({ field: 'workTime', oldValue: null, newValue: '0.00' }),
      ]),
    );
  });

  it('keeps omitted comment work time null', async () => {
    const { bug, member } = await setupAccess();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/comment`,
      headers: member.headers,
      payload: { text: 'no work logged' },
    });

    expect(res.statusCode).toBe(201);
    expect(res.json().workTime).toBeNull();
  });

  it('rejects a non-member workTime comment atomically', async () => {
    const { bug, outsider } = await setupAccess();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/comment`,
      headers: outsider.headers,
      payload: { text: 'must not persist', workTime: 2 },
    });

    expect(res.statusCode).toBe(403);
    expect(await prisma.bugComment.count({ where: { bugId: bug.id } })).toBe(0);
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('allows a plain non-member comment but redacts its workTime', async () => {
    const { bug, outsider } = await setupAccess();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/comment`,
      headers: outsider.headers,
      payload: { text: 'ordinary comment' },
    });

    expect(res.statusCode).toBe(201);
    expect(res.json().workTime).toBeNull();
  });

  it('returns 400 for invalid comment workTime', async () => {
    const { bug, member } = await setupAccess();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/comment`,
      headers: member.headers,
      payload: { text: 'bad work', workTime: -1 },
    });

    expect(res.statusCode).toBe(400);
    expect(await prisma.bugComment.count({ where: { bugId: bug.id } })).toBe(0);
  });
});

describe('buglist CSV and numeric time search', () => {
  it('returns explicitly selected decimal null zero and summed actual-time columns as numbers', async () => {
    const { t, bug, member } = await setupAccess();
    await setTimes(bug.id, '10.25', '0');
    await addWork(bug.id, '1.25');
    await addWork(bug.id, '0.75');
    const empty = await insertBug(t, { summary: 'time tracking sentinel empty' });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug?quicksearch=time tracking sentinel&columns=id,estimatedTime,remainingTime,actualTime&sort=id&dir=asc',
      headers: member.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs).toEqual([
      expect.objectContaining({
        id: bug.id,
        estimatedTime: 10.25,
        remainingTime: 0,
        actualTime: 2,
      }),
      expect.objectContaining({
        id: empty.id,
        estimatedTime: null,
        remainingTime: null,
        actualTime: 0,
      }),
    ]);
  });

  it('redacts explicitly selected list time columns for a non-member', async () => {
    const { bug, outsider } = await setupAccess();
    await setTimes(bug.id);
    await addWork(bug.id, '2');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug?quicksearch=time tracking sentinel&columns=id,estimatedTime,remainingTime,actualTime',
      headers: outsider.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs[0]).toMatchObject({ id: bug.id, ...NULL_TIMES });
  });

  it('exports numeric member times and derived sums in CSV', async () => {
    const { bug, member } = await setupAccess();
    await setTimes(bug.id, '10.25', '0');
    await addWork(bug.id, '1.25');
    await addWork(bug.id, '0.75');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug.csv?quicksearch=time tracking sentinel&columns=id,estimatedTime,remainingTime,actualTime',
      headers: member.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toBe(`id,estimatedTime,remainingTime,actualTime\r\n${bug.id},10.25,0,2`);
  });

  it('exports blank non-member time cells without leaking values', async () => {
    const { bug, outsider } = await setupAccess();
    await setTimes(bug.id);
    await addWork(bug.id, '2');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug.csv?quicksearch=time tracking sentinel&columns=id,estimatedTime,remainingTime,actualTime',
      headers: outsider.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toBe(`id,estimatedTime,remainingTime,actualTime\r\n${bug.id},,,`);
    expect(res.body).not.toContain('10.25');
  });

  it.each(['estimatedTime', 'remainingTime'] as const)(
    'filters numerically by %s and sorts by time',
    async (field) => {
      const { t, bug, member } = await setupAccess();
      const low = await insertBug(t, { summary: 'time tracking sentinel low' });
      const high = await insertBug(t, { summary: 'time tracking sentinel high' });
      await setTimes(
        low.id,
        field === 'estimatedTime' ? '1.25' : '9',
        field === 'remainingTime' ? '1.25' : '9',
      );
      await setTimes(
        high.id,
        field === 'estimatedTime' ? '8.50' : '9',
        field === 'remainingTime' ? '8.50' : '9',
      );
      const predicate = chart([{ field, operator: 'greaterThan', value: '2' }]);

      const filtered = await app.inject({
        method: 'GET',
        url: `/rest/bug?chart=${predicate}&columns=id`,
        headers: member.headers,
      });
      const sorted = await app.inject({
        method: 'GET',
        url: `/rest/bug?quicksearch=time tracking sentinel&columns=id&sort=${field}&dir=desc`,
        headers: member.headers,
      });

      expect(filtered.statusCode).toBe(200);
      expect(sorted.statusCode).toBe(200);
      expect(filtered.json().bugs.map((b: { id: number }) => b.id)).toEqual([high.id]);
      // The shared sentinel matches the quicksearch with null times; nulls sort
      // last in desc order.
      expect(sorted.json().bugs.map((b: { id: number }) => b.id)).toEqual([
        high.id,
        low.id,
        bug.id,
      ]);
    },
  );

  it('orders time sorting over the full matching set before paging', async () => {
    const { t, member } = await setupAccess();
    // Ids ascend while times descend, so the time order is the reverse of id order.
    const ids: number[] = [];
    for (const value of ['5.00', '4.00', '3.00', '2.00', '1.00']) {
      const b = await insertBug(t, { summary: 'time sort page sentinel' });
      await setTimes(b.id, value, null);
      ids.push(b.id);
    }

    const page = (offset: number) =>
      app.inject({
        method: 'GET',
        url: `/rest/bug?quicksearch=time sort page sentinel&columns=id&sort=estimatedTime&dir=asc&limit=2&offset=${offset}`,
        headers: member.headers,
      });

    const first = await page(0);
    const middle = await page(2);
    const last = await page(4);

    expect(first.statusCode).toBe(200);
    expect(first.json().total).toBe(5);
    expect(first.json().bugs.map((b: { id: number }) => b.id)).toEqual([ids[4], ids[3]]);
    expect(middle.json().bugs.map((b: { id: number }) => b.id)).toEqual([ids[2], ids[1]]);
    expect(last.json().bugs.map((b: { id: number }) => b.id)).toEqual([ids[0]]);
  });

  it('matches actualTime zero for bugs with no comments or only zero-work comments', async () => {
    const { t, bug, member } = await setupAccess();
    const noComments = await insertBug(t, { summary: 'time tracking sentinel none' });
    const zeroWork = await insertBug(t, { summary: 'time tracking sentinel zero' });
    const worked = await insertBug(t, { summary: 'time tracking sentinel worked' });
    await addWork(zeroWork.id, '0');
    await addWork(worked.id, '2.5');
    const predicate = chart([{ field: 'actualTime', operator: 'equals', value: '0' }]);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${predicate}&columns=id&sort=id&dir=asc`,
      headers: member.headers,
    });

    expect(res.statusCode).toBe(200);
    // The shared sentinel also has no comments, so it matches actualTime = 0
    // and leads the id-asc order.
    expect(res.json().bugs.map((b: { id: number }) => b.id)).toEqual([
      bug.id,
      noComments.id,
      zeroWork.id,
    ]);
  });

  it('compares derived actual time across multiple comments', async () => {
    const { t, member } = await setupAccess();
    const below = await insertBug(t, { summary: 'time tracking sentinel below' });
    const above = await insertBug(t, { summary: 'time tracking sentinel above' });
    await addWork(above.id, '1.25');
    await addWork(above.id, '2.50');
    const predicate = chart([{ field: 'actualTime', operator: 'greaterThan', value: '3' }]);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${predicate}&columns=id`,
      headers: member.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs.map((b: { id: number }) => b.id)).toEqual([above.id]);
    expect(res.json().bugs.map((b: { id: number }) => b.id)).not.toContain(below.id);
  });

  it('composes actual-time predicates with ordinary filters and bug visibility', async () => {
    const { t, member } = await setupAccess();
    const match = await insertBug(t, { summary: 'time tracking sentinel', status: 'NEW' });
    const wrongStatus = await insertBug(t, {
      summary: 'time tracking sentinel',
      status: 'RESOLVED',
    });
    const hiddenTaxonomy = await createTaxonomy('hidden-time');
    const hiddenGroup = await createGroupRow('hidden-time-group');
    await setControl(hiddenTaxonomy.product.id, hiddenGroup.id, { memberControl: 'Mandatory' });
    const hidden = await insertBug(hiddenTaxonomy, {
      summary: 'time tracking sentinel',
      status: 'NEW',
    });
    for (const bug of [match, wrongStatus, hidden]) await addWork(bug.id, '4');
    const predicate = chart(
      [{ field: 'actualTime', operator: 'greaterThan', value: '3' }],
      [{ field: 'status', operator: 'equals', value: 'NEW' }],
    );

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${predicate}&columns=id`,
      headers: member.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs.map((b: { id: number }) => b.id)).toEqual([match.id]);
  });

  it.each(TIME_FIELDS)('returns 403 for a non-member %s predicate', async (field) => {
    const { outsider } = await setupAccess();
    const predicate = chart([{ field, operator: 'equals', value: '0' }]);

    const list = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${predicate}&columns=id`,
      headers: outsider.headers,
    });
    const csv = await app.inject({
      method: 'GET',
      url: `/rest/bug.csv?chart=${predicate}&columns=id`,
      headers: outsider.headers,
    });

    expect(list.statusCode).toBe(403);
    expect(csv.statusCode).toBe(403);
  });

  it.each(TIME_FIELDS)('returns 403 for a non-member sort by %s', async (field) => {
    const { outsider } = await setupAccess();

    const list = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=time tracking sentinel&columns=id&sort=${field}`,
      headers: outsider.headers,
    });
    const csv = await app.inject({
      method: 'GET',
      url: `/rest/bug.csv?quicksearch=time tracking sentinel&columns=id&sort=${field}`,
      headers: outsider.headers,
    });

    expect(list.statusCode).toBe(403);
    expect(csv.statusCode).toBe(403);
  });
});

describe('grouped time-summary report', () => {
  it('returns grouped counts and all three numeric sums in existing report order', async () => {
    const { t, member } = await setupAccess();
    const first = await insertBug(t, { summary: 'time report sentinel', status: 'NEW' });
    const second = await insertBug(t, { summary: 'time report sentinel', status: 'NEW' });
    const resolved = await insertBug(t, { summary: 'time report sentinel', status: 'RESOLVED' });
    await setTimes(first.id, '10.10', '2.00');
    await setTimes(second.id, null, null);
    await setTimes(resolved.id, '5.00', '0');
    await addWork(first.id, '1.25');
    await addWork(first.id, '0.75');
    await addWork(resolved.id, '4.25');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/report/time?groupBy=status&quicksearch=time report sentinel',
      headers: member.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      groupBy: 'status',
      total: 3,
      capped: false,
      groups: [
        { value: 'NEW', count: 2, estimatedTime: 10.1, remainingTime: 2, actualTime: 2 },
        { value: 'RESOLVED', count: 1, estimatedTime: 5, remainingTime: 0, actualTime: 4.25 },
      ],
    });
  });

  it('applies existing chart filters to the time summary', async () => {
    const { t, member } = await setupAccess();
    const included = await insertBug(t, { summary: 'time report sentinel', status: 'NEW' });
    await insertBug(t, { summary: 'time report sentinel', status: 'RESOLVED' });
    await setTimes(included.id, '3.25', '1.25');
    const predicate = chart([{ field: 'status', operator: 'equals', value: 'NEW' }]);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/report/time?groupBy=priority&chart=${predicate}`,
      headers: member.headers,
    });

    expect(res.json()).toMatchObject({
      total: 1,
      groups: [{ value: 'P3', count: 1, estimatedTime: 3.25, remainingTime: 1.25, actualTime: 0 }],
    });
  });

  it('excludes bugs hidden by existing product visibility from every sum', async () => {
    const { t, member } = await setupAccess();
    const visible = await insertBug(t, { summary: 'time report sentinel' });
    const hiddenTaxonomy = await createTaxonomy('report-hidden');
    const hiddenGroup = await createGroupRow('report-hidden-group');
    await setControl(hiddenTaxonomy.product.id, hiddenGroup.id, { memberControl: 'Mandatory' });
    const hidden = await insertBug(hiddenTaxonomy, { summary: 'time report sentinel' });
    await setTimes(visible.id, '1', '1');
    await setTimes(hidden.id, '99', '99');
    await addWork(visible.id, '1');
    await addWork(hidden.id, '99');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/report/time?groupBy=status&quicksearch=time report sentinel',
      headers: member.headers,
    });

    expect(res.json()).toMatchObject({
      total: 1,
      groups: [
        { value: 'UNCONFIRMED', count: 1, estimatedTime: 1, remainingTime: 1, actualTime: 1 },
      ],
    });
  });

  it('returns 400 for an invalid time-summary grouping', async () => {
    const { member } = await setupAccess();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/report/time?groupBy=summary&quicksearch=time report sentinel',
      headers: member.headers,
    });

    expect(res.statusCode).toBe(400);
  });

  it('denies the time summary to non-members', async () => {
    const { outsider } = await setupAccess();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/report/time?groupBy=status&quicksearch=time report sentinel',
      headers: outsider.headers,
    });

    expect(res.statusCode).toBe(403);
  });

  it.each(['', 'missing-time-group'])(
    'denies the time summary when timetrackinggroup is %s',
    async (groupName) => {
      const { member } = await setupAccess();
      await setSystemParameter('timetrackinggroup', groupName);

      const res = await app.inject({
        method: 'GET',
        url: '/rest/report/time?groupBy=status&quicksearch=time report sentinel',
        headers: member.headers,
      });

      expect(res.statusCode).toBe(403);
    },
  );
});

describe('time redaction in history and midair 409', () => {
  const TIME_ROW_FIELDS = [
    'estimatedTime',
    'remainingTime',
    'workTime',
    'estimated_time',
    'remaining_time',
    'work_time',
  ];

  it('hides time activity rows (canonical and imported snake_case) from a non-member but keeps them for a member', async () => {
    const { bug, member, outsider } = await setupAccess();
    await setTimes(bug.id, '10.25', '4.50');
    // Canonical rows through the API (member edits): a time change and comment work time.
    await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
      payload: { remainingTime: 2 },
    });
    await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/comment`,
      headers: member.headers,
      payload: { text: 'worked on it', workTime: 1.5 },
    });
    // An ordinary visible row, plus the snake_case rows an import may keep verbatim.
    await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
      payload: { summary: 'renamed' },
    });
    for (const field of ['estimated_time', 'work_time']) {
      await prisma.bugActivity.create({
        data: {
          bugId: bug.id,
          actorEmail: 'import@x.io',
          field,
          oldValue: '1.00',
          newValue: '2.25',
        },
      });
    }

    const outsiderHistory = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/history`,
      headers: outsider.headers,
    });
    const memberHistory = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/history`,
      headers: member.headers,
    });

    expect(outsiderHistory.statusCode).toBe(200);
    const outsiderFields = outsiderHistory.json().data.map((row: { field: string }) => row.field);
    expect(outsiderFields).toEqual(expect.arrayContaining(['summary']));
    for (const field of TIME_ROW_FIELDS) expect(outsiderFields).not.toContain(field);
    for (const value of ['4.50', '2.00', '1.50', '2.25'])
      expect(outsiderHistory.body).not.toContain(value);

    expect(memberHistory.statusCode).toBe(200);
    const memberFields = memberHistory.json().data.map((row: { field: string }) => row.field);
    for (const field of ['remainingTime', 'workTime', 'estimated_time', 'work_time', 'summary']) {
      expect(memberFields).toContain(field);
    }
  });

  it('excludes time activity rows and comment work time from the 409 payload for a non-member', async () => {
    const { bug, member, outsider } = await setupAccess();
    const staleRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: outsider.headers,
    });
    const stale = staleRes.json() as { delta_ts: string; updateToken: string };
    await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: member.headers,
      payload: { estimatedTime: 9.25 },
    });
    await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/comment`,
      headers: member.headers,
      payload: { text: 'intervening work', workTime: 2 },
    });

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: outsider.headers,
      payload: { summary: 'late edit', delta_ts: stale.delta_ts, token: stale.updateToken },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({ code: 'midair_collision' });
    const fields = res.json().activity.map((row: { field: string }) => row.field);
    for (const field of TIME_ROW_FIELDS) expect(fields).not.toContain(field);
    expect(res.body).not.toContain('9.25');
    expect(res.body).not.toContain('2.00');
    // The intervening public comment is still reported, without its work time.
    expect(res.json().comments).toHaveLength(1);
    expect(res.json().comments[0]).toMatchObject({ text: 'intervening work', workTime: null });
  });
});

describe('boolean chart OR semantics with time conditions', () => {
  it('matches the OR of two time conditions in one group', async () => {
    const { t, member } = await setupAccess();
    const low = await insertBug(t, { summary: 'or-time sentinel low' });
    const mid = await insertBug(t, { summary: 'or-time sentinel mid' });
    const high = await insertBug(t, { summary: 'or-time sentinel high' });
    await setTimes(low.id, '0.50', null);
    await setTimes(mid.id, '5.00', null);
    await setTimes(high.id, '20.00', null);
    const predicate = chart([
      { field: 'estimatedTime', operator: 'lessThan', value: '1' },
      { field: 'estimatedTime', operator: 'greaterThan', value: '10' },
    ]);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${predicate}&columns=id`,
      headers: member.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(
      res
        .json()
        .bugs.map((b: { id: number }) => b.id)
        .sort((a: number, b: number) => a - b),
    ).toEqual([low.id, high.id].sort((a: number, b: number) => a - b));
  });

  it('ORs a time condition with an ordinary condition in one group and ANDs across groups', async () => {
    const { t, member } = await setupAccess();
    const newLow = await insertBug(t, { summary: 'or-mix sentinel', status: 'NEW' });
    const newHigh = await insertBug(t, { summary: 'or-mix sentinel', status: 'NEW' });
    const resolvedLow = await insertBug(t, { summary: 'or-mix sentinel', status: 'RESOLVED' });
    await setTimes(newLow.id, '1.00', null);
    await setTimes(newHigh.id, '6.00', null);
    await setTimes(resolvedLow.id, '1.00', null);
    const orOnly = chart([
      { field: 'estimatedTime', operator: 'greaterThan', value: '5' },
      { field: 'status', operator: 'equals', value: 'NEW' },
    ]);
    const orAnd = chart(
      [
        { field: 'estimatedTime', operator: 'greaterThan', value: '5' },
        { field: 'status', operator: 'equals', value: 'NEW' },
      ],
      [{ field: 'estimatedTime', operator: 'greaterThan', value: '5' }],
    );

    const orRes = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${orOnly}&columns=id`,
      headers: member.headers,
    });
    const andRes = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${orAnd}&columns=id`,
      headers: member.headers,
    });

    expect(orRes.statusCode).toBe(200);
    expect(andRes.statusCode).toBe(200);
    // OR group: newLow matches via status, newHigh via time; resolvedLow matches neither leaf.
    expect(
      orRes
        .json()
        .bugs.map((b: { id: number }) => b.id)
        .sort((a: number, b: number) => a - b),
    ).toEqual([newLow.id, newHigh.id].sort((a: number, b: number) => a - b));
    // AND across groups: only newHigh satisfies the time group and the est > 5 group.
    expect(andRes.json().bugs.map((b: { id: number }) => b.id)).toEqual([newHigh.id]);
  });

  it('still returns 403 for a non-member OR group of time conditions', async () => {
    const { outsider } = await setupAccess();
    const predicate = chart([
      { field: 'estimatedTime', operator: 'lessThan', value: '1' },
      { field: 'estimatedTime', operator: 'greaterThan', value: '10' },
    ]);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${predicate}&columns=id`,
      headers: outsider.headers,
    });

    expect(res.statusCode).toBe(403);
  });
});
