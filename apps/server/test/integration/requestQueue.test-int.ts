/**
 * M4 task 69/75 — request queue (`request.cgi?action=queue`).
 *
 * Contract (apps/server/src/repositories/requestQueueRepository.ts):
 *   listRequests(viewer: Viewer, query): Promise<{
 *     group: 'requester'|'requestee'|'category'|'type';
 *     types: string[];              // distinct flag-type names that have any flag
 *     requests: RequestRow[];       // flat rows, ordered by group key then created
 *   }>
 *
 * RequestRow: id, type, status, bugId, bugSummary, category (`Product: Component`),
 * attachmentId, attachmentSummary, requester, requestee, restricted (bug has groups),
 * created (flag updatedAt).  Defaults: status '?' (pending), group 'requestee'.
 *
 * Filters: requester/requestee exact email (case-insensitive; requestee `-` means
 * "no requestee"), product/component exact names, type exact name, status one of
 * `?`, `+`, `-`, `+-` (granted or denied), `all` (any). `doUnion` ORs requester and
 * requestee instead of ANDing them.
 *
 * Visibility: a row is returned only when `canViewBugRow` passes for the viewer, and a
 * private attachment is hidden from a non-insider who is not its author (request.cgi).
 * REST: `GET /rest/request` requires login and returns `{ data, group, total, types }`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { listRequests } from '../../src/repositories/requestQueueRepository';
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

async function makeType(name: string, over: { targetAttachments?: boolean } = {}) {
  return prisma.flagType.create({
    data: { name, isRequestable: true, isRequesteeEnabled: true, ...over },
  });
}

function flag(
  bugId: number,
  flagTypeId: number,
  status: string,
  setterEmail: string,
  requesteeEmail?: string,
  attachmentId?: number,
) {
  return prisma.flag.create({
    data: {
      bugId,
      attachmentId: attachmentId ?? null,
      flagTypeId,
      status,
      setterEmail,
      requesteeEmail,
    },
  });
}

async function makeAttachment(
  bugId: number,
  over: { isPrivate?: boolean; authorEmail?: string } = {},
) {
  return prisma.attachment.create({
    data: {
      bugId,
      authorEmail: over.authorEmail ?? 'a@x.io',
      filename: 'patch.diff',
      description: 'the patch',
      mimeType: 'text/plain',
      size: 1,
      content: Buffer.from('x'),
      ...(over.isPrivate !== undefined && { isPrivate: over.isPrivate }),
    },
  });
}

describe('request queue — filtering and shape', () => {
  it('defaults to pending requests, ordered for requestee grouping, with bug/type/attachment data', async () => {
    const viewer = await createUser({ email: 'viewer@x.io' });
    const t = await createTaxonomy('rq');
    const bug = await insertBug(t, { summary: 'crash on save' });
    const review = await makeType('review', { targetAttachments: true });
    const attachment = await makeAttachment(bug.id);

    const pending = await flag(bug.id, review.id, '?', 'asker@x.io', 'zoe@x.io', attachment.id);
    await flag(bug.id, review.id, '+', 'asker@x.io');

    const result = await listRequests({ id: viewer.id, email: viewer.email }, {});

    expect(result.group).toBe('requestee');
    expect(result.types).toEqual(['review']);
    expect(result.requests).toHaveLength(1);
    expect(result.requests[0]).toMatchObject({
      id: pending.id,
      type: 'review',
      status: '?',
      bugId: bug.id,
      bugSummary: 'crash on save',
      category: 'Prq: Comprq',
      attachmentId: attachment.id,
      attachmentSummary: 'the patch',
      requester: 'asker@x.io',
      requestee: 'zoe@x.io',
      restricted: false,
    });
    expect(result.requests[0].created).toBeInstanceOf(Date);
  });

  it('filters status, requestee (including "-" = none), requester, product, component and type', async () => {
    const viewer = await createUser({ email: 'viewer2@x.io' });
    const t = await createTaxonomy('rqa');
    const t2 = await createTaxonomy('rqb');
    const bugA = await insertBug(t);
    const bugB = await insertBug(t2);
    const review = await makeType('review');
    const qa = await makeType('qa');

    const requested = await flag(bugA.id, review.id, '?', 'a@x.io', 'b@x.io');
    const granted = await flag(bugA.id, qa.id, '+', 'a@x.io');
    const noRequestee = await flag(bugB.id, review.id, '-', 'c@x.io');
    const viewer2 = { id: viewer.id, email: viewer.email };

    const pending = await listRequests(viewer2, { status: '?' });
    expect(pending.requests.map((r) => r.id)).toEqual([requested.id]);

    const fulfilled = await listRequests(viewer2, { status: '+-' });
    expect(fulfilled.requests.map((r) => r.id).sort()).toEqual([granted.id, noRequestee.id].sort());

    const all = await listRequests(viewer2, { status: 'all' });
    expect(all.requests).toHaveLength(3);

    const noReq = await listRequests(viewer2, { status: 'all', requestee: '-' });
    expect(noReq.requests.map((r) => r.id).sort()).toEqual([granted.id, noRequestee.id].sort());

    const byRequester = await listRequests(viewer2, { status: 'all', requester: 'A@X.IO' });
    expect(byRequester.requests.map((r) => r.id).sort()).toEqual([requested.id, granted.id].sort());

    const byRequestee = await listRequests(viewer2, { status: 'all', requestee: 'B@X.IO' });
    expect(byRequestee.requests.map((r) => r.id)).toEqual([requested.id]);

    const byProduct = await listRequests(viewer2, { status: 'all', product: 'Prqa' });
    expect(byProduct.requests.map((r) => r.id).sort()).toEqual([requested.id, granted.id].sort());

    const byComponent = await listRequests(viewer2, { status: 'all', component: 'Comprqb' });
    expect(byComponent.requests.map((r) => r.id)).toEqual([noRequestee.id]);

    const byType = await listRequests(viewer2, { status: 'all', type: 'qa' });
    expect(byType.requests.map((r) => r.id)).toEqual([granted.id]);
    expect(byType.types).toEqual(['qa', 'review']);
  });

  it('ORs requester and requestee with doUnion instead of ANDing them', async () => {
    const viewer = await createUser({ email: 'viewer3@x.io' });
    const t = await createTaxonomy('rqc');
    const bug = await insertBug(t);
    const review = await makeType('review');
    const fromAlice = await flag(bug.id, review.id, '?', 'alice@x.io', 'bob@x.io');
    const toAlice = await flag(bug.id, review.id, '?', 'carol@x.io', 'alice@x.io');

    const view = { id: viewer.id, email: viewer.email };
    const anded = await listRequests(view, { requester: 'alice@x.io', requestee: 'alice@x.io' });
    expect(anded.requests).toEqual([]);

    const union = await listRequests(view, {
      requester: 'alice@x.io',
      requestee: 'alice@x.io',
      doUnion: true,
    });
    expect(union.requests.map((r) => r.id).sort()).toEqual([fromAlice.id, toAlice.id].sort());
  });

  it('groups by requester, category or type key', async () => {
    const viewer = await createUser({ email: 'viewer4@x.io' });
    const t = await createTaxonomy('rqd');
    const t2 = await createTaxonomy('rqe');
    const bugA = await insertBug(t);
    const bugB = await insertBug(t2);
    const review = await makeType('review');
    const qa = await makeType('qa');
    await flag(bugB.id, review.id, '?', 'z@x.io', 'a@x.io');
    await flag(bugA.id, qa.id, '?', 'a@x.io', 'b@x.io');

    const view = { id: viewer.id, email: viewer.email };
    const byType = await listRequests(view, { group: 'type' });
    expect(byType.requests.map((r) => r.type)).toEqual(['qa', 'review']);

    const byCategory = await listRequests(view, { group: 'category' });
    expect(byCategory.requests.map((r) => r.category)).toEqual(['Prqd: Comprqd', 'Prqe: Comprqe']);

    const byRequester = await listRequests(view, { group: 'requester' });
    expect(byRequester.requests.map((r) => r.requester)).toEqual(['a@x.io', 'z@x.io']);
  });
});

describe('request queue — visibility', () => {
  it('drops flags on bugs the viewer cannot see', async () => {
    const viewer = await createUser({ email: 'viewer5@x.io' });
    const group = await createGroupRow('secret-rq');
    const t = await createTaxonomy('rqf');
    await setControl(t.product.id, group.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    const bug = await insertBug(t);
    const review = await makeType('review');
    await flag(bug.id, review.id, '?', 'a@x.io', 'b@x.io');

    const result = await listRequests({ id: viewer.id, email: viewer.email }, {});

    expect(result.requests).toEqual([]);
  });

  it('hides a private attachment from non-insiders but not from its author', async () => {
    const viewer = await createUser({ email: 'viewer6@x.io' });
    const author = await createUser({ email: 'author@x.io' });
    const t = await createTaxonomy('rqg');
    const bug = await insertBug(t);
    const review = await makeType('review', { targetAttachments: true });
    const attachment = await makeAttachment(bug.id, { isPrivate: true, authorEmail: author.email });
    await flag(bug.id, review.id, '?', 'a@x.io', 'b@x.io', attachment.id);

    const outsider = await listRequests({ id: viewer.id, email: viewer.email }, {});
    expect(outsider.requests).toEqual([]);

    const byAuthor = await listRequests({ id: author.id, email: author.email }, {});
    expect(byAuthor.requests.map((r) => r.attachmentId)).toEqual([attachment.id]);

    const insiderGroup =
      (await prisma.group.findUnique({ where: { name: 'insider' } })) ??
      (await createGroupRow('insider'));
    await addToGroup(viewer.id, insiderGroup.id);
    const insider = await listRequests({ id: viewer.id, email: viewer.email }, {});
    expect(insider.requests.map((r) => r.attachmentId)).toEqual([attachment.id]);
  });
});

describe('GET /rest/request', () => {
  it('requires login', async () => {
    const res = await app.inject({ method: 'GET', url: '/rest/request' });
    expect(res.statusCode).toBe(401);
  });

  it('returns the grouped queue with the requested filters', async () => {
    const user = await createUser({ email: 'route-rq@x.io' });
    const { key } = await createApiKeyFor(user);
    const t = await createTaxonomy('rqh');
    const bug = await insertBug(t, { summary: 'route summary' });
    const review = await makeType('review');
    await flag(bug.id, review.id, '?', 'a@x.io', 'b@x.io');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/request?group=type&status=?',
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.group).toBe('type');
    expect(body.total).toBe(1);
    expect(body.types).toEqual(['review']);
    expect(body.data[0]).toMatchObject({ bugSummary: 'route summary', requestee: 'b@x.io' });
  });

  it('rejects an invalid status or group with 400', async () => {
    const user = await createUser({ email: 'route-rq2@x.io' });
    const { key } = await createApiKeyFor(user);
    const headers = { authorization: `ApiKey ${key}` };

    expect(
      (await app.inject({ method: 'GET', url: '/rest/request?status=x', headers })).statusCode,
    ).toBe(400);
    expect(
      (await app.inject({ method: 'GET', url: '/rest/request?group=x', headers })).statusCode,
    ).toBe(400);
  });
});
