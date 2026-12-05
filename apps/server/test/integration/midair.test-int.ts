import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { getBugVersion } from '../../src/repositories/bugRepository';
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

async function fixture(suffix = 'midair') {
  const taxonomy = await createTaxonomy(suffix);
  const editors = await createGroupRow(`${suffix}-editors`);
  await setControl(taxonomy.product.id, editors.id, { editBugs: true });
  const user = await createUser({ email: `${suffix}@x.io` });
  await addToGroup(user.id, editors.id);
  const { key } = await createApiKeyFor(user);
  const bug = await insertBug(taxonomy, { summary: 'original', priority: 'P3' });
  const headers = { authorization: `ApiKey ${key}` };
  return { taxonomy, bug, user, headers };
}

async function version(bugId: number, headers: { authorization: string }) {
  const res = await app.inject({ method: 'GET', url: `/rest/bug/${bugId}`, headers });
  expect(res.statusCode).toBe(200);
  return res.json() as { delta_ts: string; updateToken: string };
}

async function put(
  bugId: number,
  headers: { authorization: string },
  payload: Record<string, unknown>,
) {
  return app.inject({ method: 'PUT', url: `/rest/bug/${bugId}`, headers, payload });
}

describe('getBugVersion high-water values', () => {
  it('returns the newest history timestamp and the max activity/comment ids', async () => {
    const f = await fixture('version-max');
    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: f.bug.id } });
    // Insertion order is NOT newest-first in either table.
    await prisma.bugActivity.createMany({
      data: [
        {
          bugId: f.bug.id,
          actorEmail: 'a@x.io',
          field: 'severity',
          newValue: 'minor',
          createdAt: new Date('2025-01-01T00:00:00Z'),
        },
        {
          bugId: f.bug.id,
          actorEmail: 'b@x.io',
          field: 'priority',
          newValue: 'P1',
          createdAt: new Date('2025-01-03T00:00:00Z'),
        },
        {
          bugId: f.bug.id,
          actorEmail: 'c@x.io',
          field: 'whiteboard',
          newValue: 'wb',
          createdAt: new Date('2025-01-02T00:00:00Z'),
        },
      ],
    });
    await prisma.bugComment.createMany({
      data: [
        {
          bugId: f.bug.id,
          authorEmail: 'a@x.io',
          text: 'first',
          createdAt: new Date('2025-01-04T00:00:00Z'),
        },
        {
          bugId: f.bug.id,
          authorEmail: 'b@x.io',
          text: 'second',
          createdAt: new Date('2025-01-05T00:00:00Z'),
        },
      ],
    });
    // The bug row is older than its history: delta_ts must come from history.
    await prisma.bug.update({
      where: { id: f.bug.id },
      data: { updatedAt: new Date('2025-01-01T12:00:00Z') },
    });

    const version = await getBugVersion(f.bug.id);

    const activities = await prisma.bugActivity.findMany({
      where: { bugId: f.bug.id },
      orderBy: { id: 'asc' },
    });
    const comments = await prisma.bugComment.findMany({
      where: { bugId: f.bug.id },
      orderBy: { id: 'asc' },
    });
    expect(version.deltaTs).toBe('2025-01-05T00:00:00.000Z');
    expect(version.activityId).toBe(activities[activities.length - 1].id);
    expect(version.commentId).toBe(comments[comments.length - 1].id);
  });

  it('falls back to the bug row when the bug has no history', async () => {
    const f = await fixture('version-empty');
    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: f.bug.id } });

    const version = await getBugVersion(f.bug.id);

    expect(version.deltaTs).toBe(bug.updatedAt.toISOString());
    expect(version.activityId).toBe(0);
    expect(version.commentId).toBe(0);
  });
});

describe('credential-bound bug versions', () => {
  it('returns ISO delta_ts and an updateToken and advances versions for scalar, comment, and CC activity', async () => {
    const f = await fixture('version-read');
    const initial = await version(f.bug.id, f.headers);
    expect(new Date(initial.delta_ts).toISOString()).toBe(initial.delta_ts);
    expect(initial.updateToken).toEqual(expect.any(String));

    await put(f.bug.id, f.headers, { summary: 'scalar edit' });
    const scalar = await version(f.bug.id, f.headers);
    await app.inject({
      method: 'POST',
      url: `/rest/bug/${f.bug.id}/comment`,
      headers: f.headers,
      payload: { text: 'new comment' },
    });
    const commented = await version(f.bug.id, f.headers);
    await app.inject({
      method: 'POST',
      url: `/rest/bug/${f.bug.id}/cc`,
      headers: f.headers,
      payload: { email: 'cc@x.io' },
    });
    const cc = await version(f.bug.id, f.headers);

    expect(scalar.updateToken).not.toBe(initial.updateToken);
    expect(commented.updateToken).not.toBe(scalar.updateToken);
    expect(cc.updateToken).not.toBe(commented.updateToken);
    expect(Date.parse(scalar.delta_ts)).toBeGreaterThanOrEqual(Date.parse(initial.delta_ts));
    expect(Date.parse(commented.delta_ts)).toBeGreaterThanOrEqual(Date.parse(scalar.delta_ts));
    expect(Date.parse(cc.delta_ts)).toBeGreaterThanOrEqual(Date.parse(commented.delta_ts));
  });

  it('requires delta_ts and token together and rejects invalid or cross-session tokens', async () => {
    const f = await fixture('version-validation');
    const current = await version(f.bug.id, f.headers);
    const other = await createUser({ email: 'version-other@x.io' });
    const { key } = await createApiKeyFor(other);

    const deltaOnly = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: current.delta_ts,
    });
    const tokenOnly = await put(f.bug.id, f.headers, {
      priority: 'P1',
      token: current.updateToken,
    });
    const tampered = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: current.delta_ts,
      token: `${current.updateToken}x`,
    });
    const crossSession = await put(
      f.bug.id,
      { authorization: `ApiKey ${key}` },
      { priority: 'P1', delta_ts: current.delta_ts, token: current.updateToken },
    );

    expect(deltaOnly.statusCode).toBe(400);
    expect(tokenOnly.statusCode).toBe(400);
    for (const res of [tampered, crossSession]) {
      expect(res.statusCode).toBe(403);
      expect(res.json()).toEqual({
        error: true,
        code: 'invalid_token',
        message: 'invalid or expired form token',
      });
    }
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.bug.id } })).priority).toBe('P3');
  });
});

describe('stale update conflicts', () => {
  it('returns current version data and intervening public activity/comments without applying the stale mutation', async () => {
    const f = await fixture('midair-public');
    const stale = await version(f.bug.id, f.headers);
    await put(f.bug.id, f.headers, { summary: 'someone else edited this' });
    await app.inject({
      method: 'POST',
      url: `/rest/bug/${f.bug.id}/comment`,
      headers: f.headers,
      payload: { text: 'public intervening comment' },
    });

    const res = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: stale.delta_ts,
      token: stale.updateToken,
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({
      error: true,
      code: 'midair_collision',
      message: 'bug changed while you were editing it',
      delta_ts: expect.any(String),
      token: expect.any(String),
      activity: [
        expect.objectContaining({ field: 'summary', newValue: 'someone else edited this' }),
      ],
      comments: [expect.objectContaining({ text: 'public intervening comment' })],
    });
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.bug.id } })).priority).toBe('P3');
    expect(await prisma.bugActivity.count({ where: { bugId: f.bug.id, field: 'priority' } })).toBe(
      0,
    );

    const retry = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: res.json().delta_ts,
      token: res.json().token,
    });
    expect(retry.statusCode).toBe(200);
  });

  it('detects a same-timestamp activity by its high-water ID', async () => {
    const f = await fixture('midair-same-ms');
    const stale = await version(f.bug.id, f.headers);
    const stored = await prisma.bug.findUniqueOrThrow({ where: { id: f.bug.id } });
    await prisma.bugActivity.create({
      data: {
        bugId: f.bug.id,
        actorEmail: 'other@x.io',
        field: 'summary',
        oldValue: 'original',
        newValue: 'same millisecond edit',
        createdAt: stored.updatedAt,
      },
    });

    const res = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: stale.delta_ts,
      token: stale.updateToken,
    });

    expect(res.statusCode).toBe(409);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.bug.id } })).priority).toBe('P3');
  });

  it('merges CC-only activity silently with a versioned update', async () => {
    const f = await fixture('midair-cc');
    const stale = await version(f.bug.id, f.headers);
    await app.inject({
      method: 'POST',
      url: `/rest/bug/${f.bug.id}/cc`,
      headers: f.headers,
      payload: { email: 'silent@x.io' },
    });

    const res = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: stale.delta_ts,
      token: stale.updateToken,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      priority: 'P1',
      delta_ts: expect.any(String),
      updateToken: expect.any(String),
    });
  });
});

describe('mid-air privacy redaction', () => {
  it('conflicts generically for private comments/activity without exposing contents, timestamps, or work time', async () => {
    const f = await fixture('midair-private');
    const stale = await version(f.bug.id, f.headers);
    await prisma.bugComment.create({
      data: {
        bugId: f.bug.id,
        authorEmail: 'insider@x.io',
        text: 'TOP SECRET COMMENT',
        isPrivate: true,
        workTime: '8.25',
      },
    });
    await prisma.bugActivity.create({
      data: {
        bugId: f.bug.id,
        actorEmail: 'insider@x.io',
        field: 'attachment',
        newValue: 'secret-file.txt',
        isPrivate: true,
      },
    });

    const res = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: stale.delta_ts,
      token: stale.updateToken,
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({ code: 'midair_collision', activity: [], comments: [] });
    expect(res.body).not.toContain('TOP SECRET COMMENT');
    expect(res.body).not.toContain('secret-file.txt');
    expect(res.body).not.toContain('8.25');
  });
});

/**
 * M3 gate security warning: the mid-air check ran in the route, outside the
 * update transaction (TOCTOU): an intervening change committed after the
 * pre-check but before the update's write was not detected. The expected
 * version must be re-checked inside the update transaction, after the bug
 * row lock, so a stale update that lost the race is a 409 with no side
 * effects (REST envelope preserved).
 */
describe('stale update race (transactional re-check)', () => {
  it('409s a versioned update whose pre-check passed but whose transaction lost the row lock, with no side effects', async () => {
    const f = await fixture('midair-race');
    const stale = await version(f.bug.id, f.headers);

    // T1 holds the bug row lock, then commits an intervening change.
    const holder = prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM Bug WHERE id = ${f.bug.id} FOR UPDATE`;
      await new Promise((r) => setTimeout(r, 2000));
      await tx.bugActivity.create({
        data: {
          bugId: f.bug.id,
          actorEmail: 'other@x.io',
          field: 'summary',
          oldValue: 'original',
          newValue: 'committed while you waited',
        },
      });
    });

    // T2 starts while T1 holds the lock: the route pre-check sees no
    // intervening rows, but the transactional re-check must see T1's row.
    const res = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: stale.delta_ts,
      token: stale.updateToken,
    });

    await holder;

    expect(res.statusCode).toBe(409);
    expect(res.json()).toMatchObject({
      error: true,
      code: 'midair_collision',
      message: 'bug changed while you were editing it',
      delta_ts: expect.any(String),
      token: expect.any(String),
      activity: [
        expect.objectContaining({ field: 'summary', newValue: 'committed while you waited' }),
      ],
      comments: [],
    });
    // No side effects from the stale update.
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.bug.id } })).priority).toBe('P3');
    expect(await prisma.bugActivity.count({ where: { bugId: f.bug.id, field: 'priority' } })).toBe(
      0,
    );

    // Rebasing with the fresh version from the 409 succeeds.
    const retry = await put(f.bug.id, f.headers, {
      priority: 'P1',
      delta_ts: res.json().delta_ts,
      token: res.json().token,
    });
    expect(retry.statusCode).toBe(200);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.bug.id } })).priority).toBe('P1');
  });
});
