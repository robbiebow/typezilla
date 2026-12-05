import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { escapeXml } from '../../src/serializers/xmlExport';

/**
 * Mocked-Prisma tests for GET /bug/:idOrAlias/export.xml and the XML serializer.
 * The mocked rows use the real Prisma field names (`BugComment.text`,
 * `BugActivity.oldValue`/`newValue`).
 *
 * Expected Bugzilla 5.2 DTD shape:
 *
 *   <bugzilla version="5.2" ...>
 *     <bug>
 *       <bug_id>1</bug_id>
 *       <creation_ts>YYYY-MM-DD HH:MM:SS +0000</creation_ts>
 *       <short_desc>...</short_desc>
 *       <delta_ts>YYYY-MM-DD HH:MM:SS +0000</delta_ts>
 *       ...all DTD bug fields in order...
 *       <long_desc>...</long_desc>       (one per visible comment)
 *       <attachment>...</attachment>     (one per visible attachment)
 *     </bug>
 *   </bugzilla>
 *
 * Activity is deliberately absent: Bugzilla 5.2 show.xml.tmpl does not export it.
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
      description: 'Public log',
      mimeType: 'text/plain',
      size: 5,
      content: '68656c6c6f',
      isObsolete: false,
      isPatch: false,
      isPrivate: false,
      authorEmail: 'bob@example.com',
      createdAt: now,
      updatedAt: updated,
    },
    {
      id: 6,
      bugId: 1,
      filename: 'private-evidence.txt',
      description: 'Private evidence',
      mimeType: 'text/plain',
      size: 6,
      content: '736563726574',
      isObsolete: false,
      isPatch: false,
      isPrivate: true,
      authorEmail: 'alice@example.com',
      createdAt: now,
      updatedAt: updated,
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
      bugCc: { findMany: vi.fn(async () => []) },
      bugKeyword: { findMany: vi.fn(async () => []) },
      bugSeeAlso: { findMany: vi.fn(async () => []) },
      bugDependency: { findMany: vi.fn(async () => []) },
      bugGroup: { findMany: vi.fn(async () => []) },
      bugCustomValue: { findMany: vi.fn(async () => []) },
      flag: { findMany: vi.fn(async () => []) },
      session: { findUnique: vi.fn(async () => null) },
      user: {
        findUnique: vi.fn(async () => ({ id: 2, email: 'alice@example.com', realName: 'Alice' })),
      },
      apiKey: { findUnique: vi.fn(async () => null) },
      groupMember: { findMany: vi.fn(async () => []) },
      group: { findUnique: vi.fn(async () => null), findMany: vi.fn(async () => []) },
      groupInheritance: { findMany: vi.fn(async () => []) },
      product: {
        findUnique: vi.fn(async () => ({ name: 'Product' })),
        findMany: vi.fn(async () => [
          { id: 1, groupControls: [] },
          { id: 2, groupControls: [] },
        ]),
      },
      component: { findUnique: vi.fn(async () => ({ name: 'Component' })) },
      version: { findUnique: vi.fn(async () => ({ name: '1.0' })) },
      milestone: { findUnique: vi.fn(async () => null) },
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

beforeEach(async () => {
  const { prisma } = await import('../../src/db');
  vi.mocked(prisma.group.findUnique).mockResolvedValue(null as never);
});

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

  it('returns a bugzilla document root containing a bug with DTD fields', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    const body = res.body;
    expect(body).toMatch(/^<\?xml[^>]*\?>/);
    expect(body).toContain('<!DOCTYPE bugzilla SYSTEM ');
    expect(body).toContain('<bugzilla');
    expect(body).toContain('version="5.2"');
    expect(body.indexOf('<bugzilla')).toBeLessThan(body.indexOf('<bug>'));
    expect(body.trim().endsWith('</bugzilla>')).toBe(true);
    expect(body).toContain('<bug_id>1</bug_id>');
    expect(body).toContain('<short_desc>Café crash on start</short_desc>');
    expect(body).toContain('<bug_status>CONFIRMED</bug_status>');
    expect(body).toContain('<priority>P3</priority>');
    expect(body).toContain('<bug_severity>major</bug_severity>');
    expect(body).toContain('<reporter');
    expect(body).toContain('>bob@example.com</reporter>');
    expect(body).toContain('<assigned_to');
    expect(body).toContain('>alice@example.com</assigned_to>');
    expect(body).toContain('<creation_ts>2020-06-15 12:00:00 +0000</creation_ts>');
    expect(body).toContain('<delta_ts>2020-06-15 12:30:00 +0000</delta_ts>');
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
    expect(res.body).toContain('<alias>cafe-crash</alias>');
  });

  it('includes the public comment as a <long_desc> element', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<long_desc isprivate="0">');
    expect(res.body).toContain('<commentid>10</commentid>');
    expect(res.body).toContain('<bug_when>2020-06-15 12:00:00 +0000</bug_when>');
    expect(res.body).toContain('It crashes on the splash screen.');
    expect(res.body).toContain('bob@example.com');
  });

  it('includes attachments as <attachment> elements', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<attachment');
    expect(res.body).toContain('<attachid>5</attachid>');
    expect(res.body).toContain('<filename>log.txt</filename>');
    expect(res.body).toContain('<type>text/plain</type>');
    expect(res.body).toContain('<data encoding="base64">aGVsbG8=</data>');
  });

  it('omits activity history because it is not part of the Bugzilla 5.2 export', async () => {
    const res = await get('/bug/1/export.xml');

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain('<activity');
    expect(res.body).not.toContain('<field>status</field>');
  });

  it('omits private attachments and their bytes for a non-insider', async () => {
    const res = await get('/bug/1/export.xml', { sid: 'sess-non-insider' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<filename>log.txt</filename>');
    expect(res.body).not.toContain('private-evidence.txt');
    expect(res.body).not.toContain('c2VjcmV0');
  });

  it('includes private attachments and their bytes for an insider', async () => {
    const { prisma } = await import('../../src/db');
    vi.mocked(prisma.group.findUnique).mockResolvedValue({ id: INSIDER_GROUP_ID } as never);

    const res = await get('/bug/1/export.xml', { sid: 'sess-insider' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<filename>private-evidence.txt</filename>');
    expect(res.body).toContain('<data encoding="base64">c2VjcmV0</data>');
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

  it('returns a 500 error envelope when export metadata cannot be read', async () => {
    const { prisma } = await import('../../src/db');
    const findParameters = vi.mocked(prisma.systemParameter.findMany);
    // The infrastructure and site-parameter hooks read parameters before the route.
    findParameters.mockResolvedValueOnce([] as never);
    findParameters.mockResolvedValueOnce([] as never);
    findParameters.mockRejectedValueOnce(new Error('metadata database unavailable'));

    try {
      const res = await get('/bug/1/export.xml');

      expect(res.statusCode).toBe(500);
      expect(res.json()).toEqual({ error: true, code: 500, message: expect.any(String) });
      expect(res.body).not.toContain('<bugzilla');
    } finally {
      findParameters.mockResolvedValue([] as never);
    }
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
