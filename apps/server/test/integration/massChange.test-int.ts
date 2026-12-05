import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createApiKeyFor,
  createComponent,
  createGroupRow,
  createTaxonomy,
  createUser,
  createVersion,
  insertBug,
  setControl,
  type TestUser,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
  clearSentMails();
});
afterEach(async () => {
  await app.close();
});

async function editorFixture(suffix = 'mass') {
  const taxonomy = await createTaxonomy(suffix);
  const editors = await createGroupRow(`${suffix}-editors`);
  await setControl(taxonomy.product.id, editors.id, {
    editBugs: true,
    entry: true,
    canConfirm: true,
  });
  const user = await createUser({ email: `${suffix}-editor@x.io` });
  await addToGroup(user.id, editors.id);
  const { key } = await createApiKeyFor(user);
  const first = await insertBug(taxonomy, { summary: `${suffix} first`, priority: 'P3' });
  const second = await insertBug(taxonomy, { summary: `${suffix} second`, priority: 'P4' });
  return { taxonomy, editors, user, first, second, headers: { authorization: `ApiKey ${key}` } };
}

async function token(headers: { authorization: string }, ids: number[]) {
  const res = await app.inject({
    method: 'POST',
    url: '/rest/bug/mass-change/token',
    headers,
    payload: { ids },
  });
  expect(res.statusCode).toBe(200);
  return res.json().token as string;
}

async function mass(
  headers: { authorization: string },
  ids: number[],
  patch: Record<string, unknown>,
  suppliedToken?: string,
) {
  return app.inject({
    method: 'POST',
    url: '/rest/bug/mass-change',
    headers,
    payload: { ids, patch, token: suppliedToken ?? (await token(headers, ids)) },
  });
}

describe('authenticated atomic mass updates', () => {
  it('changes two selected bugs through shared comment, activity, and bugmail logic and returns the exact envelope', async () => {
    const f = await editorFixture('mass-success');
    // Unknown-recipient suppression: the reporter and the shared default
    // assignee of both bugs must be registered users to be mailed.
    await createUser({ email: 'r@x.io' });
    await createUser({ email: 'a@x.io' });

    const res = await mass(f.headers, [f.second.id, f.first.id, f.first.id], {
      priority: 'P1',
      comment: 'bulk triage',
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      data: [
        { id: f.first.id, delta_ts: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/) },
        { id: f.second.id, delta_ts: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/) },
      ],
      total: 2,
    });
    expect(
      await prisma.bug.findMany({ orderBy: { id: 'asc' }, select: { priority: true } }),
    ).toEqual([{ priority: 'P1' }, { priority: 'P1' }]);
    expect(
      await prisma.bugComment.findMany({
        select: { bugId: true, text: true },
        orderBy: { bugId: 'asc' },
      }),
    ).toEqual([
      { bugId: f.first.id, text: 'bulk triage' },
      { bugId: f.second.id, text: 'bulk triage' },
    ]);
    expect(await prisma.bugActivity.count({ where: { field: 'priority' } })).toBe(2);
    // One single-recipient message per address: reporter and default assignee
    // per bug, never a joined multi-address list.
    const mails = getSentMails();
    expect(mails).toHaveLength(4);
    for (const mail of mails) expect(String(mail.to).split(',')).toHaveLength(1);
    expect(mails.map((m) => String(m.to)).sort()).toEqual(['a@x.io', 'a@x.io', 'r@x.io', 'r@x.io']);
  });

  it('moves all selected bugs with the same target taxonomy and target-product permission checks', async () => {
    const f = await editorFixture('mass-move');
    const target = await createTaxonomy('mass-target');
    await setControl(target.product.id, f.editors.id, { editBugs: true, entry: true });
    await createComponent(target.product.id, 'Unused');
    await createVersion(target.product.id, 'unused');

    const res = await mass(f.headers, [f.first.id, f.second.id], {
      productId: target.product.id,
      componentId: target.component.id,
      versionId: target.version.id,
    });

    expect(res.statusCode).toBe(200);
    expect(
      await prisma.bug.findMany({
        select: { productId: true, componentId: true, versionId: true },
      }),
    ).toEqual([
      {
        productId: target.product.id,
        componentId: target.component.id,
        versionId: target.version.id,
      },
      {
        productId: target.product.id,
        componentId: target.component.id,
        versionId: target.version.id,
      },
    ]);
  });

  it('rolls back the first bug, its comments, activity, and relations when the second transition is invalid and sends no mail', async () => {
    const f = await editorFixture('mass-atomic');
    await prisma.bug.update({
      where: { id: f.first.id },
      data: { status: 'RESOLVED', resolution: 'FIXED', priority: 'P2' },
    });
    await prisma.bug.update({ where: { id: f.second.id }, data: { status: 'CONFIRMED' } });
    await prisma.bugCc.create({ data: { bugId: f.first.id, email: 'keep-cc@x.io' } });
    await prisma.bugDependency.create({ data: { blockerId: f.first.id, blocksId: f.second.id } });

    const res = await mass(f.headers, [f.first.id, f.second.id], {
      status: 'REOPENED',
      comment: 'reopening both',
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: f.first.id } })).toMatchObject({
      status: 'RESOLVED',
      priority: 'P2',
    });
    expect(await prisma.bugComment.count()).toBe(0);
    expect(await prisma.bugActivity.count()).toBe(0);
    expect(await prisma.bugCc.count()).toBe(1);
    expect(await prisma.bugDependency.count()).toBe(1);
    expect(getSentMails()).toEqual([]);
  });
});

describe('mass request validation and token security', () => {
  it.each([
    [{ ids: [], patch: { priority: 'P1' } }, 'empty IDs'],
    [{ ids: [1], patch: { alias: 'not-allowed' } }, 'mass alias'],
    [{ ids: [1], patch: { duplicateOfId: 2 } }, 'mass duplicate target'],
    [{ ids: [1], patch: { priority: 1 } }, 'malformed patch'],
  ])('rejects %s without changing bugs', async (body, _label) => {
    const f = await editorFixture('mass-validation');
    const suppliedToken = await token(f.headers, [f.first.id]);

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug/mass-change',
      headers: f.headers,
      payload: { ...body, token: suppliedToken },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.first.id } })).priority).toBe('P3');
  });

  it('caps a selection at the maximum mass-change ids and rejects larger ones with a 400 envelope and no side effects', async () => {
    const f = await editorFixture('mass-cap');
    const idsUpTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

    // Boundary: exactly the cap is accepted, one over is rejected. The cap is a
    // schema-level 400 (not a token/5xx) so it fires before any read or write.
    const atCap = await token(f.headers, idsUpTo(100));
    expect(atCap).toEqual(expect.any(String));

    const over = idsUpTo(101);
    const overToken = await app.inject({
      method: 'POST',
      url: '/rest/bug/mass-change/token',
      headers: f.headers,
      payload: { ids: over },
    });
    expect(overToken.statusCode).toBe(400);
    expect(overToken.json()).toEqual({ error: true, code: 400, message: expect.any(String) });

    const overApply = await app.inject({
      method: 'POST',
      url: '/rest/bug/mass-change',
      headers: f.headers,
      payload: { ids: over, patch: { priority: 'P1' }, token: 'not-a-real-token' },
    });
    expect(overApply.statusCode).toBe(400);
    expect(overApply.json()).toEqual({ error: true, code: 400, message: expect.any(String) });

    // Rejected before any read/mutation: no bug changed, no activity, no mail.
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.first.id } })).priority).toBe('P3');
    expect(await prisma.bugActivity.count()).toBe(0);
    expect(getSentMails()).toEqual([]);
  });

  it('requires a token and rejects tampered and cross-user tokens', async () => {
    const f = await editorFixture('mass-token');
    const other = await createUser({ email: 'mass-other@x.io' });
    const { key } = await createApiKeyFor(other);
    const issued = await token(f.headers, [f.first.id]);

    const missing = await app.inject({
      method: 'POST',
      url: '/rest/bug/mass-change',
      headers: f.headers,
      payload: { ids: [f.first.id], patch: { priority: 'P1' } },
    });
    const tampered = await mass(f.headers, [f.first.id], { priority: 'P1' }, `${issued}x`);
    const crossUser = await mass(
      { authorization: `ApiKey ${key}` },
      [f.first.id],
      { priority: 'P1' },
      issued,
    );

    expect(missing.statusCode).toBe(403);
    expect(tampered.statusCode).toBe(403);
    expect(crossUser.statusCode).toBe(403);
    for (const res of [missing, tampered, crossUser]) {
      expect(res.json()).toEqual({
        error: true,
        code: 'invalid_token',
        message: 'invalid or expired form token',
      });
    }
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.first.id } })).priority).toBe('P3');
  });

  it('requires authentication for both mass routes', async () => {
    const tokenRes = await app.inject({
      method: 'POST',
      url: '/rest/bug/mass-change/token',
      payload: { ids: [1] },
    });
    const updateRes = await app.inject({
      method: 'POST',
      url: '/rest/bug/mass-change',
      payload: { ids: [1], patch: {}, token: 'x' },
    });

    expect(tokenRes.statusCode).toBe(401);
    expect(updateRes.statusCode).toBe(401);
  });
});

describe('mass change bugmail', () => {
  it('mails each recipient separately with a single To and the recipient’s own locale', async () => {
    const f = await editorFixture('mass-mail');
    const noUser = await createUser({ email: 'mass-no@x.io' });
    const enUser = await createUser({ email: 'mass-en@x.io' });
    // Unknown-recipient suppression: reporter and default assignee are
    // registered users as well.
    await createUser({ email: 'r@x.io' });
    await createUser({ email: 'a@x.io' });
    await prisma.user.update({ where: { id: noUser.id }, data: { locale: 'no' } });
    await prisma.bugCc.createMany({
      data: [
        { bugId: f.first.id, email: noUser.email },
        { bugId: f.first.id, email: enUser.email },
      ],
    });

    const res = await mass(f.headers, [f.first.id], { priority: 'P1' });

    expect(res.statusCode).toBe(200);
    const mails = getSentMails();
    // One single-recipient message per address: reporter, default assignee
    // and the two CCs.
    expect(mails).toHaveLength(4);
    for (const mail of mails) {
      // No joined recipient lists and no BCC: every address is isolated in
      // its own message.
      expect(mail.bcc).toBeUndefined();
      expect(
        String(mail.to)
          .split(',')
          .map((s) => s.trim()),
      ).toHaveLength(1);
    }
    // Each recipient's message is localized to their own locale.
    const byTo = (to: string) => mails.find((m) => String(m.to) === to);
    expect(byTo(noUser.email)?.subject).toBe(`[Feil ${f.first.id}] mass-mail first (endret)`);
    expect(byTo(enUser.email)?.subject).toBe(`[Bug ${f.first.id}] mass-mail first (changed)`);
  });
});

describe('per-bug mass authorization', () => {
  it('aborts the whole request when any selected bug is invisible', async () => {
    const f = await editorFixture('mass-hidden');
    const hiddenTaxonomy = await createTaxonomy('mass-hidden-product');
    const secret = await createGroupRow('mass-secret');
    await setControl(hiddenTaxonomy.product.id, secret.id, { memberControl: 'Mandatory' });
    const hidden = await insertBug(hiddenTaxonomy);

    const res = await mass(f.headers, [f.first.id, hidden.id], { priority: 'P1' });

    expect(res.statusCode).toBe(404);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.first.id } })).priority).toBe('P3');
    expect(getSentMails()).toEqual([]);
  });

  it('aborts when a selected product does not grant editbugs to the actor', async () => {
    const f = await editorFixture('mass-noneditable');
    const other = await createTaxonomy('mass-other-product');
    const second = await insertBug(other);

    const res = await mass(f.headers, [f.first.id, second.id], { priority: 'P1' });

    expect(res.statusCode).toBe(403);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: f.first.id } })).priority).toBe('P3');
  });

  it('aborts all selected bugs when the actor lacks time-tracking permission', async () => {
    const f = await editorFixture('mass-time');
    await setSystemParameter('timetrackinggroup', 'mass-timers');

    const res = await mass(f.headers, [f.first.id, f.second.id], { estimatedTime: 2 });

    expect(res.statusCode).toBe(403);
    expect(await prisma.bug.findMany({ select: { estimatedTime: true } })).toEqual([
      { estimatedTime: null },
      { estimatedTime: null },
    ]);
    expect(await prisma.bugActivity.count()).toBe(0);
  });
});
