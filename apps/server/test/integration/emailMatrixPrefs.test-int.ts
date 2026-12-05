/**
 * M5 profile email page — role × event matrix management API (RED).
 *
 * The settings surface must manage the full Bugzilla 5.2 email_setting
 * matrix without going through the importer:
 *
 *   GET /rest/user/email-matrix
 *     -> { data: Record<"relationship:event", boolean> }
 *     The EFFECTIVE state of every matrix cell (4 roles x 14 events plus the
 *     two REL_ANY flag cells). Effective state resolution, in priority order:
 *       1. an explicit composite row for that cell wins,
 *       2. a legacy named opt-out (FIELD_CHANGE etc.) suppresses the numeric
 *          events it owns, in every relationship,
 *       3. otherwise the canonical 5.2 default (isDefaultEnabled).
 *
 *   PUT /rest/user/email-matrix   { cells: Record<"relationship:event", boolean> }
 *     -> { data: <effective matrix after the save> }
 *     Persists every cell atomically: all keys are validated first and all
 *     rows are written in one transaction. A single unknown relationship,
 *     unknown event, flag cell under a role relationship, role event under
 *     REL_ANY, or malformed key rejects the whole batch (400, nothing saved).
 *
 * The endpoint must not change the runtime matrix semantics: persisted cells
 * are resolved by the same getPreferencesForUsers() the bugmail path uses.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  GLOBAL_EVENTS,
  isDefaultEnabled,
  MATRIX_EVENTS,
  MATRIX_RELATIONSHIPS,
} from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  getPreferencesForUsers,
  setPreference,
} from '../../src/repositories/emailPreferenceRepository';
import { createApiKeyFor, createUser } from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(async () => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });
const key = (relationship: number, event: number) => `${relationship}:${event}`;

/** The full management surface: role cells plus the REL_ANY flag cells. */
const ALL_CELLS = [
  ...MATRIX_RELATIONSHIPS.flatMap((relationship) =>
    MATRIX_EVENTS.map((event) => ({ relationship, event })),
  ),
  ...GLOBAL_EVENTS.map((event) => ({ relationship: 100, event })),
];
const ALL_KEYS = ALL_CELLS.map(({ relationship, event }) => key(relationship, event));

async function authed() {
  const user = await createUser();
  const { key: apiKey } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${apiKey}` } };
}

describe('GET /rest/user/email-matrix', () => {
  it('returns the effective 5.2 default for every matrix cell of a new user', async () => {
    const { headers } = await authed();

    const res = await app.inject({ method: 'GET', url: '/rest/user/email-matrix', headers });

    expect(res.statusCode).toBe(200);
    expect(Object.keys(res.json().data).sort()).toEqual([...ALL_KEYS].sort());
    for (const { relationship, event } of ALL_CELLS) {
      expect(res.json().data[key(relationship, event)], key(relationship, event)).toBe(
        isDefaultEnabled(relationship, event),
      );
    }
  });

  it('reflects explicit composite rows in both directions', async () => {
    const { user, headers } = await authed();
    await setPreference(user.id, '2:2' as never, false); // opt out of a default-on cell
    await setPreference(user.id, '2:51' as never, true); // opt into a default-off cell

    const res = await app.inject({ method: 'GET', url: '/rest/user/email-matrix', headers });

    expect(res.json().data['2:2']).toBe(false);
    expect(res.json().data['2:51']).toBe(true);
    // Untouched neighbors keep their defaults.
    expect(res.json().data['0:2']).toBe(true);
    expect(res.json().data['3:51']).toBe(false);
  });

  it('honors legacy named opt-outs for the numeric events they own', async () => {
    const { user, headers } = await authed();
    await setPreference(user.id, 'FIELD_CHANGE', false);

    const res = await app.inject({ method: 'GET', url: '/rest/user/email-matrix', headers });
    const data = res.json().data;
    for (const relationship of MATRIX_RELATIONSHIPS) {
      for (const event of MATRIX_EVENTS) {
        // legacyEventName: 2 -> COMMENT, 3/4 -> ATTACHMENT, everything else -> FIELD_CHANGE.
        const ownedByFieldChange = event !== 2 && event !== 3 && event !== 4;
        expect(data[key(relationship, event)], key(relationship, event)).toBe(!ownedByFieldChange);
      }
    }
    // The global flag cells are not affected by the FIELD_CHANGE opt-out.
    expect(data['100:100']).toBe(true);
    expect(data['100:101']).toBe(true);

    await setPreference(user.id, 'FLAG', false);
    const reloaded = (
      await app.inject({ method: 'GET', url: '/rest/user/email-matrix', headers })
    ).json().data;
    expect(reloaded['100:100']).toBe(false);
    expect(reloaded['100:101']).toBe(false);
  });

  it('rejects unauthenticated requests', async () => {
    expect((await app.inject({ method: 'GET', url: '/rest/user/email-matrix' })).statusCode).toBe(
      401,
    );
    expect(
      (await app.inject({ method: 'PUT', url: '/rest/user/email-matrix', payload: { cells: {} } }))
        .statusCode,
    ).toBe(401);
  });
});

describe('PUT /rest/user/email-matrix', () => {
  it('persists a batch of cells atomically and the runtime honors them', async () => {
    const { user, headers } = await authed();

    const res = await app.inject({
      method: 'PUT',
      url: '/rest/user/email-matrix',
      headers,
      payload: { cells: { '0:2': false, '2:51': true, '100:101': false } },
    });

    expect(res.statusCode).toBe(200);
    const data = res.json().data;
    expect(data['0:2']).toBe(false);
    expect(data['2:51']).toBe(true);
    expect(data['100:101']).toBe(false);
    // Cells outside the batch keep their defaults.
    expect(data['0:3']).toBe(true);
    expect(data['1:51']).toBe(false);
    expect(data['100:100']).toBe(true);

    const rows = await prisma.emailPreference.findMany({ where: { userId: user.id } });
    expect(new Map(rows.map((r) => [r.event, r.enabled]))).toEqual(
      new Map([
        ['0:2', false],
        ['2:51', true],
        ['100:101', false],
      ]),
    );

    // Same effective state on a fresh read...
    const reloaded = (
      await app.inject({ method: 'GET', url: '/rest/user/email-matrix', headers })
    ).json().data;
    expect(reloaded['0:2']).toBe(false);
    expect(reloaded['2:51']).toBe(true);
    expect(reloaded['100:101']).toBe(false);

    // ...and the bugmail runtime resolves the persisted cells the same way.
    expect(await getPreferencesForUsers([user.id], 2, 0)).toEqual(new Set([user.id]));
    expect(await getPreferencesForUsers([user.id], 51, 2)).toEqual(new Set());
    expect(await getPreferencesForUsers([user.id], 101, 100)).toEqual(new Set([user.id]));
  });

  it('re-overwrites an existing cell instead of duplicating its row', async () => {
    const { user, headers } = await authed();
    await app.inject({
      method: 'PUT',
      url: '/rest/user/email-matrix',
      headers,
      payload: { cells: { '0:2': false } },
    });
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/user/email-matrix',
      headers,
      payload: { cells: { '0:2': true } },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data['0:2']).toBe(true);
    expect(await prisma.emailPreference.count({ where: { userId: user.id } })).toBe(1);
  });

  it.each([
    ['5:2', 'unknown relationship 5 (global watcher)'],
    ['4:2', 'unknown relationship 4'],
    ['2:100', 'flag event under a role relationship'],
    ['100:2', 'role event under REL_ANY'],
    ['0:99', 'unknown event'],
    ['2:52', 'unknown negative event'],
    ['0-2', 'malformed key'],
    ['2', 'malformed key (no event)'],
    ['2:', 'malformed key (empty event)'],
    ['-1:2', 'malformed key (negative relationship)'],
  ])('rejects the cell %s (%s) without persisting anything', async (cell) => {
    const { user, headers } = await authed();

    const res = await app.inject({
      method: 'PUT',
      url: '/rest/user/email-matrix',
      headers,
      payload: { cells: { [cell]: true } },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.emailPreference.count({ where: { userId: user.id } })).toBe(0);
  });

  it('rejects a whole batch when one of its cells is invalid (all-or-nothing)', async () => {
    const { user, headers } = await authed();

    const res = await app.inject({
      method: 'PUT',
      url: '/rest/user/email-matrix',
      headers,
      payload: { cells: { '0:2': false, '0:99': true } },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.emailPreference.count({ where: { userId: user.id } })).toBe(0);
  });

  it('isolates matrix cells between users', async () => {
    const first = await authed();
    const second = await authed();
    await app.inject({
      method: 'PUT',
      url: '/rest/user/email-matrix',
      headers: first.headers,
      payload: { cells: { '0:2': false } },
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/user/email-matrix',
      headers: second.headers,
    });

    expect(res.json().data['0:2']).toBe(true);
  });
});
