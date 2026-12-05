/**
 * Contract (M4 Wave C task 14, see docs/plans/pv1-014-m4-brief.md §2 decisions 11-12, 16):
 * REST routes in `routes/rest.ts` + `whineSchema` in `routes/schemas.ts`:
 *   GET    /rest/whine                auth -> 200 { data: whine[] }   (the caller's own schedules)
 *   POST   /rest/whine                auth -> 201 whine   body = { savedSearchId, recipients: string[],
 *                                     cadence: 'daily'|'weekly', dayOfWeek?, hourUtc? } (createWhine input)
 *   DELETE /rest/whine/:id            auth -> 204; owner or admin for any
 * whine row = { id, savedSearchId, createdByUserId, cadence, dayOfWeek, hourUtc, isActive,
 *               lastRunAt, createdAt, recipients: string[] } (whineSchema).
 * Error envelope: { error: true, code, message }. Anonymous -> 401; unknown id -> 404;
 * non-owner delete -> 403; validation (unknown recipient, weekly without dayOfWeek,
 * another user's private saved search) -> 400/404 as documented in whineRepository.test-int.ts.
 * `NOTIFICATION_EVENTS` (packages/shared/src/schemas/notification.ts) gains 'WHINE',
 * so GET/PUT /rest/user/preferences include/accept it like the existing events.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NOTIFICATION_EVENTS, type BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
import { addToGroup, createApiKeyFor, createGroupRow, createUser } from '../helpers/fixtures';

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

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

const post = (headers: Record<string, string>, body: object) =>
  app.inject({ method: 'POST', url: '/rest/whine', headers, payload: body });

async function makeWhine(user: { id: number; email: string }, headers: Record<string, string>) {
  const saved = await createSavedSearch(user.id, 'n', chart);
  const res = await post(headers, {
    savedSearchId: saved.id,
    recipients: [user.email],
    cadence: 'daily',
  });
  expect(res.statusCode, `POST /rest/whine fixture failed: ${res.body}`).toBe(201);
  return res.json() as { id: number };
}

describe('GET /rest/whine', () => {
  it('returns 401 with the envelope without credentials', async () => {
    const res = await app.inject({ method: 'GET', url: '/rest/whine' });
    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });

  it("lists the caller's whines as { data: whine[] }", async () => {
    const { user, headers } = await authed();
    const saved = await createSavedSearch(user.id, 'n', chart);
    const created = await post(headers, {
      savedSearchId: saved.id,
      recipients: [user.email],
      cadence: 'daily',
    });

    const res = await app.inject({ method: 'GET', url: '/rest/whine', headers });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((w: { id: number }) => w.id)).toEqual([created.json().id]);
  });
});

describe('POST /rest/whine', () => {
  it('returns 401 with the envelope without credentials and creates nothing', async () => {
    const res = await post(
      {},
      {
        savedSearchId: 1,
        recipients: ['a@x.io'],
        cadence: 'daily',
      },
    );

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
    expect(await prisma.whineSchedule.count()).toBe(0);
  });

  it('creates a whine and returns the whine row with recipients', async () => {
    const { user, headers } = await authed();
    const saved = await createSavedSearch(user.id, 'n', chart);

    const res = await post(headers, {
      savedSearchId: saved.id,
      recipients: [user.email],
      cadence: 'weekly',
      dayOfWeek: 3,
      hourUtc: 14,
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({
      id: expect.any(Number),
      savedSearchId: saved.id,
      createdByUserId: user.id,
      cadence: 'weekly',
      dayOfWeek: 3,
      hourUtc: 14,
      isActive: true,
      recipients: [user.email],
    });
  });

  it('returns the 404 envelope for another user’s private saved search', async () => {
    const { user, headers } = await authed();
    const owner = await createUser();
    const saved = await createSavedSearch(owner.id, 'private', chart);

    const res = await post(headers, {
      savedSearchId: saved.id,
      recipients: [user.email],
      cadence: 'daily',
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
    // Distinguishes the saved-search 404 from the unknown-route 404 ("route not found").
    expect(res.json().message).toContain('saved search');
  });

  it('returns the 400 envelope naming an unknown recipient address', async () => {
    const { user, headers } = await authed();
    const saved = await createSavedSearch(user.id, 'n', chart);

    const res = await post(headers, {
      savedSearchId: saved.id,
      recipients: ['nobody@nowhere.io'],
      cadence: 'daily',
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(res.json().message).toContain('nobody@nowhere.io');
  });

  it('returns the 400 envelope for an empty recipients list and creates nothing', async () => {
    const { user, headers } = await authed();
    const saved = await createSavedSearch(user.id, 'n', chart);

    const res = await post(headers, { savedSearchId: saved.id, recipients: [], cadence: 'daily' });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.whineSchedule.count()).toBe(0);
  });

  it('returns the 400 envelope for a weekly whine without dayOfWeek', async () => {
    const { user, headers } = await authed();
    const saved = await createSavedSearch(user.id, 'n', chart);

    const res = await post(headers, {
      savedSearchId: saved.id,
      recipients: [user.email],
      cadence: 'weekly',
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns the 400 envelope for a dayOfWeek outside 1-7 and creates nothing', async () => {
    const { user, headers } = await authed();
    const saved = await createSavedSearch(user.id, 'n', chart);

    for (const dayOfWeek of [0, 8]) {
      const res = await post(headers, {
        savedSearchId: saved.id,
        recipients: [user.email],
        cadence: 'weekly',
        dayOfWeek,
      });

      expect(res.statusCode, `dayOfWeek ${dayOfWeek}`).toBe(400);
      expect(res.json()).toEqual(envelope(400));
      expect(await prisma.whineSchedule.count()).toBe(0);
    }
  });
});

describe('DELETE /rest/whine/:id', () => {
  it('returns 204 for the owner and removes the schedule', async () => {
    const { user, headers } = await authed();
    const whine = await makeWhine(user, headers);

    const res = await app.inject({ method: 'DELETE', url: `/rest/whine/${whine.id}`, headers });

    expect(res.statusCode).toBe(204);
    const list = await app.inject({ method: 'GET', url: '/rest/whine', headers });
    expect(list.json().data.map((w: { id: number }) => w.id)).toEqual([]);
  });

  it('returns the 404 envelope for an unknown id', async () => {
    const { user, headers } = await authed();
    await makeWhine(user, headers);

    const res = await app.inject({ method: 'DELETE', url: '/rest/whine/999999', headers });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns the 403 envelope for a non-owner', async () => {
    const { user, headers } = await authed();
    const whine = await makeWhine(user, headers);
    const other = await authed();

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/whine/${whine.id}`,
      headers: other.headers,
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('lets an admin delete any whine', async () => {
    const { user, headers } = await authed();
    const whine = await makeWhine(user, headers);
    const admin = await createUser();
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(admin.id, group.id);
    const { key } = await createApiKeyFor(admin);

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/whine/${whine.id}`,
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(204);
  });
});

describe('OpenAPI document (whine routes)', () => {
  it('documents /rest/whine (get, post) and /rest/whine/:id (delete)', async () => {
    const spec = await app.inject({ method: 'GET', url: '/documentation/json' });
    expect(spec.statusCode).toBe(200);
    const doc = spec.json();
    expect(doc.paths['/rest/whine']?.get, '/rest/whine get documented').toBeDefined();
    expect(doc.paths['/rest/whine']?.post, '/rest/whine post documented').toBeDefined();
    expect(
      doc.paths['/rest/whine/{id}']?.delete,
      '/rest/whine/:id delete documented',
    ).toBeDefined();
  });

  it('documents the whine response schema (whineSchema)', async () => {
    const spec = await app.inject({ method: 'GET', url: '/documentation/json' });
    const doc = spec.json();
    const schema =
      doc.paths['/rest/whine']?.post?.responses?.['201']?.content?.['application/json']?.schema;
    for (const prop of [
      'id',
      'savedSearchId',
      'createdByUserId',
      'cadence',
      'hourUtc',
      'isActive',
      'recipients',
    ]) {
      expect(schema?.properties?.[prop], `whineSchema: ${prop}`).toBeDefined();
    }
  });
});

describe("NOTIFICATION_EVENTS gains 'WHINE'", () => {
  it('includes WHINE: true in the default preferences', async () => {
    expect(NOTIFICATION_EVENTS).toContain('WHINE');
    const { headers } = await authed();
    const res = await app.inject({ method: 'GET', url: '/rest/user/preferences', headers });
    expect(res.statusCode).toBe(200);
    expect(res.json().WHINE).toBe(true);
  });

  it('accepts WHINE in PUT /rest/user/preferences and persists it', async () => {
    const { headers } = await authed();

    const put = await app.inject({
      method: 'PUT',
      url: '/rest/user/preferences',
      headers,
      payload: { event: 'WHINE', enabled: false },
    });
    expect(put.statusCode).toBe(200);
    expect(put.json().WHINE).toBe(false);

    const get = await app.inject({ method: 'GET', url: '/rest/user/preferences', headers });
    expect(get.json().WHINE).toBe(false);
  });
});
