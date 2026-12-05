/**
 * M5 Wave 5 RED (docs/plans/pv1-017-m5-brief.md, Wave 5): votes in search, list,
 * CSV, and sorting. All tests hit the REST routes.
 * - `votes` is a list/CSV column exposing `Bug.votesTotal`.
 * - GET /rest/bug/:id detail serializes `votesTotal` (strict bugSchema must not
 *   silently drop it).
 * - `votes` chart filtering uses the numeric operators against votesTotal.
 * - `sort`/`dir` query params: `sort=votes` sorts by votesTotal (default asc);
 *   `sort=votes&dir=desc` descending; with no sort the default order remains id asc;
 *   invalid sort or dir → the 400 error envelope. Sorting applies to CSV too.
 *
 * Fixture invariant: every vote fixture writes BugVote rows and then sets
 * `Bug.votesTotal` to SUM(BugVote.count), asserted in `setVotes`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createApiKeyFor, createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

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

const votesSum = async (bugId: number) =>
  Number(
    (await prisma.bugVote.aggregate({ where: { bugId }, _sum: { count: true } }))._sum.count ?? 0,
  );

/**
 * Writes the given votes for a bug and keeps the fixture invariant:
 * `Bug.votesTotal === SUM(BugVote.count)`.
 */
async function setVotes(bugId: number, votes: [string, number][]) {
  for (const [email, count] of votes) {
    await prisma.bugVote.create({ data: { bugId, email, count } });
  }
  const total = await votesSum(bugId);
  await prisma.bug.update({ where: { id: bugId }, data: { votesTotal: total } });
  expect((await prisma.bug.findUniqueOrThrow({ where: { id: bugId } })).votesTotal).toBe(total);
  return total;
}

/** A unique summary marker so parallel-worker rows from other files never match. */
const marker = () => `m5w5${Math.random().toString(36).slice(2, 8)}`;

/** A product with voting enabled and three marker-scoped bugs voted 5 / 3 / 0. */
async function setup() {
  const m = marker();
  const t = await createTaxonomy(`m5w5-${m}`);
  await prisma.product.update({
    where: { id: t.product.id },
    data: { votesPerUser: 10, votesToConfirm: 0 },
  });
  // Ids ascend none, high, mid while votes are none=0, high=5, mid=3, so votes
  // asc, votes desc, and id asc are three distinct orders.
  const none = await insertBug(t, { summary: `${m} none` });
  const high = await insertBug(t, { summary: `${m} high` });
  const mid = await insertBug(t, { summary: `${m} mid` });
  await setVotes(none.id, []);
  await setVotes(high.id, [
    ['a@x.io', 3],
    ['b@x.io', 2],
  ]);
  await setVotes(mid.id, [['a@x.io', 3]]);
  return { m, t, bugs: { high, mid, none } };
}

const chart = (field: string, operator: string, value?: string): string =>
  encodeURIComponent(JSON.stringify([[{ field, operator, value }]] as unknown as BooleanChart));

describe('GET /rest/bug votes column', () => {
  it('returns votes totals for columns=id,votes', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id,votes`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    const { data } = res.json();
    expect(data).toHaveLength(3);
    const byId = Object.fromEntries(data.map((r: { id: number }) => [r.id, r]));
    expect(byId[bugs.high.id].votes).toBe(5);
    expect(byId[bugs.mid.id].votes).toBe(3);
    expect(byId[bugs.none.id].votes).toBe(0);
    // Only the requested columns come back.
    expect(Object.keys(data[0]).sort()).toEqual(['id', 'votes']);
  });

  it('exposes the same totals as SUM(BugVote.count)', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id,votes`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    for (const row of res.json().data) {
      expect(row.votes).toBe(await votesSum(row.id));
    }
  });

  it('does not add votes to the default columns', async () => {
    const { m } = await setup();
    const { headers } = await authed();

    const res = await app.inject({ method: 'GET', url: `/rest/bug?quicksearch=${m}`, headers });

    expect(res.statusCode).toBe(200);
    expect(Object.keys(res.json().data[0]).sort()).toEqual([
      'assignee',
      'id',
      'priority',
      'product',
      'status',
      'summary',
    ]);
  });
});

describe('GET /rest/bug/:id votesTotal', () => {
  it('serializes votesTotal equal to SUM(BugVote.count)', async () => {
    const { bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${bugs.high.id}`, headers });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.votesTotal).toBe(5);
    expect(body.votesTotal).toBe(await votesSum(bugs.high.id));
  });

  it('serializes votesTotal as zero for a bug with no votes', async () => {
    const { bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${bugs.none.id}`, headers });

    expect(res.statusCode).toBe(200);
    expect(res.json().votesTotal).toBe(0);
  });
});

describe('votes chart filtering', () => {
  it('filters by votes greaterThan against the denormalized total', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id&chart=${chart('votes', 'greaterThan', '2')}`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    const { data, total } = res.json();
    expect(data.map((r: { id: number }) => r.id)).toEqual([bugs.high.id, bugs.mid.id]);
    expect(total).toBe(2);
  });

  it('filters by votes equals', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id&chart=${chart('votes', 'equals', '3')}`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((r: { id: number }) => r.id)).toEqual([bugs.mid.id]);
  });

  it('treats votes isEmpty as zero votes', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id&chart=${chart('votes', 'isEmpty')}`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((r: { id: number }) => r.id)).toEqual([bugs.none.id]);
  });
});

describe('chart schema validation', () => {
  // M5 follow-up: the 400 envelope carries the FIRST schema issue's message, so
  // callers can tell exactly what was wrong with their votes condition.
  const invalidVotesCharts: [string, string, string][] = [
    [
      'a malformed numeric value',
      chart('votes', 'equals', 'abc'),
      'votes requires a canonical integer value',
    ],
    [
      'an out-of-range numeric value',
      chart('votes', 'greaterThan', '2147483648'),
      'votes value must fit in a signed 32-bit integer',
    ],
    [
      'an invalid votes operator',
      chart('votes', 'contains', '1'),
      'votes supports only numeric and empty operators',
    ],
  ];

  it.each(invalidVotesCharts)(
    'rejects %s in the bug list with a 400 envelope naming the problem',
    async (_label, invalidChart, message) => {
      const { headers } = await authed();

      const res = await app.inject({
        method: 'GET',
        url: `/rest/bug?chart=${invalidChart}`,
        headers,
      });

      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual({ error: true, code: 400, message });
    },
  );

  it.each(invalidVotesCharts)(
    'rejects %s in reports with a 400 envelope naming the problem',
    async (_label, invalidChart, message) => {
      const { headers } = await authed();

      const res = await app.inject({
        method: 'GET',
        url: `/rest/report?groupBy=status&chart=${invalidChart}`,
        headers,
      });

      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual({ error: true, code: 400, message });
    },
  );

  it.each(invalidVotesCharts)(
    'rejects %s in the CSV export with a 400 envelope naming the problem',
    async (_label, invalidChart, message) => {
      const { headers } = await authed();

      const res = await app.inject({
        method: 'GET',
        url: `/rest/bug.csv?columns=id&chart=${invalidChart}`,
        headers,
      });

      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual({ error: true, code: 400, message });
    },
  );

  it('keeps the malformed-JSON chart message for a chart that is not JSON at all', async () => {
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${encodeURIComponent('not json')}`,
      headers,
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: 'chart must be valid JSON' });
  });
});

describe('GET /rest/bug sorting', () => {
  it('sorts by votes descending with sort=votes&dir=desc', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id&sort=votes&dir=desc`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((r: { id: number }) => r.id)).toEqual([
      bugs.high.id,
      bugs.mid.id,
      bugs.none.id,
    ]);
  });

  it('sorts by votes ascending by default when sort=votes has no dir', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id&sort=votes`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((r: { id: number }) => r.id)).toEqual([
      bugs.none.id,
      bugs.mid.id,
      bugs.high.id,
    ]);
  });

  it('sorts explicitly ascending with sort=votes&dir=asc', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id&sort=votes&dir=asc`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((r: { id: number }) => r.id)).toEqual([
      bugs.none.id,
      bugs.mid.id,
      bugs.high.id,
    ]);
  });

  it('keeps the default id asc order when no sort is given', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();
    const ids = [bugs.high.id, bugs.mid.id, bugs.none.id].sort((a, b) => a - b);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((r: { id: number }) => r.id)).toEqual(ids);
  });

  it('ignores dir=desc when no sort is given and keeps id asc order', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();
    const ids = [bugs.high.id, bugs.mid.id, bugs.none.id].sort((a, b) => a - b);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id&dir=desc`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((r: { id: number }) => r.id)).toEqual(ids);
  });

  it('rejects an unknown sort column with 400', async () => {
    const { m } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&sort=nope`,
      headers,
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  // M5 follow-up (item 10): relation-count sorting is removed. `keywords` stays
  // selectable as a column, but `sort=keywords` is rejected like any unknown sort.
  it('rejects sort=keywords with 400 even though keywords stays selectable', async () => {
    const { m } = await setup();
    const { headers } = await authed();

    const columns = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id,keywords`,
      headers,
    });
    expect(columns.statusCode).toBe(200);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&columns=id&sort=keywords`,
      headers,
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects an invalid dir with 400', async () => {
    const { m } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${m}&sort=votes&dir=sideways`,
      headers,
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });
});

describe('GET /rest/bug.csv votes', () => {
  it('exports id,votes with the vote totals', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug.csv?quicksearch=${m}&columns=id,votes`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('text/csv; charset=utf-8');
    const lines = res.body.split('\r\n');
    expect(lines[0]).toBe('id,votes');
    const byId = new Map(
      lines.slice(1).map((line) => {
        const [id, votes] = line.split(',');
        return [Number(id), Number(votes)];
      }),
    );
    expect(byId.get(bugs.high.id)).toBe(5);
    expect(byId.get(bugs.mid.id)).toBe(3);
    expect(byId.get(bugs.none.id)).toBe(0);
  });

  it('sorts CSV rows by votes descending with sort=votes&dir=desc', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug.csv?quicksearch=${m}&columns=id,votes&sort=votes&dir=desc`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    const ids = res.body
      .split('\r\n')
      .slice(1)
      .map((line) => Number(line.split(',')[0]));
    expect(ids).toEqual([bugs.high.id, bugs.mid.id, bugs.none.id]);
  });

  it('keeps CSV id asc order by default', async () => {
    const { m, bugs } = await setup();
    const { headers } = await authed();
    const ids = [bugs.high.id, bugs.mid.id, bugs.none.id].sort((a, b) => a - b);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug.csv?quicksearch=${m}&columns=id`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    const rows = res.body
      .split('\r\n')
      .slice(1)
      .map((line) => Number(line.split(',')[0]));
    expect(rows).toEqual(ids);
  });

  it('rejects an unknown sort column in CSV with 400', async () => {
    const { m } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug.csv?quicksearch=${m}&sort=nope`,
      headers,
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });
});
