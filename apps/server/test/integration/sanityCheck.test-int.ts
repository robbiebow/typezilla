/**
 * M2 task 39 (pv3-019). RED integration specifications for Bugzilla 5.2 sanity
 * check parity (`sanitycheck.cgi` + `sanitycheck.pl`). Contract for the builder
 * (task 40, files `src/sanity/*`, `src/routes/features/sanityCheck.ts`):
 *
 * Checker `apps/server/src/sanity/checker.ts`:
 * - `runSanityChecks(): Promise<SanityProblem[]>` — read-only, no side effects; `[]`
 *   when the database is healthy. `SanityProblem = { check: string; message: string;
 *   count?: number; bugIds?: number[]; repair: string | null }` (bugIds ascending).
 * - Checks (Bugzilla 5.2 sanitycheck.cgi cross-checks and BugChecks, mapped to the
 *   Typezilla schema):
 *   - `bug_reference_integrity`: rows in BugComment, BugCc, BugActivity and BugGroup
 *     whose bugId no longer exists in Bug (possible after non-FK-safe deletes/imports);
 *     one problem aggregating the orphaned row count, `repair:
 *     'remove_invalid_bug_references'`.
 *   - `invalid_status`: bugs whose `status` is not an active `FieldValue` of field
 *     'status'; `bugIds` lists them.
 *   - `duplicate_resolution_mismatch`: bugs with resolution 'DUPLICATE' but no
 *     duplicateOfId, or a duplicateOfId but a resolution other than 'DUPLICATE'.
 *   - `everconfirmed_mismatch`: status 'UNCONFIRMED' with everconfirmed true, or a
 *     non-terminal status other than 'UNCONFIRMED' with everconfirmed false; `repair:
 *     'repair_everconfirmed'`.
 *   - `missing_group_control_map`: bugs in a group (BugGroup) whose product has no
 *     ProductGroupControl row for that group; `repair:
 *     'createmissinggroupcontrolmapentries'`.
 *
 * Repairs `apps/server/src/sanity/repairs.ts`:
 * - `runSanityRepair(action: string): Promise<number>` — returns the number of
 *   rows repaired; idempotent (a second run returns 0). Unknown action ->
 *   ValidationError. Actions (Bugzilla repair params):
 *   - `remove_invalid_bug_references`: deletes the orphaned BugComment/BugCc/
 *     BugActivity/BugGroup rows.
 *   - `repair_everconfirmed`: UNCONFIRMED bugs -> everconfirmed false; non-terminal
 *     non-UNCONFIRMED bugs -> everconfirmed true.
 *   - `createmissinggroupcontrolmapentries`: inserts the missing ProductGroupControl
 *     rows with memberControl 'Shown' and otherControl 'NA' (Bugzilla inserts
 *     CONTROLMAPSHOWN/CONTROLMAPNA).
 *
 * Scheduled mail `apps/server/src/sanity/scheduledMail.ts` (sanitycheck.pl parity):
 * - `sendScheduledSanityCheckMail(recipientEmail: string): Promise<void>` — runs the
 *   checks; when problems exist sends exactly one mail through the notifications
 *   transport (`getTransport().sendMail({ to, subject, text })`) with a subject matching
 *   /sanity check/i and a text body naming each problem's `check` id and bug ids; sends
 *   nothing when the checks pass.
 *
 * Routes `apps/server/src/routes/features/sanityCheck.ts` (default-exported Fastify
 * plugin, hidden from OpenAPI; admin = member of the `admin` group, matching the other
 * admin routes where Bugzilla requires editcomponents):
 * - `GET /rest/sanity-check` -> 200 `{ data: SanityProblem[], total }`; 401 when
 *   unauthenticated, 403 for a non-admin.
 * - `POST /rest/sanity-check/repair` body `{ action }` -> 200 `{ action, repaired }`;
 *   401 unauthenticated, 403 non-admin, 400 unknown action or invalid body. Errors use
 *   the standard `{ error: true, code, message }` envelope.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createConnection } from 'mysql2/promise';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ValidationError } from '../../src/errors';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { startMysqlOnceForWorker } from '../helpers/db';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  clearSentMails();
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

// The sanity modules are task 40's to build; dynamic imports keep this file
// collectable so each test fails on the missing behavior, not on module resolution.
const loadChecker = () => import(/* @vite-ignore */ '../../src/sanity/checker');
const loadRepairs = () => import(/* @vite-ignore */ '../../src/sanity/repairs');
const loadScheduledMail = () => import(/* @vite-ignore */ '../../src/sanity/scheduledMail');

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authed(admin: boolean) {
  const user = await createUser();
  if (admin) {
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(user.id, group.id);
  }
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

/** Seeds the value list the healthy-path tests rely on (Bugzilla's seeded statuses). */
function seedStatusValues() {
  return Promise.all(
    (
      [
        ['UNCONFIRMED', false],
        ['NEW', false],
        ['ASSIGNED', false],
        ['RESOLVED', true],
      ] as const
    ).map(([value, isTerminal]) =>
      prisma.fieldValue.create({ data: { field: 'status', value, isTerminal } }),
    ),
  );
}

let taxonomySeq = 0;

async function makeBug(overrides: Parameters<typeof insertBug>[1] = {}) {
  return insertBug(await createTaxonomy(String(++taxonomySeq)), overrides);
}

/**
 * Deletes a Bug row while leaving its child rows in place, the way a non-FK-safe
 * delete or an import can: disables FOREIGN_KEY_CHECKS on a dedicated mysql2 session
 * (Prisma's pool cannot guarantee the SET lands on the DELETE's connection).
 */
async function deleteBugIgnoringFks(bugId: number) {
  const { port, username, schema } = await startMysqlOnceForWorker();
  const conn = await createConnection({
    host: '127.0.0.1',
    port,
    user: username,
    password: '',
    database: schema,
  });
  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query('DELETE FROM `Bug` WHERE id = ?', [bugId]);
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  } finally {
    await conn.end();
  }
}

/** A bug plus one orphaned comment, cc, activity row and group link each. */
async function makeOrphanedBug() {
  const taxonomy = await createTaxonomy();
  const bug = await insertBug(taxonomy);
  const group = await createGroupRow(`g${bug.id}`);
  await prisma.bugComment.create({
    data: { bugId: bug.id, authorEmail: 'a@x.io', text: 'orphaned comment' },
  });
  await prisma.bugCc.create({ data: { bugId: bug.id, email: 'cc@x.io' } });
  await prisma.bugActivity.create({
    data: { bugId: bug.id, actorEmail: 'a@x.io', field: 'status' },
  });
  await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: group.id } });
  await deleteBugIgnoringFks(bug.id);
  return bug;
}

describe('sanity check: checks and reporting (task 39)', () => {
  it('reports no problems for a healthy database', async () => {
    await seedStatusValues();
    await makeBug();

    const { runSanityChecks } = await loadChecker();
    await expect(runSanityChecks()).resolves.toEqual([]);
  });

  it('reports rows that reference a deleted bug, with the repair action', async () => {
    await seedStatusValues();
    const bug = await makeOrphanedBug();

    const { runSanityChecks } = await loadChecker();
    const problems = await runSanityChecks();

    const problem = problems.find((p: { check: string }) => p.check === 'bug_reference_integrity');
    expect(problem).toMatchObject({
      check: 'bug_reference_integrity',
      count: 4,
      repair: 'remove_invalid_bug_references',
    });
    expect(problem?.bugIds).toContain(bug.id);
  });

  it('reports a bug whose status is not in the status value list', async () => {
    await seedStatusValues();
    const bug = await makeBug({ status: 'NOT_A_REAL_STATUS' });

    const { runSanityChecks } = await loadChecker();
    const problems = await runSanityChecks();

    expect(problems.find((p: { check: string }) => p.check === 'invalid_status')).toMatchObject({
      check: 'invalid_status',
      bugIds: [bug.id],
    });
  });

  it('reports duplicate/resolution mismatches in both directions', async () => {
    await seedStatusValues();
    const target = await makeBug();
    const dupWithoutTarget = await makeBug({ status: 'RESOLVED', resolution: 'DUPLICATE' });
    const linkedWithoutDup = await makeBug({ status: 'RESOLVED', resolution: 'FIXED' });
    await prisma.bug.update({
      where: { id: linkedWithoutDup.id },
      data: { duplicateOfId: target.id },
    });

    const { runSanityChecks } = await loadChecker();
    const problems = await runSanityChecks();

    expect(
      problems.find((p: { check: string }) => p.check === 'duplicate_resolution_mismatch'),
    ).toMatchObject({
      check: 'duplicate_resolution_mismatch',
      bugIds: [dupWithoutTarget.id, linkedWithoutDup.id],
    });
  });

  it('reports a bug group whose product has no group control map entry', async () => {
    await seedStatusValues();
    const taxonomy = await createTaxonomy();
    const bug = await insertBug(taxonomy);
    const group = await createGroupRow(`g${bug.id}`);
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: group.id } });

    const { runSanityChecks } = await loadChecker();
    const problems = await runSanityChecks();

    expect(
      problems.find((p: { check: string }) => p.check === 'missing_group_control_map'),
    ).toMatchObject({
      check: 'missing_group_control_map',
      bugIds: [bug.id],
      repair: 'createmissinggroupcontrolmapentries',
    });
  });

  it('GET /rest/sanity-check returns the report to an admin and rejects others', async () => {
    await seedStatusValues();
    await makeBug({ status: 'NOT_A_REAL_STATUS' });

    const ok = await app.inject({
      method: 'GET',
      url: '/rest/sanity-check',
      headers: await authed(true),
    });
    expect(ok.statusCode).toBe(200);
    const body = ok.json();
    expect(body.total).toBe(body.data.length);
    expect(body.data.map((p: { check: string }) => p.check)).toContain('invalid_status');

    const forbidden = await app.inject({
      method: 'GET',
      url: '/rest/sanity-check',
      headers: await authed(false),
    });
    expect(forbidden.statusCode).toBe(403);
    expect(forbidden.json()).toEqual(envelope(403));

    const anonymous = await app.inject({ method: 'GET', url: '/rest/sanity-check' });
    expect(anonymous.statusCode).toBe(401);
  });
});

describe('sanity check: repair actions (task 39)', () => {
  it('remove_invalid_bug_references deletes the orphaned rows and is idempotent', async () => {
    await seedStatusValues();
    await makeOrphanedBug();

    const { runSanityRepair } = await loadRepairs();
    await expect(runSanityRepair('remove_invalid_bug_references')).resolves.toBe(4);
    await expect(runSanityRepair('remove_invalid_bug_references')).resolves.toBe(0);

    expect(await prisma.bugComment.count()).toBe(0);
    expect(await prisma.bugCc.count()).toBe(0);
    expect(await prisma.bugActivity.count()).toBe(0);
    expect(await prisma.bugGroup.count()).toBe(0);

    const { runSanityChecks } = await loadChecker();
    await expect(runSanityChecks()).resolves.toEqual([]);
  });

  it('repair_everconfirmed realigns everconfirmed with the bug status', async () => {
    await seedStatusValues();
    const unconfirmed = await makeBug();
    await prisma.bug.update({ where: { id: unconfirmed.id }, data: { everconfirmed: true } });
    const confirmed = await makeBug({ status: 'NEW' }); // default everconfirmed = false

    const { runSanityRepair } = await loadRepairs();
    await expect(runSanityRepair('repair_everconfirmed')).resolves.toBe(2);

    expect(await prisma.bug.findUniqueOrThrow({ where: { id: unconfirmed.id } })).toMatchObject({
      everconfirmed: false,
    });
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: confirmed.id } })).toMatchObject({
      everconfirmed: true,
    });
    await expect(runSanityRepair('repair_everconfirmed')).resolves.toBe(0);
  });

  it('createmissinggroupcontrolmapentries creates the missing control rows', async () => {
    await seedStatusValues();
    const taxonomy = await createTaxonomy();
    const bug = await insertBug(taxonomy);
    const group = await createGroupRow(`g${bug.id}`);
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: group.id } });

    const { runSanityRepair } = await loadRepairs();
    await expect(runSanityRepair('createmissinggroupcontrolmapentries')).resolves.toBe(1);
    await expect(runSanityRepair('createmissinggroupcontrolmapentries')).resolves.toBe(0);

    // Bugzilla inserts SHOWN/NA for the generated entries.
    expect(
      await prisma.productGroupControl.findUnique({
        where: { productId_groupId: { productId: taxonomy.product.id, groupId: group.id } },
      }),
    ).toMatchObject({ memberControl: 'Shown', otherControl: 'NA' });
  });

  it('rejects an unknown repair action with ValidationError', async () => {
    const { runSanityRepair } = await loadRepairs();
    await expect(runSanityRepair('no_such_repair')).rejects.toBeInstanceOf(ValidationError);
  });

  it('POST /rest/sanity-check/repair runs a repair for an admin and rejects others', async () => {
    await seedStatusValues();
    await makeBug();
    await prisma.bug.updateMany({ data: { everconfirmed: true } }); // UNCONFIRMED + everconfirmed = mismatch

    const ok = await app.inject({
      method: 'POST',
      url: '/rest/sanity-check/repair',
      headers: await authed(true),
      payload: { action: 'repair_everconfirmed' },
    });
    expect(ok.statusCode).toBe(200);
    expect(ok.json()).toEqual({ action: 'repair_everconfirmed', repaired: 1 });

    const forbidden = await app.inject({
      method: 'POST',
      url: '/rest/sanity-check/repair',
      headers: await authed(false),
      payload: { action: 'repair_everconfirmed' },
    });
    expect(forbidden.statusCode).toBe(403);
    expect(forbidden.json()).toEqual(envelope(403));

    const unknown = await app.inject({
      method: 'POST',
      url: '/rest/sanity-check/repair',
      headers: await authed(true),
      payload: { action: 'no_such_repair' },
    });
    expect(unknown.statusCode).toBe(400);
    expect(unknown.json()).toEqual(envelope(400));
  });
});

describe('sanity check: scheduled mail (task 39)', () => {
  it('mails the report to the recipient when problems exist', async () => {
    await seedStatusValues();
    const bug = await makeBug({ status: 'NOT_A_REAL_STATUS' });
    const recipient = await createUser();

    const { sendScheduledSanityCheckMail } = await loadScheduledMail();
    await sendScheduledSanityCheckMail(recipient.email);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(recipient.email);
    expect(String(mails[0].subject)).toMatch(/sanity check/i);
    const text = String(mails[0].text);
    expect(text).toContain('invalid_status');
    expect(text).toContain(String(bug.id));
  });

  it('sends no mail when the checks pass', async () => {
    await seedStatusValues();
    await makeBug();

    const { sendScheduledSanityCheckMail } = await loadScheduledMail();
    await sendScheduledSanityCheckMail('admin@x.io');

    expect(getSentMails()).toEqual([]);
  });
});
