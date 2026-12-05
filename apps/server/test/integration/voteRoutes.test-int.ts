/**
 * M5 Wave 4 REST contract (docs/plans/pv1-017-m5-brief.md).
 * Vote routes, mounted beside the CC routes:
 * - GET /rest/bug/:id/vote → 200 { data: { total, mine } } for the caller.
 * - POST /rest/bug/:id/vote { count } → 201 on first vote, 200 on change.
 *   Count must be a positive integer; invalid/missing → 400 error envelope.
 * - DELETE /rest/bug/:id/vote → idempotent 204.
 * Error contracts: unauthenticated 401, invisible bug 404, disabled voting
 * (votesPerUser === 0) 403, budget exceeded 409 — all using the standard
 * envelope { error: true, code, message }.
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

/** A taxonomy whose product has the given vote policy, plus one bug. */
async function setup(policy: { votesPerUser?: number; votesToConfirm?: number } = {}) {
  const t = await createTaxonomy(`m5w4-${Math.random().toString(36).slice(2, 8)}`);
  await prisma.product.update({
    where: { id: t.product.id },
    data: {
      votesPerUser: policy.votesPerUser ?? 10,
      votesToConfirm: policy.votesToConfirm ?? 0,
    },
  });
  const bug = await insertBug(t);
  return { t, bug };
}

/** A bug in a product where a Mandatory group hides it from the given user. */
async function hiddenBug() {
  const group = await createGroupRow('m5w4-secret');
  const t = await createTaxonomy(`m5w4h-${Math.random().toString(36).slice(2, 8)}`);
  await setControl(t.product.id, group.id, { memberControl: 'Mandatory' });
  return { group, bug: await insertBug(t) };
}

describe('GET /rest/bug/:id/vote', () => {
  it('returns { data: { total, mine } } for the caller', async () => {
    const { bug } = await setup();
    const { headers } = await authed();
    await prisma.bugVote.create({ data: { bugId: bug.id, email: 'someone@x.io', count: 2 } });
    await prisma.bug.update({ where: { id: bug.id }, data: { votesTotal: 2 } });

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${bug.id}/vote`, headers });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ data: { total: 2, mine: 0 } });
  });

  it('returns the caller own count in mine', async () => {
    const { bug } = await setup();
    const { user, headers } = await authed();
    await prisma.bugVote.create({ data: { bugId: bug.id, email: user.email, count: 3 } });
    await prisma.bug.update({ where: { id: bug.id }, data: { votesTotal: 3 } });

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${bug.id}/vote`, headers });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ data: { total: 3, mine: 3 } });
  });

  it('returns 401 with the envelope without credentials', async () => {
    const { bug } = await setup();

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${bug.id}/vote` });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });

  it('returns 404 with the envelope for a bug the caller cannot see', async () => {
    const { bug } = await hiddenBug();
    const { headers } = await authed();

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${bug.id}/vote`, headers });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('lets a member of the hiding group read vote state', async () => {
    const { group, bug } = await hiddenBug();
    const user = await createUser();
    await addToGroup(user.id, group.id);
    const { key } = await createApiKeyFor(user);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/vote`,
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ data: { total: 0, mine: 0 } });
  });
});

describe('POST /rest/bug/:id/vote', () => {
  it('returns 201 the first time the caller votes', async () => {
    const { bug } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: 2 },
    });

    expect(res.statusCode).toBe(201);
  });

  it('returns 200 when changing an existing vote', async () => {
    const { bug } = await setup();
    const { user, headers } = await authed();
    await prisma.bugVote.create({ data: { bugId: bug.id, email: user.email, count: 1 } });

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: 3 },
    });

    expect(res.statusCode).toBe(200);
  });

  it('returns 400 with the envelope for a count of zero', async () => {
    const { bug } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: 0 },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for a negative count', async () => {
    const { bug } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: -1 },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for a non-integer count', async () => {
    const { bug } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: 1.5 },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope when count is missing', async () => {
    const { bug } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: {},
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for a count above the 32-bit integer limit', async () => {
    const { bug } = await setup();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: 2147483648 },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 401 with the envelope without credentials', async () => {
    const { bug } = await setup();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      payload: { count: 1 },
    });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });

  it('returns 404 with the envelope for a bug the caller cannot see', async () => {
    const { bug } = await hiddenBug();
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: 1 },
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns 403 with the envelope when the product has voting disabled', async () => {
    const { bug } = await setup({ votesPerUser: 0 });
    const { headers } = await authed();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: 1 },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('returns 409 with the envelope when the cast exceeds the per-product budget', async () => {
    const { bug } = await setup({ votesPerUser: 2 });
    const { user, headers } = await authed();
    await prisma.bugVote.create({ data: { bugId: bug.id, email: user.email, count: 2 } });
    await prisma.bug.update({ where: { id: bug.id }, data: { votesTotal: 2 } });

    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/vote`,
      headers,
      payload: { count: 3 },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect(
      (
        await prisma.bugVote.findUniqueOrThrow({
          where: { bugId_email: { bugId: bug.id, email: user.email } },
        })
      ).count,
    ).toBe(2);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).votesTotal).toBe(2);
  });
});

describe('DELETE /rest/bug/:id/vote', () => {
  it('returns 204 and is idempotent', async () => {
    const { bug } = await setup();
    const { user, headers } = await authed();
    await prisma.bugVote.create({ data: { bugId: bug.id, email: user.email, count: 2 } });

    const first = await app.inject({ method: 'DELETE', url: `/rest/bug/${bug.id}/vote`, headers });
    const second = await app.inject({ method: 'DELETE', url: `/rest/bug/${bug.id}/vote`, headers });

    expect(first.statusCode).toBe(204);
    expect(second.statusCode).toBe(204);
    expect(await prisma.bugVote.count({ where: { bugId: bug.id } })).toBe(0);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).votesTotal).toBe(0);
  });

  it('returns 204 even when the product has voting disabled', async () => {
    const { bug } = await setup({ votesPerUser: 0 });
    const { user, headers } = await authed();
    await prisma.bugVote.create({ data: { bugId: bug.id, email: user.email, count: 2 } });

    const res = await app.inject({ method: 'DELETE', url: `/rest/bug/${bug.id}/vote`, headers });

    expect(res.statusCode).toBe(204);
    expect(await prisma.bugVote.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('returns 401 with the envelope without credentials', async () => {
    const { bug } = await setup();

    const res = await app.inject({ method: 'DELETE', url: `/rest/bug/${bug.id}/vote` });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });

  it('returns 404 with the envelope for a bug the caller cannot see', async () => {
    const { bug } = await hiddenBug();
    const { headers } = await authed();

    const res = await app.inject({ method: 'DELETE', url: `/rest/bug/${bug.id}/vote`, headers });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });
});
