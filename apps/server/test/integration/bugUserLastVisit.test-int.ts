/**
 * M4 task 70 RED — Bugzilla::WebService::BugUserLastVisit parity.
 *
 * GET  /rest/bug_user_last_visit/:id       -> [{ id, last_visit_ts }]
 * GET  /rest/bug_user_last_visit?ids=1,2   -> [{ id, last_visit_ts }]
 * POST /rest/bug_user_last_visit/:id       -> [{ id, last_visit_ts }]
 * POST /rest/bug_user_last_visit {ids}     -> one row per id, sharing a timestamp
 *
 * Only involved users may update a visible bug. Reads and writes are scoped to
 * the authenticated user; invisible bugs remain 404. `last_visit_keep_days`
 * prunes old per-user/per-bug rows during login maintenance, retaining recent
 * timestamps exactly rather than replacing them.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  createApiKeyFor,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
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

async function involvedBug(email: string, suffix = 'visit') {
  const taxonomy = await createTaxonomy(`${suffix}-${Math.random().toString(36).slice(2, 8)}`);
  return insertBug(taxonomy, { reporterEmail: email, summary: `${suffix} bug` });
}

describe('BugUserLastVisit update and get', () => {
  it('creates a visit for an involved user and returns exactly the stored timestamp on get', async () => {
    const { user, headers } = await authed();
    const bug = await involvedBug(user.email);

    const updated = await app.inject({
      method: 'POST',
      url: `/rest/bug_user_last_visit/${bug.id}`,
      headers,
    });
    const read = await app.inject({
      method: 'GET',
      url: `/rest/bug_user_last_visit/${bug.id}`,
      headers,
    });

    expect(updated.statusCode).toBe(200);
    expect(updated.json()).toEqual([{ id: bug.id, last_visit_ts: expect.any(String) }]);
    expect(Number.isNaN(Date.parse(updated.json()[0].last_visit_ts))).toBe(false);
    expect(read.statusCode).toBe(200);
    expect(read.json()).toEqual(updated.json());
  });

  it('updates the existing per-user/per-bug row instead of returning duplicate visits', async () => {
    const { user, headers } = await authed();
    const bug = await involvedBug(user.email, 'repeat-visit');

    await app.inject({ method: 'POST', url: `/rest/bug_user_last_visit/${bug.id}`, headers });
    const second = await app.inject({
      method: 'POST',
      url: `/rest/bug_user_last_visit/${bug.id}`,
      headers,
    });
    const all = await app.inject({ method: 'GET', url: '/rest/bug_user_last_visit', headers });

    expect(second.statusCode).toBe(200);
    expect(all.statusCode).toBe(200);
    expect(all.json()).toEqual(second.json());
  });

  it('supports bulk updates with one timestamp and bulk gets in requested id order', async () => {
    const { user, headers } = await authed();
    const first = await involvedBug(user.email, 'bulk-first');
    const second = await involvedBug(user.email, 'bulk-second');

    const updated = await app.inject({
      method: 'POST',
      url: '/rest/bug_user_last_visit',
      headers,
      payload: { ids: [second.id, first.id] },
    });
    const read = await app.inject({
      method: 'GET',
      url: `/rest/bug_user_last_visit?ids=${second.id},${first.id}`,
      headers,
    });

    expect(updated.statusCode).toBe(200);
    expect(updated.json().map((row: { id: number }) => row.id)).toEqual([second.id, first.id]);
    expect(updated.json()[0].last_visit_ts).toBe(updated.json()[1].last_visit_ts);
    expect(read.statusCode).toBe(200);
    expect(read.json()).toEqual(updated.json());
  });

  it('rejects an empty bulk update with a 400 envelope', async () => {
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug_user_last_visit',
      headers,
      payload: { ids: [] },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('requires authentication for reads and writes', async () => {
    const { user } = await authed();
    const bug = await involvedBug(user.email, 'auth-visit');

    expect(
      (await app.inject({ method: 'GET', url: `/rest/bug_user_last_visit/${bug.id}` })).statusCode,
    ).toBe(401);
    expect(
      (await app.inject({ method: 'POST', url: `/rest/bug_user_last_visit/${bug.id}` })).statusCode,
    ).toBe(401);
  });

  it('forbids updates from a visible user who is not involved in the bug', async () => {
    const { headers } = await authed();
    const bug = await involvedBug('reporter@x.io', 'uninvolved-visit');

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug_user_last_visit/${bug.id}`,
      headers,
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });
});

describe('BugUserLastVisit per-user authorization', () => {
  it('does not expose or overwrite another involved user timestamp', async () => {
    const first = await authed();
    const second = await authed();
    const taxonomy = await createTaxonomy('last-visit-two-users');
    const bug = await insertBug(taxonomy, {
      reporterEmail: first.user.email,
      assigneeEmail: second.user.email,
    });

    const firstUpdate = await app.inject({
      method: 'POST',
      url: `/rest/bug_user_last_visit/${bug.id}`,
      headers: first.headers,
    });
    const secondBefore = await app.inject({
      method: 'GET',
      url: `/rest/bug_user_last_visit/${bug.id}`,
      headers: second.headers,
    });
    const secondUpdate = await app.inject({
      method: 'POST',
      url: `/rest/bug_user_last_visit/${bug.id}`,
      headers: second.headers,
    });
    const firstAfter = await app.inject({
      method: 'GET',
      url: `/rest/bug_user_last_visit/${bug.id}`,
      headers: first.headers,
    });

    expect(firstUpdate.statusCode).toBe(200);
    expect(secondBefore.statusCode).toBe(200);
    expect(secondBefore.json()).toEqual([{ id: bug.id, last_visit_ts: null }]);
    expect(secondUpdate.statusCode).toBe(200);
    expect(firstAfter.statusCode).toBe(200);
    expect(firstAfter.json()).toEqual(firstUpdate.json());
  });
});

describe('BugUserLastVisit retention', () => {
  it('prunes only timestamps outside last_visit_keep_days and retains recent timestamps exactly', async () => {
    const { user, headers } = await authed();
    const staleBug = await involvedBug(user.email, 'stale-visit');
    const recentBug = await involvedBug(user.email, 'recent-visit');
    const recentTimestamp = new Date('2999-01-02T03:04:05.000Z');
    await prisma.$executeRaw`
      INSERT INTO BugUserLastVisit (userId, bugId, lastVisitTs)
      VALUES (${user.id}, ${staleBug.id}, ${new Date('2000-01-01T00:00:00.000Z')}),
             (${user.id}, ${recentBug.id}, ${recentTimestamp})
    `;
    await prisma.systemParameter.upsert({
      where: { name: 'last_visit_keep_days' },
      update: { value: '30' },
      create: { name: 'last_visit_keep_days', value: '30' },
    });

    await loginAs(app, user);
    const res = await app.inject({ method: 'GET', url: '/rest/bug_user_last_visit', headers });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([
      { id: recentBug.id, last_visit_ts: recentTimestamp.toISOString() },
    ]);
  });
});

describe('BugUserLastVisit id caps', () => {
  it('rejects a bulk GET with more than 100 ids', async () => {
    const { headers } = await authed();
    const ids = Array.from({ length: 101 }, (_, i) => i + 1);
    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug_user_last_visit?ids=${ids.join(',')}`,
      headers,
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects a bulk POST with more than 100 ids', async () => {
    const { headers } = await authed();
    const ids = Array.from({ length: 101 }, (_, i) => i + 1);
    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug_user_last_visit',
      headers,
      payload: { ids },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('accepts a 100-id bulk POST', async () => {
    const { user, headers } = await authed();
    const bugs = [];
    for (let i = 0; i < 100; i++) bugs.push(await involvedBug(user.email, `cap-${i}`));
    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug_user_last_visit',
      headers,
      payload: { ids: bugs.map((b) => b.id) },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveLength(100);
  });
});
