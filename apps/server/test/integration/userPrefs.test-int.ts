/**
 * M4 task 70 RED — personal bug/vote/request lists and Bugzilla 5.2 settings.
 *
 * Personal lists require authentication and return { data, total, limit, offset }:
 *   GET /rest/user/bugs?role=reporter|assignee|qa|cc&limit=50&offset=0
 *   GET /rest/user/votes?limit=50&offset=0
 *   GET /rest/user/requests?role=requester|requestee&limit=50&offset=0
 * Every list is scoped to the caller, visibility-gated and stably id-ordered.
 *
 * User settings (kept distinct from the admin default-definition routes):
 *   GET    /rest/setting/preferences
 *   GET    /rest/setting/:name/value
 *   PUT    /rest/setting/:name/value       { value }
 *   DELETE /rest/setting/:name/value       (reset to the site default)
 * Preference rows have name, value, defaultValue, legalValues, isActive and
 * isDefault. Unknown names are 404, disabled settings are 403 on writes, and
 * illegal values are 400. Disabled settings always expose the site default.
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
beforeEach(async () => {
  app = buildApp();
  await prisma.settingDefinition.createMany({
    data: Object.entries(SETTINGS).map(([name, setting]) => ({
      name,
      defaultValue: setting.defaultValue,
    })),
  });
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

const SETTINGS = {
  display_quips: { defaultValue: 'on', legalValues: ['on', 'off'], savedValue: 'off' },
  comment_sort_order: {
    defaultValue: 'oldest_to_newest',
    legalValues: ['oldest_to_newest', 'newest_to_oldest', 'newest_to_oldest_desc_first'],
    savedValue: 'newest_to_oldest',
  },
  post_bug_submit_action: {
    defaultValue: 'next_bug',
    legalValues: ['next_bug', 'same_bug', 'nothing'],
    savedValue: 'same_bug',
  },
  csv_colsepchar: { defaultValue: ',', legalValues: [',', ';'], savedValue: ';' },
  zoom_textareas: { defaultValue: 'on', legalValues: ['on', 'off'], savedValue: 'off' },
  state_addselfcc: {
    defaultValue: 'cc_unless_role',
    legalValues: ['always', 'never', 'cc_unless_role'],
    savedValue: 'always',
  },
  skin: { defaultValue: 'Dusk', legalValues: ['Dusk'], savedValue: 'standard' },
  lang: { defaultValue: 'en', legalValues: ['en', 'no'], savedValue: 'no' },
  quote_replies: {
    defaultValue: 'quoted_reply',
    legalValues: ['quoted_reply', 'simple_reply', 'off'],
    savedValue: 'simple_reply',
  },
  comment_box_position: {
    defaultValue: 'before_comments',
    legalValues: ['before_comments', 'after_comments'],
    savedValue: 'after_comments',
  },
  timezone: { defaultValue: 'local', legalValues: ['local'], savedValue: 'UTC' },
  quicksearch_fulltext: { defaultValue: 'on', legalValues: ['on', 'off'], savedValue: 'off' },
  email_format: {
    defaultValue: 'html',
    legalValues: ['html', 'text_only'],
    savedValue: 'text_only',
  },
  bugmail_delivery: {
    defaultValue: 'immediate',
    legalValues: ['immediate', 'digest'],
    savedValue: 'digest',
  },
  requestee_cc: { defaultValue: 'on', legalValues: ['on', 'off'], savedValue: 'off' },
  bugmail_new_prefix: { defaultValue: 'on', legalValues: ['on', 'off'], savedValue: 'off' },
  possible_duplicates: { defaultValue: 'on', legalValues: ['on', 'off'], savedValue: 'off' },
} as const;

type SettingName = keyof typeof SETTINGS;

async function hiddenBug(reporterEmail = 'hidden@x.io') {
  const group = await createGroupRow(`prefs-secret-${Math.random().toString(36).slice(2, 8)}`);
  const taxonomy = await createTaxonomy(`prefs-hidden-${Math.random().toString(36).slice(2, 8)}`);
  await setControl(taxonomy.product.id, group.id, {
    memberControl: 'Mandatory',
    otherControl: 'Mandatory',
  });
  const bug = await insertBug(taxonomy, { reporterEmail });
  return { bug, group };
}

describe('GET /rest/user/bugs', () => {
  it.each(['reporter', 'assignee', 'qa', 'cc'] as const)(
    'returns only bugs where the caller has the %s role',
    async (role) => {
      const { user, headers } = await authed();
      const taxonomy = await createTaxonomy(`my-bugs-${role}`);
      const overrides = {
        reporter: { reporterEmail: user.email },
        assignee: { assigneeEmail: user.email },
        qa: { qaContactEmail: user.email },
        cc: {},
      } as const;
      const matching = await insertBug(taxonomy, {
        summary: `matching ${role}`,
        ...overrides[role],
      });
      if (role === 'cc')
        await prisma.bugCc.create({ data: { bugId: matching.id, email: user.email } });
      await insertBug(taxonomy, { summary: `not matching ${role}` });

      const res = await app.inject({ method: 'GET', url: `/rest/user/bugs?role=${role}`, headers });

      expect(res.statusCode).toBe(200);
      expect(res.json().data.map((bug: { id: number }) => bug.id)).toEqual([matching.id]);
      expect(res.json().total).toBe(1);
    },
  );

  it('paginates with a total for the complete filtered result set', async () => {
    const { user, headers } = await authed();
    const taxonomy = await createTaxonomy('my-bugs-pages');
    const bugs = [];
    for (let index = 0; index < 3; index += 1) {
      bugs.push(await insertBug(taxonomy, { reporterEmail: user.email, summary: `page ${index}` }));
    }

    const res = await app.inject({
      method: 'GET',
      url: '/rest/user/bugs?role=reporter&limit=1&offset=1',
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ total: 3, limit: 1, offset: 1 });
    expect(res.json().data.map((bug: { id: number }) => bug.id)).toEqual([bugs[1]!.id]);
  });

  it('omits invisible bugs from both rows and total', async () => {
    const { user, headers } = await authed();
    const { bug } = await hiddenBug(user.email);

    const res = await app.inject({ method: 'GET', url: '/rest/user/bugs?role=reporter', headers });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ data: [], total: 0 });
    expect(res.body).not.toContain(String(bug.id));
  });

  it('rejects unauthenticated requests and invalid roles or pagination', async () => {
    const { headers } = await authed();

    expect((await app.inject({ method: 'GET', url: '/rest/user/bugs' })).statusCode).toBe(401);
    for (const query of ['role=owner', 'limit=0', 'offset=-1']) {
      const res = await app.inject({ method: 'GET', url: `/rest/user/bugs?${query}`, headers });
      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual(envelope(400));
    }
  });
});

describe('GET /rest/user/votes', () => {
  it('returns only the caller votes with bug details and vote counts', async () => {
    const { user, headers } = await authed();
    const taxonomy = await createTaxonomy('my-votes');
    const mine = await insertBug(taxonomy, { summary: 'my voted bug' });
    const other = await insertBug(taxonomy, { summary: 'someone else voted' });
    await prisma.bugVote.create({ data: { bugId: mine.id, email: user.email, count: 3 } });
    await prisma.bugVote.create({ data: { bugId: other.id, email: 'other@x.io', count: 2 } });

    const res = await app.inject({ method: 'GET', url: '/rest/user/votes', headers });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ total: 1, limit: 50, offset: 0 });
    expect(res.json().data).toEqual([
      expect.objectContaining({ bugId: mine.id, bugSummary: 'my voted bug', count: 3 }),
    ]);
  });

  it('omits invisible voted bugs and paginates the visible total', async () => {
    const { user, headers } = await authed();
    const taxonomy = await createTaxonomy('my-visible-votes');
    const visible = await insertBug(taxonomy, { summary: 'visible vote' });
    const { bug: hidden } = await hiddenBug();
    await prisma.bugVote.create({ data: { bugId: visible.id, email: user.email, count: 1 } });
    await prisma.bugVote.create({ data: { bugId: hidden.id, email: user.email, count: 1 } });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/user/votes?limit=1&offset=0',
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ total: 1, limit: 1, offset: 0 });
    expect(res.json().data.map((vote: { bugId: number }) => vote.bugId)).toEqual([visible.id]);
  });
});

describe('GET /rest/user/requests', () => {
  async function requestFixture() {
    const { user, headers } = await authed();
    const taxonomy = await createTaxonomy(`my-requests-${Math.random().toString(36).slice(2, 8)}`);
    const bug = await insertBug(taxonomy, { summary: 'personal request' });
    const flagType = await prisma.flagType.create({
      data: { name: `review-${Math.random().toString(36).slice(2, 8)}`, isRequestable: true },
    });
    const requested = await prisma.flag.create({
      data: {
        bugId: bug.id,
        flagTypeId: flagType.id,
        status: '?',
        setterEmail: user.email,
        requesteeEmail: 'reviewer@x.io',
      },
    });
    const received = await prisma.flag.create({
      data: {
        bugId: bug.id,
        flagTypeId: flagType.id,
        status: '?',
        setterEmail: 'asker@x.io',
        requesteeEmail: user.email,
      },
    });
    await prisma.flag.create({
      data: {
        bugId: bug.id,
        flagTypeId: flagType.id,
        status: '?',
        setterEmail: 'other@x.io',
        requesteeEmail: 'other-reviewer@x.io',
      },
    });
    return { user, headers, bug, requested, received };
  }

  it('filters requests made by the caller without returning other users requests', async () => {
    const { headers, requested } = await requestFixture();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/user/requests?role=requester',
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ total: 1, limit: 50, offset: 0 });
    expect(res.json().data.map((request: { id: number }) => request.id)).toEqual([requested.id]);
  });

  it('filters requests assigned to the caller for review', async () => {
    const { headers, received } = await requestFixture();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/user/requests?role=requestee',
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((request: { id: number }) => request.id)).toEqual([received.id]);
  });

  it('visibility-gates personal requests and applies pagination after filtering', async () => {
    const { user, headers } = await requestFixture();
    const { bug } = await hiddenBug();
    const flagType = await prisma.flagType.findFirstOrThrow();
    await prisma.flag.create({
      data: {
        bugId: bug.id,
        flagTypeId: flagType.id,
        status: '?',
        setterEmail: user.email,
        requesteeEmail: 'reviewer@x.io',
      },
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/user/requests?role=requester&limit=1&offset=0',
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ total: 1, limit: 1, offset: 0 });
    expect(res.json().data).toHaveLength(1);
    expect(res.json().data[0].bugId).not.toBe(bug.id);
  });
});

describe('Bugzilla 5.2 user settings', () => {
  it('lists every setting with its 5.2 default and legal values', async () => {
    const { headers } = await authed();

    const anonymous = await app.inject({ method: 'GET', url: '/rest/setting/preferences' });
    expect(anonymous.statusCode).toBe(401);
    const res = await app.inject({ method: 'GET', url: '/rest/setting/preferences', headers });

    expect(res.statusCode).toBe(200);
    expect(res.json().total).toBe(Object.keys(SETTINGS).length);
    for (const [name, setting] of Object.entries(SETTINGS)) {
      const row = res.json().data.find((candidate: { name: string }) => candidate.name === name);
      expect(row, name).toMatchObject({
        name,
        value: setting.defaultValue,
        defaultValue: setting.defaultValue,
        isActive: true,
        isDefault: true,
      });
      for (const legalValue of setting.legalValues) {
        expect(row.legalValues, `${name} must allow ${legalValue}`).toContain(legalValue);
      }
    }
  });

  it.each(Object.keys(SETTINGS) as SettingName[])(
    'persists a legal %s value across app reloads',
    async (name) => {
      const { headers } = await authed();
      const value = SETTINGS[name].savedValue;

      const saved = await app.inject({
        method: 'PUT',
        url: `/rest/setting/${name}/value`,
        headers,
        payload: { value },
      });

      expect(saved.statusCode).toBe(200);
      expect(saved.json().data).toMatchObject({
        name,
        value,
        isDefault: value === (SETTINGS[name].defaultValue as string),
      });
      await app.close();
      app = buildApp();
      const reloaded = await app.inject({
        method: 'GET',
        url: `/rest/setting/${name}/value`,
        headers,
      });
      expect(reloaded.statusCode).toBe(200);
      expect(reloaded.json().data).toMatchObject({ name, value });
    },
  );

  it.each(Object.keys(SETTINGS) as SettingName[])(
    'rejects an illegal %s value without replacing the saved value',
    async (name) => {
      const { headers } = await authed();

      const invalid = await app.inject({
        method: 'PUT',
        url: `/rest/setting/${name}/value`,
        headers,
        payload: { value: 'not-a-legal-setting-value' },
      });

      expect(invalid.statusCode).toBe(400);
      expect(invalid.json()).toEqual(envelope(400));
      expect(await prisma.userSettingPreference.count({ where: { name } })).toBe(0);
    },
  );

  it('resets a saved preference to the default and removes its per-user override', async () => {
    const { user, headers } = await authed();
    await prisma.userSettingPreference.create({
      data: { userId: user.id, name: 'display_quips', value: 'off' },
    });

    const res = await app.inject({
      method: 'DELETE',
      url: '/rest/setting/display_quips/value',
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data).toMatchObject({ value: 'on', defaultValue: 'on', isDefault: true });
    expect(
      await prisma.userSettingPreference.count({
        where: { userId: user.id, name: 'display_quips' },
      }),
    ).toBe(0);
  });

  it('distinguishes unknown setting reads, writes and resets from a known setting', async () => {
    const { headers } = await authed();

    const known = await app.inject({
      method: 'GET',
      url: '/rest/setting/display_quips/value',
      headers,
    });
    expect(known.statusCode).toBe(200);
    for (const method of ['GET', 'PUT', 'DELETE'] as const) {
      const unknown = await app.inject({
        method,
        url: '/rest/setting/not_a_setting/value',
        headers,
      });
      expect(unknown.statusCode).toBe(404);
      expect(unknown.json()).toEqual(envelope(404));
    }
  });

  it('rejects an illegal admin default without replacing the existing default', async () => {
    const user = await createUser();
    const adminGroup =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(user.id, adminGroup.id);
    const { key } = await createApiKeyFor(user);
    const headers = { authorization: `ApiKey ${key}` };

    const res = await app.inject({
      method: 'PUT',
      url: '/rest/setting/display_quips',
      headers,
      payload: { defaultValue: 'not-a-legal-setting-value' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(
      (
        await prisma.settingDefinition.findUniqueOrThrow({
          where: { name: 'display_quips' },
        })
      ).defaultValue,
    ).toBe('on');
  });

  it('keeps preference values isolated between users', async () => {
    const first = await authed();
    const second = await authed();
    await app.inject({
      method: 'PUT',
      url: '/rest/setting/display_quips/value',
      headers: first.headers,
      payload: { value: 'off' },
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/setting/display_quips/value',
      headers: second.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data).toMatchObject({ value: 'on', isDefault: true });
  });

  it('returns the default for a disabled setting and forbids changing it', async () => {
    const { user, headers } = await authed();
    await prisma.userSettingPreference.create({
      data: { userId: user.id, name: 'display_quips', value: 'off' },
    });
    await prisma.settingDefinition.update({
      where: { name: 'display_quips' },
      data: { isActive: false },
    });

    const read = await app.inject({
      method: 'GET',
      url: '/rest/setting/display_quips/value',
      headers,
    });
    const write = await app.inject({
      method: 'PUT',
      url: '/rest/setting/display_quips/value',
      headers,
      payload: { value: 'on' },
    });

    expect(read.statusCode).toBe(200);
    expect(read.json().data).toMatchObject({ value: 'on', isActive: false, isDefault: true });
    expect(write.statusCode).toBe(403);
    expect(
      (
        await prisma.userSettingPreference.findUniqueOrThrow({
          where: { userId_name: { userId: user.id, name: 'display_quips' } },
        })
      ).value,
    ).toBe('off');
  });
});

describe('lang legal values', () => {
  it('rejects an unsupported da value and persists no', async () => {
    const { user, headers } = await authed();

    const da = await app.inject({
      method: 'PUT',
      url: '/rest/setting/lang/value',
      headers,
      payload: { value: 'da' },
    });
    expect(da.statusCode).toBe(400);
    expect(da.json()).toEqual(envelope(400));

    const no = await app.inject({
      method: 'PUT',
      url: '/rest/setting/lang/value',
      headers,
      payload: { value: 'no' },
    });
    expect(no.statusCode).toBe(200);
    expect(no.json().data).toMatchObject({ name: 'lang', value: 'no' });
    expect(
      (
        await prisma.userSettingPreference.findUniqueOrThrow({
          where: { userId_name: { userId: user.id, name: 'lang' } },
        })
      ).value,
    ).toBe('no');
  });
});

describe('bulk settings save', () => {
  it('saves all valid values and rolls back everything when one is invalid', async () => {
    const { user, headers } = await authed();
    await prisma.userSettingPreference.create({
      data: { userId: user.id, name: 'display_quips', value: 'off' },
    });

    const res = await app.inject({
      method: 'POST',
      url: '/rest/setting/preferences',
      headers,
      payload: {
        values: {
          display_quips: 'on',
          email_format: 'text_only',
          lang: 'da',
        },
      },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    // Nothing saved: the valid earlier values must be unchanged.
    expect(
      (
        await prisma.userSettingPreference.findUnique({
          where: { userId_name: { userId: user.id, name: 'display_quips' } },
        })
      )?.value,
    ).toBe('off');
    expect(
      await prisma.userSettingPreference.findUnique({
        where: { userId_name: { userId: user.id, name: 'email_format' } },
      }),
    ).toBeNull();
    expect(
      await prisma.userSettingPreference.findUnique({
        where: { userId_name: { userId: user.id, name: 'lang' } },
      }),
    ).toBeNull();
  });

  it('saves all valid values in one transaction', async () => {
    const { user, headers } = await authed();
    const res = await app.inject({
      method: 'POST',
      url: '/rest/setting/preferences',
      headers,
      payload: { values: { display_quips: 'off', email_format: 'text_only', lang: 'no' } },
    });
    expect(res.statusCode).toBe(200);
    const rows = await prisma.userSettingPreference.findMany({ where: { userId: user.id } });
    const byName = new Map(rows.map((r) => [r.name, r.value]));
    expect(byName.get('display_quips')).toBe('off');
    expect(byName.get('email_format')).toBe('text_only');
    expect(byName.get('lang')).toBe('no');
  });
});

describe('missing definition behavior', () => {
  it('treats a missing definition the same in GET and list (catalog default)', async () => {
    const { headers } = await authed();
    await prisma.settingDefinition.delete({ where: { name: 'display_quips' } });

    const get = await app.inject({
      method: 'GET',
      url: '/rest/setting/display_quips/value',
      headers,
    });
    expect(get.statusCode).toBe(200);
    expect(get.json().data).toMatchObject({
      name: 'display_quips',
      value: 'on',
      isActive: true,
      isDefault: true,
    });

    const list = await app.inject({ method: 'GET', url: '/rest/setting/preferences', headers });
    expect(list.statusCode).toBe(200);
    const row = list.json().data.find((r: { name: string }) => r.name === 'display_quips');
    expect(row).toMatchObject({ name: 'display_quips', value: 'on', isActive: true });
  });
});

describe('list limit cap', () => {
  it('rejects limit > 200 on the user lists', async () => {
    const { headers } = await authed();
    for (const url of [
      '/rest/user/bugs?limit=201',
      '/rest/user/votes?limit=201',
      '/rest/user/requests?limit=201',
    ]) {
      const res = await app.inject({ method: 'GET', url, headers });
      expect(res.statusCode, url).toBe(400);
    }
  });

  it('accepts limit=200', async () => {
    const { headers } = await authed();
    const res = await app.inject({ method: 'GET', url: '/rest/user/votes?limit=200', headers });
    expect(res.statusCode).toBe(200);
  });
});
