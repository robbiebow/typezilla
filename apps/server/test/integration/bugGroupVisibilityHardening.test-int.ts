/**
 * M1 security gate, tester C (RED step): per-bug group-visibility hardening
 * on every read path.
 *
 * Contract for the builder (schema + repositories + routes):
 *
 * - `reporter_accessible` and `cclist_accessible` are per-Bug columns
 *   (Bugzilla 5.2 `bugs.reporter_accessible` / `bugs.cclist_accessible`),
 *   both NOT NULL DEFAULT 1 (true). They are NOT Group-level global flags:
 *   a Group row with its accessibility flags set must never grant or deny
 *   access by itself.
 * - A bug restricted by a BugGroup is visible to:
 *     - members of the group (always), or
 *     - its reporter when the bug's reporter_accessible is true, or
 *     - a CC'd user when the bug's cclist_accessible is true,
 *   and a user who is both reporter and CC'd is granted when EITHER flag is
 *   true (the overrides OR together).
 * - All three read paths apply identical per-bug semantics:
 *     1. GET /rest/bug/:id (404 when blocked; existence not leaked),
 *     2. GET /rest/bug (list omits blocked bugs),
 *     3. GET /rest/bug.csv (row omitted).
 *
 * NOTE (schema is the builder's job): the fixtures below set the per-bug
 * flags through raw SQL because the Bug columns do not exist yet in
 * prisma/schema.prisma. When the columns are missing the update is a no-op
 * and the assertions surface the missing behavior — that failure IS the
 * specified RED and is not worked around here.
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

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

/** Sets the per-bug accessibility flags (schema builder's deliverable). */
async function setBugAccessFlags(
  bugId: number,
  flags: { reporterAccessible: boolean; cclistAccessible: boolean },
) {
  try {
    await prisma.$executeRaw`UPDATE Bug SET reporter_accessible = ${flags.reporterAccessible ? 1 : 0}, cclist_accessible = ${flags.cclistAccessible ? 1 : 0} WHERE id = ${bugId}`;
  } catch {
    // Columns missing — the assertions below carry the RED.
  }
}

/**
 * A restricted bug (one BugGroup), its reporter, and an open bug in the same
 * product. The Group's own accessibility flags stay at their defaults so any
 * access granted must come from the Bug row.
 */
async function restrictedFixture(
  suffix: string,
  flags?: { reporterAccessible: boolean; cclistAccessible: boolean },
) {
  const taxonomy = await createTaxonomy(suffix);
  // Distinct quicksearch markers so list/CSV queries isolate exactly one bug.
  const marker = `m1cz${suffix}`;
  const openMarker = `m1co${suffix}`;
  const group = await createGroupRow(`m1c-${suffix}`);
  const reporter = await createUser();
  const bug = await insertBug(taxonomy, {
    summary: `${marker}restricted`,
    reporterEmail: reporter.email,
  });
  await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: group.id } });
  if (flags) await setBugAccessFlags(bug.id, flags);
  const openBug = await insertBug(taxonomy, { summary: `${openMarker}open` });
  return { taxonomy, group, reporter, bug, openBug, marker, openMarker };
}

const listIds = async (marker: string, cookie: string) => {
  const res = await app.inject({
    method: 'GET',
    url: `/rest/bug?quicksearch=${marker}&columns=id`,
    headers: { cookie },
  });
  expect(res.statusCode).toBe(200);
  return res.json().bugs.map((b: { id: number }) => b.id);
};

const csvRows = async (marker: string, cookie: string) => {
  const res = await app.inject({
    method: 'GET',
    url: `/rest/bug.csv?quicksearch=${marker}&columns=id`,
    headers: { cookie },
  });
  expect(res.statusCode).toBe(200);
  return res.body
    .split('\r\n')
    .slice(1)
    .filter((l: string) => l !== '');
};

const detailStatus = async (bugId: number, cookie: string) =>
  (await app.inject({ method: 'GET', url: `/rest/bug/${bugId}`, headers: { cookie } })).statusCode;

async function login(user: { email: string; password: string }) {
  return loginAs(app, user);
}

// ---------------------------------------------------------------------------
// 1. Per-bug columns (Bugzilla 5.2), not Group flags
// ---------------------------------------------------------------------------

describe('per-bug reporter_accessible / cclist_accessible columns', () => {
  it('default to true: the reporter sees a restricted bug with no explicit flags', async () => {
    const { bug, reporter } = await restrictedFixture('default');
    const cookie = await login(reporter);

    expect(await detailStatus(bug.id, cookie)).toBe(200);
  });

  it('block the reporter when both per-bug flags are false', async () => {
    const { bug, reporter } = await restrictedFixture('locked', {
      reporterAccessible: false,
      cclistAccessible: false,
    });
    const cookie = await login(reporter);

    expect(await detailStatus(bug.id, cookie)).toBe(404);
  });

  it('grant the reporter when only reporter_accessible is true', async () => {
    const { bug, reporter } = await restrictedFixture('repflag', {
      reporterAccessible: true,
      cclistAccessible: false,
    });
    const cookie = await login(reporter);

    expect(await detailStatus(bug.id, cookie)).toBe(200);
  });

  it('Group-level accessibility flags do not grant access when the per-bug flags are false', async () => {
    const { bug, group, reporter } = await restrictedFixture('groupflag', {
      reporterAccessible: false,
      cclistAccessible: false,
    });
    // Group-level accessibility flags were removed from the schema (they now live
    // on the Bug row); attempt the legacy global flags anyway — even if a Group
    // flag could be set, it must not grant access when the per-bug flags are false.
    try {
      await prisma.$executeRaw`UPDATE \`Group\` SET reporter_accessible = 1, cc_accessible = 1 WHERE id = ${group.id}`;
    } catch {
      // Group-level accessibility columns no longer exist — per-bug flags are authoritative.
    }
    const cookie = await login(reporter);

    expect(await detailStatus(bug.id, cookie)).toBe(404);
  });

  it('a group member sees the restricted bug regardless of the per-bug flags', async () => {
    const { bug, group } = await restrictedFixture('member', {
      reporterAccessible: false,
      cclistAccessible: false,
    });
    const member = await createUser();
    await addToGroup(member.id, group.id);
    const cookie = await login(member);

    expect(await detailStatus(bug.id, cookie)).toBe(200);
  });
});

// ---------------------------------------------------------------------------
// 2. List, CSV and detail use identical per-bug semantics
// ---------------------------------------------------------------------------

describe('list, CSV and detail share per-bug visibility semantics', () => {
  it('all three paths hide a restricted bug whose per-bug flags are false', async () => {
    const { bug, openBug, marker, openMarker, reporter } = await restrictedFixture('paths-locked', {
      reporterAccessible: false,
      cclistAccessible: false,
    });
    const cookie = await login(reporter);

    expect(await detailStatus(bug.id, cookie)).toBe(404);
    expect(await listIds(marker, cookie)).toEqual([]);
    expect(await csvRows(marker, cookie)).toEqual([]);
    // Positive control: the same viewer sees the unrestricted bug everywhere.
    expect(await detailStatus(openBug.id, cookie)).toBe(200);
    expect(await listIds(openMarker, cookie)).toEqual([openBug.id]);
    expect(await csvRows(openMarker, cookie)).toEqual([String(openBug.id)]);
  });

  it('all three paths show the restricted bug when reporter_accessible is true', async () => {
    const { bug, marker, reporter } = await restrictedFixture('paths-repflag', {
      reporterAccessible: true,
      cclistAccessible: false,
    });
    const cookie = await login(reporter);

    expect(await detailStatus(bug.id, cookie)).toBe(200);
    expect(await listIds(marker, cookie)).toEqual([bug.id]);
    expect(await csvRows(marker, cookie)).toEqual([String(bug.id)]);
  });

  it('all three paths show the restricted bug to the CC list when cclist_accessible is true', async () => {
    const { bug, marker, reporter } = await restrictedFixture('paths-ccflag', {
      reporterAccessible: false,
      cclistAccessible: true,
    });
    const ccUser = await createUser();
    await prisma.bugCc.create({ data: { bugId: bug.id, email: ccUser.email } });
    const cookie = await login(ccUser);

    expect(await detailStatus(bug.id, cookie)).toBe(200);
    expect(await listIds(marker, cookie)).toEqual([bug.id]);
    expect(await csvRows(marker, cookie)).toEqual([String(bug.id)]);
  });

  it('the reporter and CC overrides OR together on every path for a user holding both roles', async () => {
    const { bug, marker, reporter } = await restrictedFixture('paths-or', {
      reporterAccessible: false,
      cclistAccessible: true,
    });
    // The reporter is also on the CC list: either flag alone grants access.
    await prisma.bugCc.create({ data: { bugId: bug.id, email: reporter.email } });
    const cookie = await login(reporter);

    expect(await detailStatus(bug.id, cookie)).toBe(200);
    expect(await listIds(marker, cookie)).toEqual([bug.id]);
    expect(await csvRows(marker, cookie)).toEqual([String(bug.id)]);
  });

  it('all three paths show a restricted bug to a group member', async () => {
    const { bug, group, marker } = await restrictedFixture('paths-member', {
      reporterAccessible: false,
      cclistAccessible: false,
    });
    const member = await createUser();
    await addToGroup(member.id, group.id);
    const cookie = await login(member);

    expect(await detailStatus(bug.id, cookie)).toBe(200);
    expect(await listIds(marker, cookie)).toEqual([bug.id]);
    expect(await csvRows(marker, cookie)).toEqual([String(bug.id)]);
  });
});
