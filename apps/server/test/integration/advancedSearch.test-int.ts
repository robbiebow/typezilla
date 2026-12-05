/**
 * M4 advanced-search HTTP contract.
 *
 * GET /rest/search/meta requires authentication and returns:
 * - fields: [{name, label, operators}], including every field/quicksearch alias target
 *   and every 5.2 Search.pm operator applicable to that field;
 * - historyFields: [{name, label}] for the History panel (time fields only for
 *   timetrackinggroup members);
 * - products: visible products nested with active components/versions/milestones;
 * - values: active status/resolution/severity/priority/platform/os choices;
 * - savedSearches: own and shared saved searches, never another user's private search.
 *
 * Advanced quicksearch continues through GET /rest/bug. Parser/user errors use the
 * standard 400 envelope and advanced predicates never bypass per-bug visibility.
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
  type TestUser,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function auth(user: TestUser) {
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

async function meta(user: TestUser) {
  return app.inject({ method: 'GET', url: '/rest/search/meta', headers: await auth(user) });
}

const STANDARD_OPERATORS = [
  'equals',
  'notequals',
  'casesubstring',
  'substring',
  'notsubstring',
  'regexp',
  'notregexp',
  'lessthan',
  'lessthaneq',
  'greaterthan',
  'greaterthaneq',
  'anyexact',
  'anywordssubstr',
  'allwordssubstr',
  'nowordssubstr',
  'anywords',
  'allwords',
  'nowords',
  'changedbefore',
  'changedafter',
  'changedfrom',
  'changedto',
  'changedby',
  'isempty',
  'isnotempty',
];

describe('GET /rest/search/meta', () => {
  it('requires authentication', async () => {
    const res = await app.inject({ method: 'GET', url: '/rest/search/meta' });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('describes the complete advanced field set and 5.2 operator vocabulary', async () => {
    const user = await createUser();

    const res = await meta(user);

    expect(res.statusCode).toBe(200);
    const fields = res.json().fields as { name: string; label: string; operators: string[] }[];
    expect(fields.map((field) => field.name)).toEqual(
      expect.arrayContaining([
        'summary',
        'comment',
        'product',
        'component',
        'version',
        'status',
        'resolution',
        'severity',
        'priority',
        'platform',
        'os',
        'assigned_to',
        'reporter',
        'qa_contact',
        'cc',
        'alias',
        'whiteboard',
        'target_milestone',
        'keywords',
        'bug_id',
        'creation_ts',
        'delta_ts',
        'deadline',
        'votes',
        'estimatedTime',
        'remainingTime',
        'actualTime',
        'flag',
        'requestee',
        'setter',
        'attachmentDescription',
        'attachmentData',
        'attachmentMimeType',
        'blocked',
        'dependson',
        'see_also',
      ]),
    );
    expect(fields.every((field) => field.label.length > 0)).toBe(true);
    expect(new Set(fields.flatMap((field) => field.operators))).toEqual(
      new Set(STANDARD_OPERATORS),
    );
  });

  it('includes active administrable values in sort order', async () => {
    const user = await createUser();
    await prisma.fieldValue.createMany({
      data: [
        { field: 'status', value: 'RESOLVED', sortkey: 20 },
        { field: 'status', value: 'NEW', sortkey: 10 },
        { field: 'status', value: 'RETIRED', sortkey: 5, isActive: false },
        { field: 'priority', value: 'P1', sortkey: 10 },
      ],
    });

    const res = await meta(user);

    expect(res.statusCode).toBe(200);
    expect(res.json().values.status).toEqual(['NEW', 'RESOLVED']);
    expect(res.json().values.priority).toEqual(['P1']);
  });

  it('returns only visible products and their active taxonomy choices', async () => {
    const user = await createUser();
    const visible = await createTaxonomy('visible');
    const hidden = await createTaxonomy('hidden');
    const secret = await createGroupRow('secret');
    await setControl(hidden.product.id, secret.id, { memberControl: 'Mandatory' });
    await prisma.component.create({
      data: {
        name: 'Inactive component',
        productId: visible.product.id,
        defaultAssignee: 'dev@example.com',
        isActive: false,
      },
    });
    await prisma.milestone.create({ data: { name: 'M1', productId: visible.product.id } });

    const res = await meta(user);

    expect(res.statusCode).toBe(200);
    expect(res.json().products).toEqual([
      expect.objectContaining({
        id: visible.product.id,
        name: visible.product.name,
        components: [expect.objectContaining({ id: visible.component.id })],
        versions: [expect.objectContaining({ id: visible.version.id })],
        milestones: [expect.objectContaining({ name: 'M1' })],
      }),
    ]);
    expect(JSON.stringify(res.json().products)).not.toContain(hidden.product.name);
    expect(JSON.stringify(res.json().products)).not.toContain('Inactive component');
  });

  it('hides time-tracking history fields from non-members and exposes them to members', async () => {
    const outsider = await createUser();
    const member = await createUser();
    const timeGroup = await createGroupRow('timetrackinggroup');
    await addToGroup(member.id, timeGroup.id);

    const outsideRes = await meta(outsider);
    const memberRes = await meta(member);

    expect(outsideRes.statusCode).toBe(200);
    const outsideNames = outsideRes
      .json()
      .historyFields.map((field: { name: string }) => field.name);
    expect(outsideNames).toEqual(
      expect.arrayContaining(['[Bug creation]', 'summary', 'status', 'assigned_to']),
    );
    expect(outsideNames).not.toContain('actualTime');
    expect(memberRes.json().historyFields.map((field: { name: string }) => field.name)).toEqual(
      expect.arrayContaining(['estimatedTime', 'remainingTime', 'actualTime', 'deadline']),
    );
  });

  it('lists own and shared saved searches but not private searches owned by others', async () => {
    const user = await createUser();
    const other = await createUser();
    const own = await prisma.savedSearch.create({
      data: {
        userId: user.id,
        name: 'Own',
        chart: [[{ field: 'status', operator: 'equals', value: 'NEW' }]],
      },
    });
    const shared = await prisma.savedSearch.create({
      data: {
        userId: other.id,
        name: 'Shared',
        isShared: true,
        chart: [[{ field: 'summary', operator: 'contains', value: 'crash' }]],
      },
    });
    await prisma.savedSearch.create({
      data: {
        userId: other.id,
        name: 'Other private',
        chart: [[{ field: 'summary', operator: 'contains', value: 'secret' }]],
      },
    });

    const res = await meta(user);

    expect(res.statusCode).toBe(200);
    expect(res.json().savedSearches).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: own.id, name: 'Own' }),
        expect.objectContaining({ id: shared.id, name: 'Shared', chart: shared.chart }),
      ]),
    );
    expect(res.json().savedSearches.map((search: { name: string }) => search.name)).not.toContain(
      'Other private',
    );
  });
});

describe('advanced quicksearch execution', () => {
  it('runs OR with higher precedence than AND and applies NOT', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('boolean');
    const alpha = await insertBug(taxonomy, { summary: 'alpha', status: 'NEW' });
    const beta = await insertBug(taxonomy, { summary: 'beta', status: 'NEW' });
    await insertBug(taxonomy, { summary: 'alpha', status: 'RESOLVED', resolution: 'FIXED' });
    await insertBug(taxonomy, { summary: 'gamma', status: 'NEW' });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug?quicksearch=summary%3Aalpha%20OR%20summary%3Abeta%20NOT%20status%3ARESOLVED',
      headers: await auth(user),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs.map((bug: { id: number }) => bug.id)).toEqual([alpha.id, beta.id]);
    expect(res.json().total).toBe(2);
  });

  it('applies date comparisons to creation_ts', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('dates');
    const oldBug = await insertBug(taxonomy, { summary: 'old' });
    const newBug = await insertBug(taxonomy, { summary: 'new' });
    await prisma.bug.update({
      where: { id: oldBug.id },
      data: { createdAt: new Date('2024-01-01T00:00:00Z') },
    });
    await prisma.bug.update({
      where: { id: newBug.id },
      data: { createdAt: new Date('2025-01-01T00:00:00Z') },
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug?quicksearch=creation_ts%3E%3D2024-06-01',
      headers: await auth(user),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs.map((bug: { id: number }) => bug.id)).toEqual([newBug.id]);
  });

  it('returns a 400 envelope for malformed quicksearch instead of running a partial query', async () => {
    const user = await createUser();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug?quicksearch=summary%3A%22unterminated',
      headers: await auth(user),
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({
      error: true,
      code: 400,
      message: expect.stringMatching(/unbalanced quotes/i),
    });
  });

  it('excludes invisible matches from both rows and total for advanced quicksearch', async () => {
    const user = await createUser();
    const visible = await createTaxonomy('open');
    const hidden = await createTaxonomy('secret');
    const group = await createGroupRow('secret');
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    const shown = await insertBug(visible, { summary: 'needle visible', status: 'NEW' });
    await insertBug(hidden, { summary: 'needle hidden', status: 'NEW' });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug?quicksearch=summary%3Aneedle%20OR%20summary%3Amissing',
      headers: await auth(user),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs.map((bug: { id: number }) => bug.id)).toEqual([shown.id]);
    expect(res.json().total).toBe(1);
  });
});

describe('word-operator quicksearch matching', () => {
  /** Tags a bug with the given keywords (5.2 keyword set, exact names). */
  async function withKeywords(bugId: number, names: string[]) {
    for (const name of names) {
      const kw = await prisma.keyword.upsert({ where: { name }, update: {}, create: { name } });
      await prisma.bugKeyword.create({ data: { bugId, keywordId: kw.id } });
    }
  }

  async function bugList(user: TestUser, query: string) {
    return app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${encodeURIComponent(query)}`,
      headers: await auth(user),
    });
  }

  function bugIds(res: { json(): any }): number[] {
    return (res.json().bugs as { id: number }[]).map((bug) => bug.id).sort((a, b) => a - b);
  }

  it('!keyword (anywords) matches only bugs carrying that keyword, not summary text', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('words');
    const keyworded = await insertBug(taxonomy, { summary: 'flaky build', status: 'NEW' });
    await insertBug(taxonomy, { summary: 'regression visible in the summary', status: 'NEW' });
    await withKeywords(keyworded.id, ['regression']);

    const res = await bugList(user, '!regression');

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toEqual([keyworded.id]);
    expect(res.json().total).toBe(1);
  });

  it('preserves negation: NOT !keyword excludes bugs carrying the keyword', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('not-words');
    const keyworded = await insertBug(taxonomy, { summary: 'with keyword', status: 'NEW' });
    const plain = await insertBug(taxonomy, { summary: 'plain bug', status: 'NEW' });
    await withKeywords(keyworded.id, ['regression']);

    const res = await bugList(user, 'NOT !regression');

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toEqual([plain.id]);
  });

  it('ORs !keyword clauses: a bug with either keyword matches', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('or-words');
    const regressionBug = await insertBug(taxonomy, { summary: 'one', status: 'NEW' });
    const crashBug = await insertBug(taxonomy, { summary: 'two', status: 'NEW' });
    const otherBug = await insertBug(taxonomy, { summary: 'three', status: 'NEW' });
    await withKeywords(regressionBug.id, ['regression']);
    await withKeywords(crashBug.id, ['crash']);

    const res = await bugList(user, '!regression OR !crash');

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toEqual([regressionBug.id, crashBug.id]);
  });

  it('ANDs a !keyword clause with other quicksearch clauses', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('and-words');
    const open = await insertBug(taxonomy, { summary: 'open with keyword', status: 'NEW' });
    const closed = await insertBug(taxonomy, { summary: 'closed with keyword', status: 'CLOSED' });
    await withKeywords(open.id, ['regression']);
    await withKeywords(closed.id, ['regression']);

    const res = await bugList(user, '!regression status:NEW');

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toEqual([open.id]);
  });
});

describe('advanced search regressions', () => {
  async function bugList(user: TestUser, query: string) {
    return app.inject({
      method: 'GET',
      url: `/rest/bug?quicksearch=${encodeURIComponent(query)}`,
      headers: await auth(user),
    });
  }

  function bugIds(res: { json(): any }): number[] {
    return (res.json().bugs as { id: number }[]).map((bug) => bug.id);
  }

  it('expands OPEN across statuses and NOT into the expanded set', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('open');
    const openBug = await insertBug(taxonomy, { summary: 'still open', status: 'CONFIRMED' });
    const closedBug = await insertBug(taxonomy, { summary: 'done', status: 'CLOSED' });

    const res = await bugList(user, 'OPEN');
    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toContain(openBug.id);
    expect(bugIds(res)).not.toContain(closedBug.id);

    const notOpen = await bugList(user, 'NOT OPEN');
    expect(bugIds(notOpen)).toContain(closedBug.id);
    expect(bugIds(notOpen)).not.toContain(openBug.id);
  });

  it('includes boundary values for >= and <= on deadlines', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('boundary');
    const onBoundary = await insertBug(taxonomy, { summary: 'on the boundary' });
    const before = await insertBug(taxonomy, { summary: 'before the boundary' });
    await prisma.bug.update({
      where: { id: onBoundary.id },
      data: { deadline: new Date('2024-06-01T00:00:00Z') },
    });
    await prisma.bug.update({
      where: { id: before.id },
      data: { deadline: new Date('2024-05-31T00:00:00Z') },
    });

    const res = await bugList(user, "deadline>='2024-06-01'");
    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toEqual([onBoundary.id]);

    const lte = await bugList(user, "deadline<='2024-06-01'");
    expect(bugIds(lte)).toEqual(expect.arrayContaining([onBoundary.id, before.id]));
  });

  it('rejects an invalid deadline with 400, not a Prisma 500', async () => {
    const user = await createUser();

    const res = await bugList(user, 'deadline:not-a-date');

    expect(res.statusCode).toBe(400);
  });

  it('matches regexp via raw SQL against the summary', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('regexp');
    const hit = await insertBug(taxonomy, { summary: 'crash on boot' });
    await insertBug(taxonomy, { summary: 'unrelated' });

    const chart = encodeURIComponent(
      JSON.stringify([[{ field: 'summary', operator: 'regexp', value: 'crash|boot' }]]),
    );
    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${chart}`,
      headers: await auth(user),
    });

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toEqual([hit.id]);
  });

  it('rejects an invalid regexp with 400, not a Prisma 500', async () => {
    const user = await createUser();

    const chart = encodeURIComponent(
      JSON.stringify([[{ field: 'summary', operator: 'regexp', value: '([' }]]),
    );
    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${chart}`,
      headers: await auth(user),
    });

    expect(res.statusCode).toBe(400);
  });

  it('applies relative delta_ts expressions', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('relative');
    const recent = await insertBug(taxonomy, { summary: 'recently changed' });

    const res = await bugList(user, "delta_ts>='-7d'");

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toContain(recent.id);
  });

  it('applies De Morgan for multi-value exclusions', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('de-morgan');
    const resolved = await insertBug(taxonomy, { summary: 'resolved', status: 'RESOLVED' });
    const open = await insertBug(taxonomy, { summary: 'open', status: 'CONFIRMED' });

    const res = await bugList(user, 'status!=RESOLVED,CLOSED');

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).not.toContain(resolved.id);
    expect(bugIds(res)).toContain(open.id);
  });

  it('excludes every priority in a negated range', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('negated-priorities');
    const p1 = await insertBug(taxonomy, { summary: 'priority one', priority: 'P1' });
    const p2 = await insertBug(taxonomy, { summary: 'priority two', priority: 'P2' });
    const p3 = await insertBug(taxonomy, { summary: 'priority three', priority: 'P3' });

    const res = await bugList(user, 'NOT P1-2');

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toContain(p3.id);
    expect(bugIds(res)).not.toContain(p1.id);
    expect(bugIds(res)).not.toContain(p2.id);
  });

  it('filters changedfrom by the selected field old value', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('history');
    const match = await insertBug(taxonomy, { summary: 'matching old status' });
    const otherField = await insertBug(taxonomy, { summary: 'NEW appears only in summary' });
    await prisma.bugActivity.create({
      data: {
        bugId: match.id,
        field: 'status',
        oldValue: 'NEW',
        newValue: 'CONFIRMED',
        createdAt: new Date('2024-01-01T00:00:00Z'),
        actorEmail: 'a@b.c',
      },
    });
    await prisma.bugActivity.create({
      data: {
        bugId: otherField.id,
        field: 'summary',
        oldValue: 'NEW',
        newValue: 'changed',
        createdAt: new Date('2024-06-01T00:00:00Z'),
        actorEmail: 'a@b.c',
      },
    });

    const chart = encodeURIComponent(
      JSON.stringify([[{ field: 'status', operator: 'changedfrom', value: 'NEW' }]]),
    );
    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${chart}`,
      headers: await auth(user),
    });

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toEqual([match.id]);
  });

  it('filters changedto and changedby by field values and actor', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('history-to-by');
    const match = await insertBug(taxonomy, { summary: 'matching history' });
    const other = await insertBug(taxonomy, { summary: 'other history' });
    await prisma.bugActivity.create({
      data: {
        bugId: match.id,
        field: 'status',
        oldValue: 'NEW',
        newValue: 'RESOLVED',
        actorEmail: 'release@example.com',
        createdAt: new Date('2024-06-01T00:00:00Z'),
      },
    });
    await prisma.bugActivity.create({
      data: {
        bugId: other.id,
        field: 'summary',
        oldValue: 'x',
        newValue: 'RESOLVED',
        actorEmail: 'other@example.com',
        createdAt: new Date('2024-06-01T00:00:00Z'),
      },
    });

    for (const condition of [
      { field: 'status', operator: 'changedto', value: 'RESOLVED' },
      { field: 'status', operator: 'changedby', value: 'release@example.com' },
    ]) {
      const chart = encodeURIComponent(JSON.stringify([[condition]]));
      const res = await app.inject({
        method: 'GET',
        url: `/rest/bug?chart=${chart}`,
        headers: await auth(user),
      });
      expect(res.statusCode).toBe(200);
      expect(bugIds(res)).toEqual([match.id]);
    }
  });

  it('filters changedbefore and changedafter by dates on the selected field only', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('history-dates');
    const match = await insertBug(taxonomy, { summary: 'field date match' });
    const other = await insertBug(taxonomy, { summary: 'other field date' });
    await prisma.bugActivity.create({
      data: {
        bugId: match.id,
        field: 'status',
        oldValue: 'NEW',
        newValue: 'CONFIRMED',
        actorEmail: 'a@b.c',
        createdAt: new Date('2024-06-01T00:00:00Z'),
      },
    });
    await prisma.bugActivity.create({
      data: {
        bugId: other.id,
        field: 'summary',
        oldValue: 'x',
        newValue: 'y',
        actorEmail: 'a@b.c',
        createdAt: new Date('2024-06-01T00:00:00Z'),
      },
    });

    const before = encodeURIComponent(
      JSON.stringify([[{ field: 'summary', operator: 'changedbefore', value: '2024-07-01' }]]),
    );
    const after = encodeURIComponent(
      JSON.stringify([[{ field: 'status', operator: 'changedafter', value: '2024-05-01' }]]),
    );
    expect(
      bugIds(
        await app.inject({
          method: 'GET',
          url: `/rest/bug?chart=${before}`,
          headers: await auth(user),
        }),
      ),
    ).toEqual([other.id]);
    expect(
      bugIds(
        await app.inject({
          method: 'GET',
          url: `/rest/bug?chart=${after}`,
          headers: await auth(user),
        }),
      ),
    ).toEqual([match.id]);
  });

  it('does not expose private activity through history searches', async () => {
    const outsider = await createUser();
    const insider = await createUser();
    const insiderGroup = await createGroupRow('insider');
    await addToGroup(insider.id, insiderGroup.id);
    const taxonomy = await createTaxonomy('private-history');
    const bug = await insertBug(taxonomy, { summary: 'private activity target' });
    await prisma.bugActivity.create({
      data: {
        bugId: bug.id,
        field: 'status',
        oldValue: 'NEW',
        newValue: 'SECRET-STATUS',
        actorEmail: 'secret-actor@example.com',
        isPrivate: true,
      },
    });

    const chart = encodeURIComponent(
      JSON.stringify([
        [{ field: 'status', operator: 'changedby', value: 'secret-actor@example.com' }],
      ]),
    );
    const denied = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${chart}`,
      headers: await auth(outsider),
    });
    const allowed = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${chart}`,
      headers: await auth(insider),
    });
    expect(bugIds(denied)).toEqual([]);
    expect(bugIds(allowed)).toEqual([bug.id]);
  });

  it('executes supported lookahead regexp syntax with database semantics', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('regexp-lookahead');
    const hit = await insertBug(taxonomy, { summary: 'crash report' });
    await insertBug(taxonomy, { summary: 'unrelated' });
    const chart = encodeURIComponent(
      JSON.stringify([[{ field: 'summary', operator: 'regexp', value: '(?=crash)crash' }]]),
    );
    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${chart}`,
      headers: await auth(user),
    });
    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toEqual([hit.id]);
  });

  it('compiles the advertised attachmentDescription field', async () => {
    const user = await createUser();
    const taxonomy = await createTaxonomy('attach');
    const target = await insertBug(taxonomy, { summary: 'target bug' });
    await prisma.attachment.create({
      data: {
        bugId: target.id,
        filename: 'report.txt',
        mimeType: 'text/plain',
        description: 'my attachment',
        content: Buffer.from('hello'),
        size: 5,
        authorEmail: 'author@example.com',
      },
    });

    const chart = encodeURIComponent(
      JSON.stringify([
        [{ field: 'attachmentDescription', operator: 'equals', value: 'my attachment' }],
      ]),
    );
    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${chart}`,
      headers: await auth(user),
    });

    expect(res.statusCode).toBe(200);
    expect(bugIds(res)).toContain(target.id);
  });
});
