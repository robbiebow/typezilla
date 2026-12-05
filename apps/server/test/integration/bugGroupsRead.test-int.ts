/**
 * M1 task 9a (tester, RED step): per-bug group visibility on read paths.
 *
 * Contract for the builder (schema + repositories + routes):
 * - A `BugGroup` join (bug_id, group_id) restricts a bug to members of that group,
 *   independently of product-group controls (Bugzilla "bug groups").
 * - `Bug.reporter_accessible` (boolean, default true; Bugzilla 5.2 per-bug column):
 *   when true, the bug's reporter may see the bug even without being a member of
 *   the restricted group.
 * - Applies uniformly to:
 *   1. GET /rest/bug/:id (404, existence not leaked) and GET /rest/bug (list omits).
 *   2. GET /rest/bug.csv (row omitted).
 *   3. GET /bug/:id/export.xml (404; and private comment text stays hidden to a
 *      reporter-only viewer granted access via the reporter override).
 *
 * NOTE: the fixtures set the per-bug accessibility flags on the Bug row and use
 * raw SQL for the BugGroup join to mirror the Bugzilla source shape.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
} from '../helpers/fixtures';

/**
 * Creates the restriction group. Accessibility now lives on the Bug row
 * (Bugzilla 5.2), so the group itself carries no global flags.
 */
async function createBugGroupRow(name: string, _reporterAccessible: boolean) {
  const group = await createGroupRow(name);
  return { id: group.id };
}

/** Assigns a bug to a group (the BugGroup join). Raw SQL: table is the builder's deliverable. */
function assignBugToGroup(bugId: number, groupId: number) {
  return prisma.$executeRaw`INSERT INTO BugGroup (bug_id, group_id) VALUES (${bugId}, ${groupId})`;
}

async function restrictedFixture(reporterAccessible: boolean, suffix: string) {
  const taxonomy = await createTaxonomy(suffix);
  const group = await createBugGroupRow(`bg-${suffix}`, reporterAccessible);
  const reporter = await createUser();
  const bug = await insertBug(taxonomy, {
    summary: `bg-${suffix} restricted`,
    reporterEmail: reporter.email,
  });
  // Per-bug accessibility flag (Bugzilla 5.2 bugs.reporter_accessible).
  await prisma.bug.update({ where: { id: bug.id }, data: { reporterAccessible } });
  await assignBugToGroup(bug.id, group.id);
  const openBug = await insertBug(taxonomy, { summary: `bg-${suffix} open` });
  return { taxonomy, group, reporter, bug, openBug };
}

describe('GET /rest/bug/:id and GET /rest/bug — per-bug group visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('GET /rest/bug/:id returns 404 to a non-member for a bug in a mandatory BugGroup', async () => {
    const { bug } = await restrictedFixture(false, 'rest1');
    const outsider = await createUser();
    const login = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(404);
  });

  it('GET /rest/bug list omits bugs whose BugGroup the requester is not a member of', async () => {
    const { bug, openBug } = await restrictedFixture(false, 'rest2');
    const outsider = await createUser();
    const login = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug',
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(200);
    const ids: number[] = res.json().bugs.map((b: { id: number }) => b.id);
    expect(ids).toContain(openBug.id);
    expect(ids).not.toContain(bug.id);
  });

  it("GET /rest/bug/:id returns 200 to a member of the bug's group", async () => {
    const { bug, group } = await restrictedFixture(false, 'rest3');
    const member = await createUser();
    await addToGroup(member.id, group.id);
    const login = await loginAs(app, member);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(bug.id);
  });

  it('reporter override: the reporter sees the restricted bug when reporter_accessible is true', async () => {
    const { bug, reporter } = await restrictedFixture(true, 'rest4');
    const login = await loginAs(app, reporter);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(bug.id);
  });

  it('reporter override: the reporter still gets 404 when reporter_accessible is false', async () => {
    const { bug, reporter } = await restrictedFixture(false, 'rest5');
    const login = await loginAs(app, reporter);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(404);
  });
});

describe('GET /rest/bug.csv — per-bug group visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('omits a restricted bug from the CSV body and includes it once the requester joins the group', async () => {
    const { bug, group, openBug } = await restrictedFixture(false, 'csv1');
    const viewer = await createUser();
    const login = await loginAs(app, viewer);

    const before = await app.inject({
      method: 'GET',
      url: '/rest/bug.csv?columns=id,summary',
      headers: { cookie: login },
    });
    expect(before.statusCode).toBe(200);
    expect(before.body).toContain(`${openBug.id},`);
    expect(before.body).not.toContain(`${bug.id},`);

    await addToGroup(viewer.id, group.id);
    const after = await app.inject({
      method: 'GET',
      url: '/rest/bug.csv?columns=id,summary',
      headers: { cookie: login },
    });
    expect(after.statusCode).toBe(200);
    expect(after.body).toContain(`${bug.id},`);
  });
});

describe('GET /bug/:id/export.xml — per-bug group visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('returns 404 to a non-member for a bug in a mandatory BugGroup', async () => {
    const { bug } = await restrictedFixture(false, 'xml1');
    const outsider = await createUser();
    const login = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(404);
  });

  it('returns 200 XML to a member, and hides private comment text from a reporter-only viewer using the reporter override', async () => {
    const { bug, group, reporter } = await restrictedFixture(true, 'xml2');
    await prisma.bugComment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'insider@x.io',
        text: 'CONFIDENTIAL bg private comment',
        isPrivate: true,
      },
    });
    const member = await createUser();
    await addToGroup(member.id, group.id);
    const memberLogin = await loginAs(app, member);

    const memberRes = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie: memberLogin },
    });
    expect(memberRes.statusCode).toBe(200);
    expect(memberRes.headers['content-type']).toBe('application/xml; charset=utf-8');
    expect(memberRes.body).toContain(`<bug_id>${bug.id}</bug_id>`);

    const reporterLogin = await loginAs(app, reporter);
    const reporterRes = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie: reporterLogin },
    });
    expect(reporterRes.statusCode).toBe(200);
    expect(reporterRes.body).toContain(`<bug_id>${bug.id}</bug_id>`);
    expect(reporterRes.body).not.toContain('CONFIDENTIAL bg private comment');
  });
});

describe('PUT /rest/bug/:id — per-bug group write visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('returns 404 to a non-member and leaves the restricted bug unchanged', async () => {
    const { bug } = await restrictedFixture(false, 'write1');
    const before = await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } });
    const outsider = await createUser();
    const login = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: { cookie: login },
      payload: { summary: 'rewritten by an outsider' },
    });

    expect(res.statusCode).toBe(404);
    const after = await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } });
    expect(after.summary).toBe(before.summary);
  });

  it('allows a member of the bug group to update the bug', async () => {
    const { bug, group } = await restrictedFixture(false, 'write2');
    const member = await createUser();
    await addToGroup(member.id, group.id);
    const login = await loginAs(app, member);

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: { cookie: login },
      payload: { summary: 'updated by a member' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().summary).toBe('updated by a member');
  });
});
