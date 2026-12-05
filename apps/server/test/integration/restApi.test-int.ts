/**
 * Contract for M8 REST routes (see docs/plans/v1-009-m8-brief.md).
 * Error envelope: { error: true, code: <http status>, message }.
 * List envelope: { data, total, limit, offset }.
 * Query conventions chosen here: `quicksearch=<text>`, `columns=a,b` (comma separated),
 * `chart=<JSON-encoded BooleanChart>`.
 * Flag body: { attachmentId, flagTypeId, status, requestee? } where `requestee` is an email.
 * Attachment upload: multipart/form-data with a single file part named `file`.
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
  loginAs,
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

async function authed(email?: string) {
  const user = await createUser(email ? { email } : {});
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

const req = (
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  url: string,
  headers: Record<string, string> = {},
  payload?: object,
) => app.inject({ method, url, headers, payload });

function multipart(
  parts: { name: string; value: string | Buffer; filename?: string; type?: string }[],
) {
  const boundary = '----m8boundary';
  const chunks: Buffer[] = [];
  for (const p of parts) {
    let head = `--${boundary}\r\nContent-Disposition: form-data; name="${p.name}"`;
    if (p.filename) head += `; filename="${p.filename}"`;
    head += '\r\n';
    if (p.type) head += `Content-Type: ${p.type}\r\n`;
    chunks.push(Buffer.from(`${head}\r\n`), Buffer.from(p.value), Buffer.from('\r\n'));
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return {
    payload: Buffer.concat(chunks),
    contentType: `multipart/form-data; boundary=${boundary}`,
  };
}

const upload = (
  url: string,
  headers: Record<string, string>,
  parts: Parameters<typeof multipart>[0],
) => {
  const { payload, contentType } = multipart(parts);
  return app.inject({
    method: 'POST',
    url,
    headers: { ...headers, 'content-type': contentType },
    payload,
  });
};

async function hiddenBug() {
  const group = await createGroupRow('secret');
  const t = await createTaxonomy('hid');
  await setControl(t.product.id, group.id, { memberControl: 'Mandatory' });
  return { group, bug: await insertBug(t) };
}

describe('error envelope on unknown routes', () => {
  it('returns 404 with the envelope for an unknown route', async () => {
    const res = await req('GET', '/rest/no-such-route');

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });
});

describe('GET /rest/bug', () => {
  it('returns 401 with the envelope without credentials when requirelogin is enabled', async () => {
    await prisma.systemParameter.upsert({
      where: { name: 'requirelogin' },
      create: { name: 'requirelogin', value: '1' },
      update: { value: '1' },
    });
    try {
      const res = await req('GET', '/rest/bug');

      expect(res.statusCode).toBe(401);
      expect(res.json()).toEqual(envelope(401));
    } finally {
      // Leave the store as found: a lingering requirelogin=1 changes every later test in
      // this file that reads anonymously.
      await prisma.systemParameter.deleteMany({ where: { name: 'requirelogin' } });
    }
  });

  it('returns 200 with the paginated envelope and defaults', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy();
    await insertBug(t);
    await insertBug(t);

    const res = await req('GET', '/rest/bug', headers);

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).toMatchObject({ total: 2, limit: 50, offset: 0 });
    expect(body.data).toHaveLength(2);
  });

  it('honours limit and offset', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy();
    for (let i = 0; i < 3; i++) await insertBug(t);

    const res = await req('GET', '/rest/bug?limit=1&offset=1', headers);

    expect(res.json()).toMatchObject({ total: 3, limit: 1, offset: 1 });
    expect(res.json().data).toHaveLength(1);
  });

  it('returns 400 with the envelope for limit=999', async () => {
    const { headers } = await authed();

    const res = await req('GET', '/rest/bug?limit=999', headers);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('passes quicksearch through', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy();
    const hit = await insertBug(t, { summary: 'crash on save' });
    await insertBug(t, { summary: 'typo' });

    const res = await req('GET', '/rest/bug?quicksearch=crash', headers);

    expect(res.json().data.map((b: { id: number }) => b.id)).toEqual([hit.id]);
    expect(res.json().total).toBe(1);
  });

  it('passes a JSON chart through', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy();
    const hit = await insertBug(t, { summary: 'alpha' });
    await insertBug(t, { summary: 'beta' });
    const chart = JSON.stringify([[{ field: 'summary', operator: 'equals', value: 'alpha' }]]);

    const res = await req('GET', `/rest/bug?chart=${encodeURIComponent(chart)}`, headers);

    expect(res.json().data.map((b: { id: number }) => b.id)).toEqual([hit.id]);
  });

  it('passes columns through', async () => {
    const { headers } = await authed();
    await insertBug(await createTaxonomy());

    const res = await req('GET', '/rest/bug?columns=id,severity', headers);

    expect(Object.keys(res.json().data[0]).sort()).toEqual(['id', 'severity']);
  });

  it('returns 400 for an unknown column', async () => {
    const { headers } = await authed();

    const res = await req('GET', '/rest/bug?columns=id,nope', headers);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('excludes bugs the user cannot see', async () => {
    const { headers } = await authed();
    const visible = await insertBug(await createTaxonomy('vis'));
    await hiddenBug();

    const res = await req('GET', '/rest/bug', headers);

    expect(res.json().data.map((b: { id: number }) => b.id)).toEqual([visible.id]);
    expect(res.json().total).toBe(1);
  });
});

describe('GET /rest/bug/:id', () => {
  it('returns 200 with the bug', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('GET', `/rest/bug/${bug.id}`, headers);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: bug.id, summary: 's' });
  });

  it('returns 401 without credentials', async () => {
    const bug = await insertBug(await createTaxonomy());

    expect((await req('GET', `/rest/bug/${bug.id}`)).statusCode).toBe(401);
  });

  it('returns 404 with the envelope for a missing bug', async () => {
    const { headers } = await authed();

    const res = await req('GET', '/rest/bug/999999', headers);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns 404 for a bug the user cannot see', async () => {
    const { headers } = await authed();
    const { bug } = await hiddenBug();

    const res = await req('GET', `/rest/bug/${bug.id}`, headers);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  // Updated for M1 (PV1): a non-numeric value is now a bug alias, so an
  // unknown alias is 404 rather than a 400 validation failure.
  it('returns 404 with the envelope for an unknown alias', async () => {
    const { headers } = await authed();

    const res = await req('GET', '/rest/bug/abc', headers);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  // M5 follow-up (item 7): the bug detail response folds the viewer's vote
  // state into `myVote`, so the web reads one request instead of two.
  describe('myVote (viewer-relative vote state)', () => {
    async function votedBug() {
      const voter = await createUser({ email: 'myvote-voter@x.io' });
      const bug = await insertBug(await createTaxonomy('myvote'));
      await prisma.bugVote.create({ data: { bugId: bug.id, email: voter.email, count: 3 } });
      await prisma.bug.update({ where: { id: bug.id }, data: { votesTotal: 3 } });
      const { key } = await createApiKeyFor(voter);
      return { voterHeaders: { authorization: `ApiKey ${key}` }, bug };
    }

    it('returns the viewer’s own vote count as myVote', async () => {
      const { voterHeaders, bug } = await votedBug();

      const res = await req('GET', `/rest/bug/${bug.id}`, voterHeaders);

      expect(res.statusCode).toBe(200);
      expect(res.json().myVote).toBe(3);
    });

    it('returns myVote 0 for a viewer who has not voted', async () => {
      const { bug } = await votedBug();
      const { headers } = await authed('myvote-other@x.io');

      const res = await req('GET', `/rest/bug/${bug.id}`, headers);

      expect(res.statusCode).toBe(200);
      expect(res.json().myVote).toBe(0);
    });

    it('resolves myVote through an alias lookup', async () => {
      const { voterHeaders, bug } = await votedBug();
      await prisma.bug.update({ where: { id: bug.id }, data: { alias: 'MyVoteAlias' } });

      const res = await req('GET', '/rest/bug/myvotealias', voterHeaders);

      expect(res.statusCode).toBe(200);
      expect(res.json().myVote).toBe(3);
    });
  });
});

describe('POST /rest/bug', () => {
  async function body() {
    const t = await createTaxonomy();
    return {
      t,
      payload: {
        summary: 'new bug',
        description: 'details',
        productId: t.product.id,
        componentId: t.component.id,
        versionId: t.version.id,
        reporterEmail: 'rep@x.io',
      },
    };
  }

  it('returns 201 with the new bug and persists it', async () => {
    const { headers } = await authed();
    const { payload } = await body();

    const res = await req('POST', '/rest/bug', headers, payload);

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ id: expect.any(Number), summary: 'new bug' });
    expect(await prisma.bug.count({ where: { id: res.json().id } })).toBe(1);
  });

  it('returns 401 without credentials and creates nothing', async () => {
    const { payload } = await body();

    const res = await req('POST', '/rest/bug', {}, payload);

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
    expect(await prisma.bug.count()).toBe(0);
  });

  it('returns 400 with the envelope for an invalid body', async () => {
    const { headers } = await authed();

    const res = await req('POST', '/rest/bug', headers, { summary: '' });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 403 when the product restricts bug entry to another group', async () => {
    const { headers } = await authed();
    const { t, payload } = await body();
    const group = await createGroupRow('entry');
    await setControl(t.product.id, group.id, { entry: true });

    const res = await req('POST', '/rest/bug', headers, payload);

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });
});

describe('PUT /rest/bug/:id', () => {
  it('changes a field and returns the updated bug', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('PUT', `/rest/bug/${bug.id}`, headers, { summary: 'renamed' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: bug.id, summary: 'renamed' });
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).summary).toBe('renamed');
  });

  it('performs a legal status transition', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('PUT', `/rest/bug/${bug.id}`, headers, { status: 'CONFIRMED' });

    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe('CONFIRMED');
  });

  it('returns 409 with the envelope for an illegal transition', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('PUT', `/rest/bug/${bug.id}`, headers, { status: 'IN_PROGRESS' });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });

  it('returns 403 when the user may not edit the bug', async () => {
    const { headers } = await authed();
    const t = await createTaxonomy();
    const group = await createGroupRow('editors');
    await setControl(t.product.id, group.id, { editBugs: true });
    const bug = await insertBug(t);

    const res = await req('PUT', `/rest/bug/${bug.id}`, headers, { summary: 'x' });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('returns 401 without credentials', async () => {
    const bug = await insertBug(await createTaxonomy());

    const res = await req('PUT', `/rest/bug/${bug.id}`, {}, { summary: 'x' });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });

  it('returns 404 for a missing bug', async () => {
    const { headers } = await authed();

    const res = await req('PUT', '/rest/bug/999999', headers, { summary: 'x' });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns 400 for an unknown status value', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('PUT', `/rest/bug/${bug.id}`, headers, { status: 'BOGUS' });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });
});

describe('GET /rest/bug/:id/comment', () => {
  const addComments = (bugId: number, n: number, isPrivate = false) =>
    prisma.bugComment.createMany({
      data: Array.from({ length: n }, (_, i) => ({
        bugId,
        authorEmail: 'a@x.io',
        text: `c${i}`,
        isPrivate,
      })),
    });

  it('returns 401 without credentials', async () => {
    const bug = await insertBug(await createTaxonomy());

    expect((await req('GET', `/rest/bug/${bug.id}/comment`)).statusCode).toBe(401);
  });

  it('paginates with the data envelope', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());
    await addComments(bug.id, 3);

    const res = await req('GET', `/rest/bug/${bug.id}/comment?limit=2&offset=0`, headers);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ total: 3, limit: 2, offset: 0 });
    expect(res.json().data).toHaveLength(2);
  });

  it('hides private comments from users outside the insider group', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());
    await addComments(bug.id, 1);
    await addComments(bug.id, 2, true);

    const res = await req('GET', `/rest/bug/${bug.id}/comment`, headers);

    expect(res.json().total).toBe(1);
    expect(res.json().data).toHaveLength(1);
  });

  it('shows private comments to insiders', async () => {
    const { user, headers } = await authed();
    const insider = await createGroupRow('insider');
    await addToGroup(user.id, insider.id);
    const bug = await insertBug(await createTaxonomy());
    await addComments(bug.id, 2, true);

    const res = await req('GET', `/rest/bug/${bug.id}/comment`, headers);

    expect(res.json().total).toBe(2);
  });

  it('returns 404 for a bug the user cannot see', async () => {
    const { headers } = await authed();
    const { bug } = await hiddenBug();
    await addComments(bug.id, 1);

    const res = await req('GET', `/rest/bug/${bug.id}/comment`, headers);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns 400 for limit=251', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('GET', `/rest/bug/${bug.id}/comment?limit=251`, headers);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });
});

describe('POST /rest/bug/:id/comment', () => {
  it('returns 201 with the comment authored by the caller', async () => {
    const { user, headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('POST', `/rest/bug/${bug.id}/comment`, headers, { text: 'hello' });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ text: 'hello', authorEmail: user.email, isPrivate: false });
  });

  it('honours isPrivate for an insider', async () => {
    const { user, headers } = await authed();
    const insiderGroup = await prisma.group.findFirst({ where: { name: 'insider' } });
    await addToGroup(user.id, (insiderGroup ?? (await createGroupRow('insider'))).id);
    const bug = await insertBug(await createTaxonomy());

    const res = await req('POST', `/rest/bug/${bug.id}/comment`, headers, {
      text: 'secret',
      isPrivate: true,
    });

    expect(res.statusCode).toBe(201);
    expect(res.json().isPrivate).toBe(true);
    expect((await prisma.bugComment.findFirstOrThrow({ where: { bugId: bug.id } })).isPrivate).toBe(
      true,
    );
  });

  it('stores isPrivate=false for a non-insider', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('POST', `/rest/bug/${bug.id}/comment`, headers, {
      text: 'secret',
      isPrivate: true,
    });

    expect(res.statusCode).toBe(201);
    expect(res.json().isPrivate).toBe(false);
  });

  it('returns 400 for empty text', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await req('POST', `/rest/bug/${bug.id}/comment`, headers, { text: '' });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 401 without credentials', async () => {
    const bug = await insertBug(await createTaxonomy());

    const res = await req('POST', `/rest/bug/${bug.id}/comment`, {}, { text: 'x' });

    expect(res.statusCode).toBe(401);
    expect(await prisma.bugComment.count()).toBe(0);
  });

  it('returns 404 for a missing bug', async () => {
    const { headers } = await authed();

    const res = await req('POST', '/rest/bug/999999/comment', headers, { text: 'x' });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });
});

describe('GET /rest/bug/:id/attachment', () => {
  it('returns paginated metadata without content', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());
    for (let i = 0; i < 3; i++) {
      await prisma.attachment.create({
        data: {
          bugId: bug.id,
          authorEmail: 'a@x.io',
          filename: `f${i}.txt`,
          mimeType: 'text/plain',
          size: 3,
          content: Buffer.from('abc'),
        },
      });
    }

    const res = await req('GET', `/rest/bug/${bug.id}/attachment?limit=2&offset=1`, headers);

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).toMatchObject({ total: 3, limit: 2, offset: 1 });
    expect(body.data).toHaveLength(2);
    expect(body.data[0]).toMatchObject({ filename: 'f1.txt', mimeType: 'text/plain', size: 3 });
    for (const a of body.data) expect(a).not.toHaveProperty('content');
  });

  it('returns 401 without credentials', async () => {
    const bug = await insertBug(await createTaxonomy());

    expect((await req('GET', `/rest/bug/${bug.id}/attachment`)).statusCode).toBe(401);
  });
});

describe('POST /rest/bug/:id/attachment', () => {
  const file = {
    name: 'file',
    value: Buffer.from([1, 2, 3, 4]),
    filename: 'a.bin',
    type: 'application/octet-stream',
  };

  it('returns 201 with the new id and stores the bytes', async () => {
    const { user, headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await upload(`/rest/bug/${bug.id}/attachment`, headers, [file]);

    expect(res.statusCode).toBe(201);
    const { id } = res.json();
    expect(id).toEqual(expect.any(Number));
    const row = await prisma.attachment.findUniqueOrThrow({ where: { id } });
    expect(row).toMatchObject({
      bugId: bug.id,
      filename: 'a.bin',
      mimeType: 'application/octet-stream',
      authorEmail: user.email,
    });
    expect(Buffer.from(row.content)).toEqual(Buffer.from([1, 2, 3, 4]));
  });

  it('returns 400 with the envelope when no file part is sent', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());

    const res = await upload(`/rest/bug/${bug.id}/attachment`, headers, [
      { name: 'note', value: 'hi' },
    ]);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 401 without credentials', async () => {
    const bug = await insertBug(await createTaxonomy());

    const res = await upload(`/rest/bug/${bug.id}/attachment`, {}, [file]);

    expect(res.statusCode).toBe(401);
    expect(await prisma.attachment.count()).toBe(0);
  });

  it('returns 404 for a missing bug', async () => {
    const { headers } = await authed();

    const res = await upload('/rest/bug/999999/attachment', headers, [file]);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });
});

describe('GET /rest/attachment/:id', () => {
  it('returns the bytes with the stored Content-Type and a Content-Disposition', async () => {
    const { headers } = await authed();
    const bug = await insertBug(await createTaxonomy());
    const bytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0xff]);
    const row = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'a@x.io',
        filename: 'pic.png',
        mimeType: 'image/png',
        size: bytes.length,
        content: bytes,
      },
    });

    const res = await req('GET', `/rest/attachment/${row.id}`, headers);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/^image\/png/);
    expect(res.headers['content-disposition']).toContain('pic.png');
    expect(res.rawPayload).toEqual(bytes);
  });

  it('returns 404 with the envelope for a missing attachment', async () => {
    const { headers } = await authed();

    const res = await req('GET', '/rest/attachment/999999', headers);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns 400 for a non-numeric id', async () => {
    const { headers } = await authed();

    expect((await req('GET', '/rest/attachment/abc', headers)).statusCode).toBe(400);
  });
});

describe('flags', () => {
  async function flagSetup() {
    const auth = await authed();
    const bug = await insertBug(await createTaxonomy());
    const attachment = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'a@x.io',
        filename: 'p.patch',
        mimeType: 'text/plain',
        size: 1,
        content: Buffer.from('x'),
      },
    });
    const flagType = await prisma.flagType.create({
      data: { name: 'review', isRequestable: true },
    });
    return { ...auth, bug, attachment, flagType };
  }

  describe('GET /rest/bug/:id/flag', () => {
    it('returns the paginated envelope', async () => {
      const { headers, bug, attachment, flagType } = await flagSetup();
      for (let i = 0; i < 3; i++) {
        await prisma.flag.create({
          data: {
            bugId: bug.id,
            attachmentId: attachment.id,
            flagTypeId: flagType.id,
            status: '+',
            setterEmail: 'a@x.io',
          },
        });
      }

      const res = await req('GET', `/rest/bug/${bug.id}/flag?limit=2`, headers);

      expect(res.statusCode).toBe(200);
      expect(res.json()).toMatchObject({ total: 3, limit: 2, offset: 0 });
      expect(res.json().data).toHaveLength(2);
    });

    it('returns 401 without credentials', async () => {
      const { bug } = await flagSetup();

      expect((await req('GET', `/rest/bug/${bug.id}/flag`)).statusCode).toBe(401);
    });
  });

  describe('POST /rest/bug/:id/flag', () => {
    it('returns 201 with the flag', async () => {
      const { user, headers, bug, attachment, flagType } = await flagSetup();

      const res = await req('POST', `/rest/bug/${bug.id}/flag`, headers, {
        attachmentId: attachment.id,
        flagTypeId: flagType.id,
        status: '+',
      });

      expect(res.statusCode).toBe(201);
      expect(res.json()).toMatchObject({
        id: expect.any(Number),
        status: '+',
        setterEmail: user.email,
      });
    });

    it('accepts a requestee for a "?" flag', async () => {
      const { headers, bug, attachment, flagType } = await flagSetup();

      const res = await req('POST', `/rest/bug/${bug.id}/flag`, headers, {
        attachmentId: attachment.id,
        flagTypeId: flagType.id,
        status: '?',
        requestee: 'rev@x.io',
      });

      expect(res.statusCode).toBe(201);
      expect(res.json()).toMatchObject({ status: '?', requesteeEmail: 'rev@x.io' });
    });

    it('returns 400 with the envelope for an invalid status', async () => {
      const { headers, bug, attachment, flagType } = await flagSetup();

      const res = await req('POST', `/rest/bug/${bug.id}/flag`, headers, {
        attachmentId: attachment.id,
        flagTypeId: flagType.id,
        status: '!',
      });

      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual(envelope(400));
    });

    it('returns 401 without credentials', async () => {
      const { bug, attachment, flagType } = await flagSetup();

      const res = await req(
        'POST',
        `/rest/bug/${bug.id}/flag`,
        {},
        {
          attachmentId: attachment.id,
          flagTypeId: flagType.id,
          status: '+',
        },
      );

      expect(res.statusCode).toBe(401);
      expect(await prisma.flag.count()).toBe(0);
    });
  });

  describe('DELETE /rest/bug/:id/flag/:flagId', () => {
    it('removes the flag and returns 200 or 204', async () => {
      const { headers, bug, attachment, flagType } = await flagSetup();
      const flag = await prisma.flag.create({
        data: {
          bugId: bug.id,
          attachmentId: attachment.id,
          flagTypeId: flagType.id,
          status: '+',
          setterEmail: 'a@x.io',
        },
      });

      const res = await req('DELETE', `/rest/bug/${bug.id}/flag/${flag.id}`, headers);

      expect([200, 204]).toContain(res.statusCode);
      expect(await prisma.flag.count({ where: { id: flag.id } })).toBe(0);
    });

    it('returns 404 with the envelope for a missing flag', async () => {
      const { headers, bug } = await flagSetup();

      const res = await req('DELETE', `/rest/bug/${bug.id}/flag/999999`, headers);

      expect(res.statusCode).toBe(404);
      expect(res.json()).toEqual(envelope(404));
    });

    it('returns 401 without credentials and keeps the flag', async () => {
      const { bug, attachment, flagType } = await flagSetup();
      const flag = await prisma.flag.create({
        data: {
          bugId: bug.id,
          attachmentId: attachment.id,
          flagTypeId: flagType.id,
          status: '+',
          setterEmail: 'a@x.io',
        },
      });

      const res = await req('DELETE', `/rest/bug/${bug.id}/flag/${flag.id}`);

      expect(res.statusCode).toBe(401);
      expect(await prisma.flag.count({ where: { id: flag.id } })).toBe(1);
    });
  });
});

describe('session cookie auth on REST routes', () => {
  it('accepts a session cookie for GET /rest/bug', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await req('GET', '/rest/bug', { cookie });

    expect(res.statusCode).toBe(200);
  });
});

async function visibleBug() {
  const t = await createTaxonomy(`m12-${Math.random().toString(36).slice(2, 8)}`);
  return insertBug(t);
}

describe('GET/POST/DELETE /rest/bug/:id/dependency', () => {
  it('returns empty arrays for a fresh bug', async () => {
    const { headers } = await authed();
    const bug = await visibleBug();
    const res = await req('GET', `/rest/bug/${bug.id}/dependency`, headers);
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ blocks: [], dependsOn: [] });
  });

  it('adds a dependency via POST', async () => {
    const { headers } = await authed();
    const bug = await visibleBug();
    const blocker = await visibleBug();
    const res = await req('POST', `/rest/bug/${bug.id}/dependency`, headers, {
      blockerId: blocker.id,
    });
    expect(res.statusCode).toBe(201);
    const get = await req('GET', `/rest/bug/${bug.id}/dependency`, headers);
    expect(get.json()).toEqual({ blocks: [], dependsOn: [blocker.id] });
  });

  it('returns 409 for a self-dependency', async () => {
    const { headers } = await authed();
    const bug = await visibleBug();
    const res = await req('POST', `/rest/bug/${bug.id}/dependency`, headers, { blockerId: bug.id });
    expect(res.statusCode).toBe(409);
  });

  it('removes a dependency via DELETE', async () => {
    const { headers } = await authed();
    const bug = await visibleBug();
    const blocker = await visibleBug();
    await req('POST', `/rest/bug/${bug.id}/dependency`, headers, { blockerId: blocker.id });
    const del = await req('DELETE', `/rest/bug/${bug.id}/dependency/${blocker.id}`, headers);
    expect(del.statusCode).toBe(204);
    const get = await req('GET', `/rest/bug/${bug.id}/dependency`, headers);
    expect(get.json()).toEqual({ blocks: [], dependsOn: [] });
  });

  it('returns 401 without auth', async () => {
    const bug = await visibleBug();
    expect((await req('GET', `/rest/bug/${bug.id}/dependency`)).statusCode).toBe(401);
  });
});

describe('GET/POST/DELETE /rest/bug/:id/cc', () => {
  it('lists, adds idempotently and removes', async () => {
    const { headers } = await authed();
    const bug = await visibleBug();
    expect((await req('GET', `/rest/bug/${bug.id}/cc`, headers)).json()).toEqual({ data: [] });

    const add = await req('POST', `/rest/bug/${bug.id}/cc`, headers, { email: 'x@example.com' });
    expect(add.statusCode).toBe(201);
    expect(add.json()).toEqual({ data: ['x@example.com'] });
    const again = await req('POST', `/rest/bug/${bug.id}/cc`, headers, { email: 'x@example.com' });
    expect(again.statusCode).toBe(201);

    const del = await req('DELETE', `/rest/bug/${bug.id}/cc/x%40example.com`, headers);
    expect(del.statusCode).toBe(204);
    expect((await req('GET', `/rest/bug/${bug.id}/cc`, headers)).json()).toEqual({ data: [] });
  });

  it('rejects an invalid email with 400', async () => {
    const { headers } = await authed();
    const bug = await visibleBug();
    const res = await req('POST', `/rest/bug/${bug.id}/cc`, headers, { email: 'nope' });
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /rest/bug/:id/history', () => {
  it('lists activity and paginates', async () => {
    const { headers } = await authed();
    const bug = await visibleBug();
    await req('PUT', `/rest/bug/${bug.id}`, headers, { summary: 'changed' });
    await req('PUT', `/rest/bug/${bug.id}`, headers, { severity: 'major' });

    const res = await req('GET', `/rest/bug/${bug.id}/history`, headers);
    expect(res.statusCode).toBe(200);
    expect(res.json().data.some((a: { field: string }) => a.field === 'summary')).toBe(true);

    const paged = (
      await req('GET', `/rest/bug/${bug.id}/history?limit=1&offset=0`, headers)
    ).json();
    expect(paged.total).toBeGreaterThanOrEqual(1);
    expect(paged.data).toHaveLength(1);
  });

  it('returns 401 without auth', async () => {
    const bug = await visibleBug();
    expect((await req('GET', `/rest/bug/${bug.id}/history`)).statusCode).toBe(401);
  });
});

describe('/rest/saved-search', () => {
  const chart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

  it('creates, lists, runs and deletes', async () => {
    const { headers } = await authed();
    const empty = await req('GET', '/rest/saved-search', headers);
    expect(empty.json()).toMatchObject({ data: [], total: 0 });

    const created = await req('POST', '/rest/saved-search', headers, {
      name: 'mine',
      chart,
      isShared: false,
    });
    expect(created.statusCode).toBe(201);
    const saved = created.json();
    expect(saved).toMatchObject({ name: 'mine', isShared: false, chart });

    const list = (await req('GET', '/rest/saved-search', headers)).json();
    expect(list.data.map((s: { id: number }) => s.id)).toEqual([saved.id]);

    const run = await req('GET', `/rest/saved-search/${saved.id}/run`, headers);
    expect(run.statusCode).toBe(200);
    expect(run.json()).toMatchObject({ data: expect.any(Array), total: expect.any(Number) });

    expect((await req('DELETE', `/rest/saved-search/${saved.id}`, headers)).statusCode).toBe(204);
    expect((await req('GET', `/rest/saved-search/${saved.id}/run`, headers)).statusCode).toBe(404);
  });

  it('returns 403 when a non-owner deletes a shared search', async () => {
    const owner = await authed();
    const other = await authed();
    const saved = (
      await req('POST', '/rest/saved-search', owner.headers, { name: 's', chart, isShared: true })
    ).json();
    const res = await req('DELETE', `/rest/saved-search/${saved.id}`, other.headers);
    expect(res.statusCode).toBe(403);
  });
});

describe('/rest/user/watch', () => {
  it('lists, adds and removes watches', async () => {
    const { headers } = await authed();
    const other = await createUser();
    expect((await req('GET', '/rest/user/watch', headers)).json()).toEqual({ data: [] });

    const add = await req('POST', '/rest/user/watch', headers, { userId: other.id });
    expect(add.statusCode).toBe(201);
    expect(add.json()).toEqual({ data: [other.id] });

    expect((await req('DELETE', `/rest/user/watch/${other.id}`, headers)).statusCode).toBe(204);
    expect((await req('GET', '/rest/user/watch', headers)).json()).toEqual({ data: [] });
  });

  it('returns 400 when watching yourself', async () => {
    const { user, headers } = await authed();
    const res = await req('POST', '/rest/user/watch', headers, { userId: user.id });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toMatchObject({ error: true });
  });

  it('returns 404 for a nonexistent user', async () => {
    const { headers } = await authed();
    const res = await req('POST', '/rest/user/watch', headers, { userId: 999_999 });
    expect(res.statusCode).toBe(404);
  });
});

describe('/rest/user/component-watch', () => {
  it('lists, adds and removes component watches', async () => {
    const { headers } = await authed();
    const { product, component } = await createTaxonomy('1');
    expect((await req('GET', '/rest/user/component-watch', headers)).json()).toEqual({ data: [] });

    const add = await req('POST', '/rest/user/component-watch', headers, {
      componentId: component.id,
      flagRequestsOnly: true,
    });
    expect(add.statusCode).toBe(201);
    expect(add.json()).toEqual({
      data: [
        {
          componentId: component.id,
          flagRequestsOnly: true,
          component: { id: component.id, name: 'Comp1' },
          product: { id: product.id, name: 'P1' },
        },
      ],
    });

    // Re-adding is idempotent and updates the preference.
    const readd = await req('POST', '/rest/user/component-watch', headers, {
      componentId: component.id,
    });
    expect(readd.statusCode).toBe(201);
    expect(readd.json().data).toHaveLength(1);
    expect(readd.json().data[0].flagRequestsOnly).toBe(false);

    expect(
      (await req('DELETE', `/rest/user/component-watch/${component.id}`, headers)).statusCode,
    ).toBe(204);
    expect((await req('GET', '/rest/user/component-watch', headers)).json()).toEqual({ data: [] });
  });

  it('returns 404 for a nonexistent component', async () => {
    const { headers } = await authed();
    const res = await req('POST', '/rest/user/component-watch', headers, { componentId: 999_999 });
    expect(res.statusCode).toBe(404);
  });
});

describe('/rest/user/preferences', () => {
  const defaults = { COMMENT: true, FIELD_CHANGE: true, ATTACHMENT: true, FLAG: true, WHINE: true };

  it('returns defaults, updates one event, and persists', async () => {
    const { headers } = await authed();
    expect((await req('GET', '/rest/user/preferences', headers)).json()).toEqual(defaults);

    const put = await req('PUT', '/rest/user/preferences', headers, {
      event: 'COMMENT',
      enabled: false,
    });
    expect(put.statusCode).toBe(200);
    expect(put.json()).toEqual({ ...defaults, COMMENT: false });
    expect((await req('GET', '/rest/user/preferences', headers)).json()).toEqual({
      ...defaults,
      COMMENT: false,
    });
  });

  it('rejects an unknown event with 400', async () => {
    const { headers } = await authed();
    const res = await req('PUT', '/rest/user/preferences', headers, {
      event: 'NOPE',
      enabled: true,
    });
    expect(res.statusCode).toBe(400);
  });
});

describe('PUT /rest/bug/:id/comment/:commentId', () => {
  async function setup() {
    const t = await createTaxonomy('ce');
    const bug = await insertBug(t);
    const author = await authed();
    const comment = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: author.user.email, text: 'orig' },
    });
    return { bug, author, comment };
  }

  it('returns 200 and the updated comment when the author edits text', async () => {
    const { bug, author, comment } = await setup();
    const res = await req('PUT', `/rest/bug/${bug.id}/comment/${comment.id}`, author.headers, {
      text: 'new',
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: comment.id, text: 'new' });
  });

  it('returns 403 when a different user edits', async () => {
    const { bug, comment } = await setup();
    const other = await authed();
    const res = await req('PUT', `/rest/bug/${bug.id}/comment/${comment.id}`, other.headers, {
      text: 'x',
    });
    expect(res.statusCode).toBe(403);
  });

  it('returns 404 for a nonexistent comment', async () => {
    const { bug, author } = await setup();
    const res = await req('PUT', `/rest/bug/${bug.id}/comment/999999`, author.headers, {
      text: 'x',
    });
    expect(res.statusCode).toBe(404);
  });

  it('returns 400 when the body has neither text nor isPrivate', async () => {
    const { bug, author, comment } = await setup();
    const res = await req('PUT', `/rest/bug/${bug.id}/comment/${comment.id}`, author.headers, {});
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /rest/flag-type + POST /rest/flag-type', () => {
  async function editbugsUser() {
    const a = await authed();
    const group = await createGroupRow('editbugs');
    await addToGroup(a.user.id, group.id);
    return a;
  }

  it('GET returns an empty paginated envelope', async () => {
    const { headers } = await authed();
    const res = await req('GET', '/rest/flag-type', headers);
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ data: [], total: 0 });
  });

  it('POST by an editbugs member returns 201', async () => {
    const { headers } = await editbugsUser();
    const res = await req('POST', '/rest/flag-type', headers, { name: 'review' });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ name: 'review' });
  });

  it('GET lists the created flag type', async () => {
    const { headers } = await editbugsUser();
    await req('POST', '/rest/flag-type', headers, { name: 'review' });
    const res = await req('GET', '/rest/flag-type', headers);
    expect(res.json().data).toEqual([expect.objectContaining({ name: 'review' })]);
  });

  it('POST by a non-editbugs user returns 403', async () => {
    const { headers } = await authed();
    const res = await req('POST', '/rest/flag-type', headers, { name: 'review' });
    expect(res.statusCode).toBe(403);
  });
});

describe('PUT /rest/attachment/:id', () => {
  async function setup() {
    const t = await createTaxonomy('ao');
    const bug = await insertBug(t);
    const author = await authed();
    const att = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: author.user.email,
        filename: 'a.txt',
        mimeType: 'text/plain',
        size: 1,
        content: Buffer.from('a'),
      },
    });
    return { author, att };
  }

  it('author marks obsolete then restores', async () => {
    const { author, att } = await setup();
    const on = await req('PUT', `/rest/attachment/${att.id}`, author.headers, { isObsolete: true });
    expect(on.statusCode).toBe(200);
    expect(on.json().isObsolete).toBe(true);
    const off = await req('PUT', `/rest/attachment/${att.id}`, author.headers, {
      isObsolete: false,
    });
    expect(off.statusCode).toBe(200);
    expect(off.json().isObsolete).toBe(false);
  });

  it('returns 403 for a different non-editbugs user', async () => {
    const { att } = await setup();
    const other = await authed();
    const res = await req('PUT', `/rest/attachment/${att.id}`, other.headers, { isObsolete: true });
    expect(res.statusCode).toBe(403);
  });

  it('returns 404 for an unknown attachment', async () => {
    const { author } = await setup();
    const res = await req('PUT', '/rest/attachment/999999', author.headers, { isObsolete: true });
    expect(res.statusCode).toBe(404);
  });
});

describe('GET /rest/user/:email', () => {
  it('returns the user', async () => {
    const { headers, user } = await authed('lookup@example.com');
    const res = await req('GET', '/rest/user/lookup%40example.com', headers);
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: user.id, email: 'lookup@example.com', isActive: true });
  });

  it('returns 404 for an unknown email', async () => {
    const { headers } = await authed();
    const res = await req('GET', '/rest/user/nobody%40example.com', headers);
    expect(res.statusCode).toBe(404);
  });

  it('returns 401 without auth', async () => {
    const res = await req('GET', '/rest/user/lookup%40example.com');
    expect(res.statusCode).toBe(401);
  });
});
