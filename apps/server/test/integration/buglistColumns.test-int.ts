import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { COLUMNS, DEFAULT_BUGLIST_COLUMNS } from '@typezilla/shared';
import { buildApp } from '../../src/app';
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

const defaultPreferences = {
  availableColumns: COLUMNS,
  defaultColumns: DEFAULT_BUGLIST_COLUMNS,
  selectedColumns: DEFAULT_BUGLIST_COLUMNS,
  sort: [],
};

describe('/rest/user/buglist-preferences', () => {
  it('returns the available, default, and initially selected columns', async () => {
    const { headers } = await authed();

    const res = await app.inject({ method: 'GET', url: '/rest/user/buglist-preferences', headers });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(defaultPreferences);
  });

  it('persists selected columns and ordered multi-column sorting across app reloads', async () => {
    const { headers } = await authed();
    const preferences = {
      selectedColumns: ['id', 'summary', 'severity'],
      sort: [
        { column: 'priority', direction: 'desc' },
        { column: 'status', direction: 'asc' },
      ],
    };

    const put = await app.inject({
      method: 'PUT',
      url: '/rest/user/buglist-preferences',
      headers,
      payload: preferences,
    });
    expect(put.statusCode).toBe(200);
    expect(put.json()).toEqual({ ...defaultPreferences, ...preferences });

    await app.close();
    app = buildApp();
    const reloaded = await app.inject({
      method: 'GET',
      url: '/rest/user/buglist-preferences',
      headers,
    });

    expect(reloaded.statusCode).toBe(200);
    expect(reloaded.json()).toEqual({ ...defaultPreferences, ...preferences });
  });

  it('keeps bug-list preferences isolated to the user who saved them', async () => {
    const first = await authed();
    const second = await authed();
    await app.inject({
      method: 'PUT',
      url: '/rest/user/buglist-preferences',
      headers: first.headers,
      payload: { selectedColumns: ['id', 'severity'] },
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/user/buglist-preferences',
      headers: second.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(defaultPreferences);
  });

  it('rejects unknown columns without overwriting the previously saved selection', async () => {
    const { headers } = await authed();
    await app.inject({
      method: 'PUT',
      url: '/rest/user/buglist-preferences',
      headers,
      payload: { selectedColumns: ['id', 'severity'] },
    });

    const invalid = await app.inject({
      method: 'PUT',
      url: '/rest/user/buglist-preferences',
      headers,
      payload: { selectedColumns: ['id', 'not-a-column'] },
    });

    expect(invalid.statusCode).toBe(400);
    expect(invalid.json()).toEqual(envelope(400));
    const saved = await app.inject({
      method: 'GET',
      url: '/rest/user/buglist-preferences',
      headers,
    });
    expect(saved.json().selectedColumns).toEqual(['id', 'severity']);
  });
  it('rejects mixed time and non-time saved sorts', async () => {
    const { headers } = await authed();
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/user/buglist-preferences',
      headers,
      payload: {
        sort: [
          { column: 'estimatedTime', direction: 'asc' },
          { column: 'status', direction: 'asc' },
        ],
      },
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects a time sort for a user outside timetrackinggroup', async () => {
    const { headers } = await authed();
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/user/buglist-preferences',
      headers,
      payload: { sort: [{ column: 'estimatedTime', direction: 'asc' }] },
    });
    expect(res.statusCode).toBe(403);
  });

  it('deduplicates columns and sort keys and rejects oversized preferences', async () => {
    const { headers } = await authed();
    const valid = await app.inject({
      method: 'PUT',
      url: '/rest/user/buglist-preferences',
      headers,
      payload: {
        selectedColumns: ['id', 'id', 'summary'],
        sort: [
          { column: 'status', direction: 'asc' },
          { column: 'status', direction: 'desc' },
        ],
      },
    });
    expect(valid.statusCode).toBe(200);
    expect(valid.json().selectedColumns).toEqual(['id', 'summary']);
    expect(valid.json().sort).toEqual([{ column: 'status', direction: 'asc' }]);

    const oversized = await app.inject({
      method: 'PUT',
      url: '/rest/user/buglist-preferences',
      headers,
      payload: { selectedColumns: Array.from({ length: 30 }, () => 'summary') },
    });
    expect(oversized.statusCode).toBe(400);
  });
});

describe('GET /rest/bug multi-column sorting', () => {
  it('applies each explicit direction in order and breaks all remaining ties by ascending id', async () => {
    const { headers } = await authed();
    const taxonomy = await createTaxonomy('multi-sort');
    const p2 = await insertBug(taxonomy, {
      summary: 'multi-sort sentinel p2',
      priority: 'P2',
      status: 'NEW',
    });
    const firstP1New = await insertBug(taxonomy, {
      summary: 'multi-sort sentinel first p1 new',
      priority: 'P1',
      status: 'NEW',
    });
    const p1Resolved = await insertBug(taxonomy, {
      summary: 'multi-sort sentinel resolved',
      priority: 'P1',
      status: 'RESOLVED',
      resolution: 'FIXED',
    });
    const secondP1New = await insertBug(taxonomy, {
      summary: 'multi-sort sentinel second p1 new',
      priority: 'P1',
      status: 'NEW',
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug?quicksearch=multi-sort%20sentinel&columns=id&sort=priority,status&dir=asc,desc',
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((bug: { id: number }) => bug.id)).toEqual([
      p1Resolved.id,
      firstP1New.id,
      secondP1New.id,
      p2.id,
    ]);
  });
});
