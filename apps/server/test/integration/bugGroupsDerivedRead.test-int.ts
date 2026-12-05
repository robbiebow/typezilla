/**
 * M1 task 9b (tester, RED step): per-bug group visibility on derived read paths —
 * everything that surfaces bug data other than the direct bug read endpoints covered
 * by bugGroupsRead.test-int.ts.
 *
 * Contract for the builder:
 * - A `BugGroup` join (bug_id, group_id) restricts a bug to members of that group
 *   (Bugzilla "bug groups"), with the bug's own `Bug.reporter_accessible`
 *   (Bugzilla 5.2 per-bug column) granting the reporter access when true. The same
 *   restriction must apply to every derived surface:
 *   1. GET /rest/report (counts only visible bugs) and due whine search results
 *      (run as the whine/search owner — the scheduler's saved search is filtered).
 *   2. Bugmail recipient generation (a recipient who cannot see the bug gets no
 *      mail about it) and the /rest/v1 compat bug list/get endpoints.
 *   3. Related-bug listings — dependency listings, the duplicateOfId/dupe_of field
 *      and vote state — must not disclose restricted bug ids or summaries.
 *
 * NOTE: the fixtures set the per-bug accessibility flags on the Bug row and use
 * raw SQL for the BugGroup join to mirror the Bugzilla source shape.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { sendBugMail } from '../../src/notifications/bugmail';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
import { createWhine } from '../../src/repositories/whineRepository';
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

/**
 * One restricted bug (in a mandatory BugGroup, reporter_accessible=false) plus one
 * open bug in the same taxonomy, both status NEW with `marker` in the summary so
 * quicksearch/chart conditions can select exactly this pair.
 */
async function restrictedPairFixture(marker: string) {
  const taxonomy = await createTaxonomy(marker);
  const group = await createBugGroupRow(`bg9b-${marker}`, false);
  const member = await createUser();
  await addToGroup(member.id, group.id);
  const openBug = await insertBug(taxonomy, { summary: `${marker} open`, status: 'NEW' });
  const restrictedBug = await insertBug(taxonomy, {
    summary: `${marker} restricted`,
    status: 'NEW',
  });
  // Per-bug accessibility flag (Bugzilla 5.2 bugs.reporter_accessible), defaulting to
  // false for this fixture's restricted bug.
  await prisma.bug.update({ where: { id: restrictedBug.id }, data: { reporterAccessible: false } });
  await assignBugToGroup(restrictedBug.id, group.id);
  return { taxonomy, group, member, openBug, restrictedBug };
}

describe('GET /rest/report — per-bug group visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('excludes a restricted bug from the report of a viewer who is not a member', async () => {
    const { openBug, restrictedBug } = await restrictedPairFixture('bg9brp1');
    const outsider = await createUser();
    const login = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/report?groupBy=status&quicksearch=bg9brp1`,
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.total).toBe(1);
    expect(body.groups).toEqual([{ value: 'NEW', count: 1 }]);
    // sanity: the open bug is the counted one, the restricted one is not
    expect(body.total).not.toBe(2);
    expect(openBug.id).toBeTruthy();
    expect(restrictedBug.id).toBeTruthy();
  });

  it('includes the restricted bug in the report of a group member', async () => {
    const { member } = await restrictedPairFixture('bg9brp2');
    const login = await loginAs(app, member);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/report?groupBy=status&quicksearch=bg9brp2`,
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.total).toBe(2);
    expect(body.groups).toEqual([{ value: 'NEW', count: 2 }]);
  });
});

describe('due whine search results — per-bug group visibility', () => {
  beforeEach(() => {
    clearSentMails();
  });

  /** The captured transport is per-module-state; the scheduler is imported lazily. */
  const load = () => import('../../src/whine/scheduler');

  /**
   * Seeds a due daily@9 whine on a saved search selecting exactly `marker` in the
   * summary, owned by `whiner`. Returns the search name so mails can be told apart.
   */
  async function seedDueWhineOn(marker: string, whiner: { id: number; email: string }) {
    const searchName = `bg9b search ${marker}`;
    const chart = [[{ field: 'summary', operator: 'contains', value: marker }]] as never;
    const saved = await createSavedSearch(whiner.id, searchName, chart);
    await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [whiner.email],
      cadence: 'daily',
      hourUtc: 9,
    });
    return searchName;
  }

  /** Mails for the whine on `searchName` only (other schedules may also run in the tick). */
  const mailsFor = (searchName: string) =>
    getSentMails().filter((m) => String(m.subject).includes(searchName));

  it("a non-member whiner's due mail omits the restricted bug's id, summary and count", async () => {
    const { openBug, restrictedBug } = await restrictedPairFixture('bg9bw1');
    const outsider = await createUser();
    const searchName = await seedDueWhineOn('bg9bw1', outsider);

    // Monday 2026-03-02, 09:05 UTC: the daily@9 slot has passed, the whine is due.
    const { runDueWhines } = await load();
    await runDueWhines(new Date('2026-03-02T09:05:00.000Z'));

    const mails = mailsFor(searchName);
    expect(mails).toHaveLength(1);
    const text = String(mails[0].text);
    expect(text).toContain(`${openBug.id} | NEW`);
    expect(text).not.toContain(`${restrictedBug.id} |`);
    expect(text).not.toContain('bg9bw1 restricted');
    expect(String(mails[0].subject)).toBe(`[Whine] ${searchName} (1 bugs)`);
  });

  it("a member whiner's due mail includes the restricted bug", async () => {
    const { member, openBug, restrictedBug } = await restrictedPairFixture('bg9bw2');
    const searchName = await seedDueWhineOn('bg9bw2', member);

    // A later period than the non-member test's tick so that schedule cannot re-fire.
    const { runDueWhines } = await load();
    await runDueWhines(new Date('2026-03-04T09:05:00.000Z'));

    const mails = mailsFor(searchName);
    expect(mails).toHaveLength(1);
    const text = String(mails[0].text);
    expect(text).toContain(`${openBug.id} | NEW`);
    expect(text).toContain(`${restrictedBug.id} | NEW`);
    expect(text).toContain('bg9bw2 restricted');
    expect(String(mails[0].subject)).toBe(`[Whine] ${searchName} (2 bugs)`);
  });
});

describe('bugmail recipient generation — per-bug group visibility', () => {
  beforeEach(() => {
    clearSentMails();
  });

  it('excludes a non-member recipient and keeps a member recipient for a restricted bug', async () => {
    const taxonomy = await createTaxonomy('bg9bm1');
    const group = await createBugGroupRow('bg9bm1', false);
    const outsider = await createUser(); // the bug's reporter, not a group member
    const member = await createUser();
    await addToGroup(member.id, group.id); // the bug's assignee, a group member
    const actor = await createUser();
    const bug = await insertBug(taxonomy, {
      summary: 'bg9bm1 restricted',
      reporterEmail: outsider.email,
      assigneeEmail: member.email,
    });
    // Per-bug accessibility flag (Bugzilla 5.2): the reporter is not granted access.
    await prisma.bug.update({ where: { id: bug.id }, data: { reporterAccessible: false } });
    await assignBugToGroup(bug.id, group.id);

    await sendBugMail(
      bug.id,
      actor.email,
      [{ field: 'status', oldValue: 'UNCONFIRMED', newValue: 'NEW' }],
      'changed',
    );

    const tos = getSentMails().map((m) => String(m.to));
    expect(tos).toContain(member.email);
    expect(tos).not.toContain(outsider.email);
  });

  it('still notifies a member reporter for a restricted bug (no over-filtering)', async () => {
    const taxonomy = await createTaxonomy('bg9bm2');
    const group = await createBugGroupRow('bg9bm2', false);
    const memberReporter = await createUser();
    const actor = await createUser();
    await addToGroup(memberReporter.id, group.id);
    const bug = await insertBug(taxonomy, {
      summary: 'bg9bm2 restricted',
      reporterEmail: memberReporter.email,
    });
    await assignBugToGroup(bug.id, group.id);

    await sendBugMail(
      bug.id,
      actor.email,
      [{ field: 'status', oldValue: 'UNCONFIRMED', newValue: 'NEW' }],
      'changed',
    );

    const tos = getSentMails().map((m) => String(m.to));
    expect(tos).toContain(memberReporter.email);
  });
});

describe('/rest/v1 compat bug endpoints — per-bug group visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('GET /rest/v1/bug omits a restricted bug from the compat list', async () => {
    const { openBug, restrictedBug } = await restrictedPairFixture('bg9bc1');
    const outsider = await createUser();
    const login = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: '/rest/v1/bug?quicksearch=bg9bc1',
      headers: { cookie: login },
    });

    expect(res.statusCode).toBe(200);
    const ids: number[] = res.json().bugs.map((b: { id: number }) => b.id);
    expect(ids).toContain(openBug.id);
    expect(ids).not.toContain(restrictedBug.id);
  });

  it('GET /rest/v1/bug/:id returns 404 to a non-member and 200 to a member', async () => {
    const { restrictedBug, member } = await restrictedPairFixture('bg9bc2');
    const outsider = await createUser();

    const outsiderLogin = await loginAs(app, outsider);
    const outsiderRes = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${restrictedBug.id}`,
      headers: { cookie: outsiderLogin },
    });
    expect(outsiderRes.statusCode).toBe(404);

    const memberLogin = await loginAs(app, member);
    const memberRes = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${restrictedBug.id}`,
      headers: { cookie: memberLogin },
    });
    expect(memberRes.statusCode).toBe(200);
    expect(memberRes.json().bugs[0].id).toBe(restrictedBug.id);
  });
});

describe('dependency, duplicate and vote listings — per-bug group visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('GET /rest/bug/:id/dependency hides restricted bug ids from a non-member viewer of a visible bug', async () => {
    const { openBug, restrictedBug, member } = await restrictedPairFixture('bg9bd1');
    // The visible bug blocks the restricted bug.
    await prisma.bugDependency.create({
      data: { blockerId: openBug.id, blocksId: restrictedBug.id },
    });
    const outsider = await createUser();

    const outsiderLogin = await loginAs(app, outsider);
    const outsiderRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${openBug.id}/dependency`,
      headers: { cookie: outsiderLogin },
    });
    expect(outsiderRes.statusCode).toBe(200);
    expect(outsiderRes.json().blocks).not.toContain(restrictedBug.id);
    expect(outsiderRes.json().dependsOn).not.toContain(restrictedBug.id);

    const memberLogin = await loginAs(app, member);
    const memberRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${openBug.id}/dependency`,
      headers: { cookie: memberLogin },
    });
    expect(memberRes.statusCode).toBe(200);
    expect(memberRes.json().blocks).toContain(restrictedBug.id);
  });

  it('GET /rest/bug/:id does not leak a restricted duplicate target id to a non-member', async () => {
    const { openBug, restrictedBug, member } = await restrictedPairFixture('bg9bd2');
    await prisma.bug.update({
      where: { id: openBug.id },
      data: { duplicateOfId: restrictedBug.id },
    });
    const outsider = await createUser();

    const outsiderLogin = await loginAs(app, outsider);
    const outsiderRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${openBug.id}`,
      headers: { cookie: outsiderLogin },
    });
    expect(outsiderRes.statusCode).toBe(200);
    expect(outsiderRes.json().duplicateOfId ?? null).not.toBe(restrictedBug.id);

    // The compat layer's dupe_of field is masked the same way.
    const compatRes = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${openBug.id}`,
      headers: { cookie: outsiderLogin },
    });
    expect(compatRes.statusCode).toBe(200);
    expect(compatRes.json().bugs[0].dupe_of ?? null).not.toBe(restrictedBug.id);

    const memberLogin = await loginAs(app, member);
    const memberRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${openBug.id}`,
      headers: { cookie: memberLogin },
    });
    expect(memberRes.statusCode).toBe(200);
    expect(memberRes.json().duplicateOfId).toBe(restrictedBug.id);
  });

  it('GET /rest/bug/:id/vote returns 404 to a non-member and state to a member of a restricted bug', async () => {
    const { restrictedBug, member } = await restrictedPairFixture('bg9bd3');
    const outsider = await createUser();

    const outsiderLogin = await loginAs(app, outsider);
    const outsiderRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${restrictedBug.id}/vote`,
      headers: { cookie: outsiderLogin },
    });
    expect(outsiderRes.statusCode).toBe(404);

    const memberLogin = await loginAs(app, member);
    const memberRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${restrictedBug.id}/vote`,
      headers: { cookie: memberLogin },
    });
    expect(memberRes.statusCode).toBe(200);
    expect(memberRes.json().data).toEqual({ total: expect.any(Number), mine: expect.any(Number) });
  });
});
