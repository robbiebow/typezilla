/**
 * M3 gate: history-diff leak in `PUT /rest/v1/bug/:id` (RED step).
 *
 * The compat update derives its `changes` response by diffing the bug's
 * activity history before and after the write — every row with `id > maxBefore`
 * is returned. That diff was read with an UNDEFINED viewer (so `listActivity`
 * skips time redaction) and was not restricted to the caller, and it runs
 * outside the update's transaction. So an other-actor row committed inside the
 * diff window — in particular a `timetrackinggroup` member's time row — leaked
 * into the caller's response, even for a caller who is not a time-tracking
 * member.
 *
 * Regression: a concurrent other-actor time row committed while the caller's
 * update is in flight must not appear in the caller's `changes`. The response
 * contract (`{bugs:[{id,changes}]}`) is unchanged.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { runWithActor } from '../../src/middleware/actorContext';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Resolves once a matching activity row is committed; rejects on timeout. */
async function waitForActivity(where: Record<string, unknown>, timeoutMs = 10_000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const row = await prisma.bugActivity.findFirst({ where: where as never });
    if (row) return row;
    if (Date.now() > deadline) throw new Error(`timed out waiting for activity`);
    await sleep(1);
  }
}

describe('compat PUT /rest/v1/bug/:id history-diff privacy (M3 gate)', () => {
  it('does not leak a concurrent other-actor time row into the caller changes', async () => {
    // Time tracking is on; only `member` belongs to the configured group.
    await setSystemParameter('timetrackinggroup', 'timers');
    const timers = await createGroupRow('timers');
    const caller = await createUser({ email: 'caller@example.com' });
    const member = await createUser({ email: 'timer@example.com' });
    await addToGroup(member.id, timers.id);
    const t = await createTaxonomy('diffleak');
    // The reporter is the registered member so the update's bugmail does real
    // post-commit work (recipient resolution + composition), which is what keeps
    // the diff window open long enough for the concurrent row to land in it.
    const bug = await insertBug(t, { reporterEmail: member.email });

    const { key } = await createApiKeyFor(caller);
    const callerHeaders = { authorization: `ApiKey ${key}` };

    // Start the caller's update; the diff window opens at its `before` read.
    const pending = app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers: callerHeaders,
      payload: { summary: 'updated by caller' },
    });

    // The caller's own write commits at the back of the write half; the diff's
    // `after` read runs only after the post-commit hooks + bugmail finish.
    await waitForActivity({ bugId: bug.id, field: 'summary', actorEmail: caller.email });

    // A time-tracking member's row commits inside the still-open diff window.
    await prisma.bugActivity.create({
      data: {
        bugId: bug.id,
        actorEmail: member.email,
        field: 'estimatedTime',
        oldValue: null,
        newValue: '10.25',
      },
    });

    const res = await pending;
    expect(res.statusCode).toBe(200);
    const changes = res.json().bugs[0].changes as Record<string, unknown>;
    // Exactly the caller's own change is reported; no other-actor row leaks.
    expect(Object.keys(changes).sort()).toEqual(['summary']);
    expect(changes.summary).toEqual({ removed: 's', added: 'updated by caller' });
    expect(changes.estimated_time).toBeUndefined();
  });

  it('excludes a concurrent same-actor row with a different request id from changes', async () => {
    // Arrange: the caller and the concurrent writer share an acting identity.
    const caller = await createUser({ email: 'same-actor@example.com' });
    const t = await createTaxonomy('sameactordiff');
    const bug = await insertBug(t, { reporterEmail: caller.email });
    const { key } = await createApiKeyFor(caller);

    // Act: pause the real update in its post-commit diff window.
    const pending = app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers: { authorization: `ApiKey ${key}` },
      payload: { summary: 'updated by same actor' },
    });
    await waitForActivity({ bugId: bug.id, field: 'summary', actorEmail: caller.email });

    await runWithActor({ requestId: 'concurrent-same-actor-request' }, async () => {
      await prisma.bugActivity.create({
        data: {
          bugId: bug.id,
          actorEmail: caller.email,
          field: 'status',
          oldValue: 'NEW',
          newValue: 'RESOLVED',
        },
      });
    });

    const res = await pending;

    // Assert: only activity stamped with this request's id belongs in its diff.
    expect(res.statusCode).toBe(200);
    const payload = res.json();
    const changes = payload.bugs[0].changes as Record<string, unknown>;
    expect(changes).toEqual({ summary: { removed: 's', added: 'updated by same actor' } });
    expect(changes.status).toBeUndefined();
    expect(JSON.stringify(payload)).not.toContain('"requestId"');
  });

  it('excludes a concurrent same-actor legacy row without a request id from changes', async () => {
    // Arrange: the concurrent legacy row has the caller's identity but no request stamp.
    const caller = await createUser({ email: 'legacy-same-actor@example.com' });
    const t = await createTaxonomy('legacysameactordiff');
    const bug = await insertBug(t, { reporterEmail: caller.email });
    const { key } = await createApiKeyFor(caller);

    // Act: write the unstamped row while the real update is in its diff window.
    const pending = app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers: { authorization: `ApiKey ${key}` },
      payload: { summary: 'updated beside legacy activity' },
    });
    await waitForActivity({ bugId: bug.id, field: 'summary', actorEmail: caller.email });

    await prisma.bugActivity.create({
      data: {
        bugId: bug.id,
        actorEmail: caller.email,
        field: 'status',
        oldValue: 'NEW',
        newValue: 'RESOLVED',
        requestId: null,
      },
    });

    const res = await pending;

    // Assert: an unstamped legacy row cannot be attributed to this request.
    expect(res.statusCode).toBe(200);
    const payload = res.json();
    const changes = payload.bugs[0].changes as Record<string, unknown>;
    expect(changes).toEqual({
      summary: { removed: 's', added: 'updated beside legacy activity' },
    });
    expect(changes.status).toBeUndefined();
    expect(JSON.stringify(payload)).not.toContain('"requestId"');
  });

  it('includes the acting admin change when impersonating another user', async () => {
    // Arrange: authenticate an admin, then impersonate a different user.
    const admin = await createUser({ email: 'impersonating-admin@example.com' });
    const target = await createUser({ email: 'impersonated-user@example.com' });
    const adminGroup = await createGroupRow('admin');
    await addToGroup(admin.id, adminGroup.id);
    const t = await createTaxonomy('impersonationdiff');
    const bug = await insertBug(t, { reporterEmail: target.email });
    const adminCookie = await loginAs(app, admin);
    const impersonation = await app.inject({
      method: 'POST',
      url: '/auth/impersonate',
      headers: { cookie: adminCookie },
      payload: { email: target.email },
    });
    expect(impersonation.statusCode).toBe(200);
    const impersonationCookie = impersonation.cookies.find((cookie) => cookie.name === 'sid');
    expect(impersonationCookie).toBeDefined();

    // Act: update the bug through compat using the impersonation session.
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers: { cookie: `sid=${impersonationCookie!.value}` },
      payload: { summary: 'updated while impersonating' },
    });

    // Assert: the caller receives the change written under the acting admin identity.
    expect(res.statusCode).toBe(200);
    expect(res.json().bugs[0].changes).toEqual({
      summary: { removed: 's', added: 'updated while impersonating' },
    });
  });
});
