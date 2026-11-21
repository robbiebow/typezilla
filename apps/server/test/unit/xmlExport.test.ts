import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { escapeXml } from '../../src/serializers/xmlExport';

/**
 * Mocked-Prisma tests for GET /bug/:idOrAlias/export.xml and the XML serializer.
 * The mocked rows use the real Prisma field names (`BugComment.text`,
 * `BugActivity.oldValue`/`newValue`).
 *
 * Expected Bugzilla-5-style shape (loosely modelled, element names follow
 * Bugzilla 5's show_bug.cgi XML export):
 *
 *   <bug>
 *     <bug_id>1</bug_id>
 *     <short_desc>...</short_desc>      (summary)
 *     <bug_status>...</bug_status>      + <resolution> when set
 *     <priority>...</priority>
 *     <bug_severity>...</bug_severity>
 *     <reporter>...</reporter>           (email)
 *     <assigned_to>...</assigned_to>
 *     <creation_ts>...</creation_ts>
 *     <long_desc>...</long_desc>         (one per visible comment)
 *     <attachment>...</attachment>       (one per attachment)
 *     <activity>...</activity>          (one per activity-history entry)
 *   </bug>
 */

vi.mock('../../src/db', () => {
  const now = new Date('2020-06-15T12:00:00.000Z');
  const updated = new Date('2020-06-15T12:30:00.000Z');

  const bug = {
    id: 1,
    alias: null,
    summary: 'Café crash on start',
    status: 'CONFIRMED',
    resolution: null,
    priority: 'P3',
    severity: 'major',
    reporterEmail: 'bob@example.com',
    assigneeEmail: 'alice@example.com',
    qaContactEmail: null,
    hardware: 'PC',
    os: 'Linux',
    whiteboard: null,
    votesTotal: 0,
    createdAt: now,
    updatedAt: updated,
    productId: 1,
    componentId: 1,
    versionId: 1,
    targetMilestoneId: null,
    duplicateOfId: null,
    deadline: null,
    everconfirmed: 0,
  };

  const comments = [
    {
      id: 10,
      bugId: 1,
      authorEmail: 'bob@example.com',
      text: 'It crashes on the splash screen.',
      isPrivate: false,
      createdAt: now,
    },
    {
      id: 11,
      bugId: 1,
      authorEmail: 'alice@example.com',
      text: 'Security details: token hunter2.',
      isPrivate: true,
      createdAt: updated,
    },
  ];

  const attachments = [
    {
      id: 5,
      bugId: 1,
      filename: 'log.txt',
      mimeType: 'text/plain',
      size: 5,
      content: '68656c6c6f',
      isObsolete: false,
      authorEmail: 'bob@example.com',
      createdAt: now,
    },
  ];

  const activity = [
    {
      id: 20,
      bugId: 1,
      actorEmail: 'alice@example.com',
      field: 'status',
      oldValue: 'UNCONFIRMED',
      newValue: 'CONFIRMED',
      createdAt: updated,
    },
  ];

  return {
    prisma: {
      bug: {
        findUnique: vi.fn(async () => ({
          productId: 1,
          reporterEmail: 'bob@example.com',
          groups: [],
          ccs: [],
        })),
        findFirst: vi.fn(async ({ where }: { where: { OR?: unknown[]; alias?: unknown } }) => {
          const byAlias = where?.alias !== undefined && where.alias === null && !where.OR;
          if (byAlias) return null;
          return { ...bug, comments, attachments, activity };
        }),
      },
      bugComment: { findMany: vi.fn(async () => comments) },
      attachment: { findMany: vi.fn(async () => attachments) },
      bugActivity: { findMany: vi.fn(async () => activity) },
      session: { findUnique: vi.fn(async () => null) },
      user: { findUnique: vi.fn(async () => ({ id: 2, email: 'alice@example.com' })) },
      apiKey: { findUnique: vi.fn(async () => null) },
      groupMember: { findMany: vi.fn(async () => []) },
      group: { findUnique: vi.fn(async () => null), findMany: vi.fn(async () => []) },
      groupInheritance: { findMany: vi.fn(async () => []) },
      product: {
        findMany: vi.fn(async () => [
          { id: 1, groupControls: [] },
          { id: 2, groupControls: [] },
        ]),
      },
      productGroupControl: { findMany: vi.fn(async () => []) },
      // Site-parameter hook (findMany) and permission param effects (findUnique)
      // fall back to registry defaults.
      systemParameter: { findMany: vi.fn(async () => []), findUnique: vi.fn(async () => null) },
    },
  };
});

const INSIDER_GROUP_ID = 77;

function sessionRow(user: { id: number; email: string }) {
  return {
    expiresAt: new Date(Date.now() + 60_000),
    user: { ...user, isActive: true },
  };
}

async function get(url: string, opts: { sid?: string; groupIds?: number[] } = {}) {
  const { prisma } = await import('../../src/db');
  if (opts.sid !== undefined) {
    vi.mocked(prisma.session.findUnique).mockResolvedValue(
      sessionRow({ id: 2, email: 'alice@example.com' }) as never,
    );
  }
  const app = buildApp();
  const res = await app.inject({
    method: 'GET',
    url,
    ...(opts.sid !== undefined ? { cookies: { sid: opts.sid } } : {}),
  });
  await app.close();
  return res;
}

describe('escapeXml (serializer)', () => {
  it('strips control characters that are invalid in XML 1.0', () => {
    expect(escapeXml('a\u0000b\u0001c\u0008d\u000Be\u000Cf\u001Fg')).toBe('abcdefg');
  });

  it('keeps tab, newline and carriage return', () => {
    expect(escapeXml('a\tb\nc\rd')).toBe('a\tb\nc\rd');
  });

  it('still escapes the XML text-node metacharacters', () => {
    expect(escapeXml('<a> & "q"')).toBe('&lt;a&gt; &amp; "q"');
  });
});

describe('GET /bug/:idOrAlias/export.xml (unit)', () => {
  it('returns 200 with Content-Type application/xml for a known bug id', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('application/xml');
  });

  it('returns a single <bug> root element carrying the bug fields', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    const body = res.body;
    expect(body).toMatch(/^<\?xml[^>]*\?>/);
    expect(body).toContain('<bug_id>1</bug_id>');
    expect(body).toContain('<short_desc>Café crash on start</short_desc>');
    expect(body).toContain('<bug_status>CONFIRMED</bug_status>');
    expect(body).toContain('<priority>P3</priority>');
    expect(body).toContain('<bug_severity>major</bug_severity>');
    expect(body).toContain('<reporter>bob@example.com</reporter>');
    expect(body).toContain('<assigned_to>alice@example.com</assigned_to>');
    expect(body).toContain('<creation_ts>2020-06-15T12:00:00.000Z</creation_ts>');
  });

  it('resolves a bug by its alias', async () => {
    const { prisma } = await import('../../src/db');
    vi.mocked(prisma.bug.findFirst).mockResolvedValue({
      id: 1,
      alias: 'cafe-crash',
      summary: 'Café crash on start',
      status: 'CONFIRMED',
      reporterEmail: 'bob@example.com',
      createdAt: new Date('2020-06-15T12:00:00.000Z'),
      productId: 1,
    } as never);

    const res = await get('/bug/cafe-crash/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<bug_id>1</bug_id>');
  });

  it('includes the public comment as a <long_desc> element', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<long_desc');
    expect(res.body).toContain('It crashes on the splash screen.');
    expect(res.body).toContain('bob@example.com');
  });

  it('includes attachments as <attachment> elements', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<attachment');
    expect(res.body).toContain('log.txt');
  });

  it('includes the activity history as <activity> elements', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<activity');
    expect(res.body).toContain('CONFIRMED');
  });

  it('hides private comments when the caller has no insider permission', async () => {
    const res = await get('/bug/1/export.xml', { sid: 'sess-anon', groupIds: [] });

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain('hunter2');
    expect(res.body).toContain('It crashes on the splash screen.');
  });

  it('shows private comments to an insider group member', async () => {
    const { prisma } = await import('../../src/db');
    vi.mocked(prisma.group.findUnique).mockResolvedValue({ id: INSIDER_GROUP_ID } as never);

    const res = await get('/bug/1/export.xml', {
      sid: 'sess-insider',
      groupIds: [INSIDER_GROUP_ID],
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('hunter2');
  });

  it('XML-escapes user-controlled text in fields and comments', async () => {
    const { prisma } = await import('../../src/db');
    vi.mocked(prisma.bug.findFirst).mockResolvedValue({
      id: 2,
      summary: 'crash <tag> & "quotes"',
      status: 'NEW',
      reporterEmail: 'bob@example.com',
      createdAt: new Date('2020-06-15T12:00:00.000Z'),
      productId: 2,
    } as never);
    vi.mocked(prisma.bugComment.findMany).mockResolvedValue([
      {
        id: 12,
        bugId: 2,
        authorEmail: 'bob@example.com',
        text: 'payload </bug><script>alert(1)</script>',
        isPrivate: false,
        createdAt: new Date('2020-06-15T12:00:00.000Z'),
      },
    ] as never);

    const res = await get('/bug/2/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain('<script>');
    expect(res.body).not.toContain('</bug><');
    expect(res.body).toContain('&lt;tag&gt;');
    expect(res.body).toContain('&amp;');
    expect(res.body).toContain('&lt;/bug&gt;&lt;script&gt;');
  });

  it('returns 404 for an unknown bug id', async () => {
    const res = await get('/bug/9999/export.xml');

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: true, code: 404, message: expect.any(String) });
  });
});
