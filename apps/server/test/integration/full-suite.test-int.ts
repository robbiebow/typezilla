/**
 * Gate test for milestone M1 (task 21): the seed, bug repository and comment
 * repository compose end-to-end against the migrated schema.
 * Contract: see bugRepository.test-int.ts and commentRepository.test-int.ts.
 */
import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { runSeed } from '../../src/db/seed';
import { createBug, listActivity, updateBug } from '../../src/repositories/bugRepository';
import { listComments } from '../../src/repositories/commentRepository';

describe('M1 end-to-end: seed, create, comment, update, audit (task 21)', () => {
  it('composes the seeded taxonomy with the bug and comment repositories and the audit trail', async () => {
    await runSeed();
    const product = await prisma.product.findFirstOrThrow({ where: { name: 'TestProduct' } });
    const component = await prisma.component.findFirstOrThrow({
      where: { name: 'TestComponent', productId: product.id },
    });
    const version = await prisma.version.findFirstOrThrow({
      where: { name: 'unspecified', productId: product.id },
    });

    const bug = await createBug({
      summary: 'End-to-end bug',
      description: 'It broke',
      productId: product.id,
      componentId: component.id,
      versionId: version.id,
      reporterEmail: 'reporter@x.io',
    });
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'dev@x.io', text: 'Looking into it' },
    });
    await updateBug(bug.id, { summary: 'End-to-end bug (renamed)', priority: 'P1' }, 'dev@x.io');

    const created = await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } });
    const { comments, total } = await listComments(bug.id);
    const activity = await listActivity(bug.id);

    expect(created).toMatchObject({
      status: 'UNCONFIRMED',
      summary: 'End-to-end bug (renamed)',
      priority: 'P1',
    });
    expect(comments.map((c) => c.text)).toEqual(['It broke', 'Looking into it']);
    expect(total).toBe(2);
    expect(activity.map((a) => [a.actorEmail, a.field, a.oldValue, a.newValue]).sort()).toEqual([
      ['dev@x.io', 'priority', 'P3', 'P1'],
      ['dev@x.io', 'summary', 'End-to-end bug', 'End-to-end bug (renamed)'],
    ]);
  });
});

describe('M2 end-to-end: register, activate, login, api key, group, revoke, logout (task 15)', () => {
  it('completes the whole identity flow in sequence', async () => {
    const app = buildApp();
    const creds = { email: 'e2e@x.io', password: 'password123' };

    const registered = await app.inject({ method: 'POST', url: '/auth/register', payload: creds });
    expect(registered.statusCode).toBe(201);
    const { userId, activationToken } = registered.json();

    const activated = await app.inject({
      method: 'POST',
      url: '/auth/activate',
      payload: { token: activationToken },
    });
    expect(activated.statusCode).toBe(200);

    const login = await app.inject({ method: 'POST', url: '/auth/login', payload: creds });
    expect(login.statusCode).toBe(200);
    const sid = login.cookies.find((c) => c.name === 'sid')?.value;
    const cookie = `sid=${sid}`;

    const keyRes = await app.inject({
      method: 'POST',
      url: '/auth/api-keys',
      headers: { cookie },
      payload: { name: 'e2e' },
    });
    expect(keyRes.statusCode).toBe(201);
    const { id: keyId, key } = keyRes.json();

    const apiKeyHeaders = { authorization: `ApiKey ${key}` };
    const groupRes = await app.inject({
      method: 'POST',
      url: '/groups',
      headers: apiKeyHeaders,
      payload: { name: 'e2e-group' },
    });
    expect(groupRes.statusCode).toBe(201);
    const groupId = groupRes.json().id;

    // M2: managing group membership requires an admin or bless membership;
    // give the e2e user an admin group membership.
    const adminGroup =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await prisma.group.create({ data: { name: 'admin' } }));
    await prisma.groupMember.create({ data: { userId, groupId: adminGroup.id } });

    const member = await app.inject({
      method: 'POST',
      url: `/groups/${groupId}/members`,
      headers: { cookie },
      payload: { userId },
    });
    expect(member.statusCode).toBe(201);

    const revoked = await app.inject({
      method: 'DELETE',
      url: `/auth/api-keys/${keyId}`,
      headers: { cookie },
    });
    expect(revoked.statusCode).toBe(204);
    const afterRevoke = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: apiKeyHeaders,
    });
    expect(afterRevoke.statusCode).toBe(401);

    const logout = await app.inject({ method: 'POST', url: '/auth/logout', headers: { cookie } });
    expect(logout.statusCode).toBe(204);
    const afterLogout = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie } });
    expect(afterLogout.statusCode).toBe(401);
    await app.close();
  });
});
