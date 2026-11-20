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
  setControl,
  type Taxonomy,
} from '../helpers/fixtures';

/**
 * M1 gate tester D (red step): setting and clearing bug groups through the API.
 *
 * Contract for the builder (`updateBug` / `updateBugBody` in
 * `src/repositories/bugRepository.ts` / `src/routes/rest.ts`):
 *
 *   - `PUT /rest/bug/:id` accepts `groups: string[]` (group names): the list is
 *     the bug's set of groups after the call — names present in the payload are
 *     added, names absent are removed. `groups: []` clears them all.
 *   - Authorization is the existing `canEditBug` product-group-control check
 *     (editBugs flag): an unauthorized caller gets 403, writes nothing, and
 *     leaves no activity rows.
 *   - Every membership change is recorded in BugActivity, field `bug_group`,
 *     with the old and new values stringified (`''` for empty, as keywords do).
 *   - Setting a group immediately enforces per-group visibility on the read
 *     path: non-members get 404, members see the bug (see bugGroupsRead).
 *   - An unknown group name is a 404 (no such group), with no writes.
 *
 * RED state: `updateBugBody` has no `groups` key and `updateBug` ignores it,
 * so these tests fail on the missing behavior. That failure IS the
 * specification; nothing here works around it.
 */

let app: ReturnType<typeof buildApp>;
let taxonomy: Taxonomy;
let editorCookie: string;
let editorEmail: string;
let bugId: number;
let coreGroupId: number;
const CORE = 'gate-core';

/** A product whose editBugs is limited to the `editors` group; the caller is a member. */
async function setup() {
  taxonomy = await createTaxonomy('ga');
  const editors = await createGroupRow('gate-editors');
  await setControl(taxonomy.product.id, editors.id, { editBugs: true });
  const editor = await createUser({ email: 'gate-editor@x.io' });
  await addToGroup(editor.id, editors.id);
  editorCookie = await loginAs(app, editor);
  editorEmail = editor.email;
  const core = await createGroupRow(CORE);
  coreGroupId = core.id;
  // The editor must be a member of the target group to add/remove it
  // (per-group authorization on bug-group changes).
  await addToGroup(editor.id, core.id);
  const bug = await insertBug(taxonomy, { summary: 'group admin target' });
  bugId = bug.id;
}

const putGroups = (groups: string[], cookie = editorCookie) =>
  app.inject({
    method: 'PUT',
    url: `/rest/bug/${bugId}`,
    headers: { cookie },
    payload: { groups },
  });

const groupNames = (id: number) =>
  prisma.bugGroup.findMany({ where: { bugId: id }, select: { groupId: true } });

const groupActivity = (id: number) =>
  prisma.bugActivity.findMany({
    where: { bugId: id, field: 'bug_group' },
    select: { actorEmail: true, oldValue: true, newValue: true },
    orderBy: { id: 'asc' },
  });

beforeEach(async () => {
  app = buildApp();
  await setup();
});

afterEach(async () => {
  await app.close();
});

describe('PUT /rest/bug/:id — setting bug groups', () => {
  it('adds the bug to the named group and records a bug_group activity row', async () => {
    const res = await putGroups([CORE]);
    expect(res.statusCode).toBe(200);

    expect(await groupNames(bugId)).toEqual([{ groupId: coreGroupId }]);
    expect(await groupActivity(bugId)).toEqual([
      { actorEmail: editorEmail, oldValue: '', newValue: CORE },
    ]);
  });

  it('rejects an unknown group name with 404 and writes neither membership nor activity', async () => {
    const before = await groupNames(bugId);
    const res = await putGroups(['no-such-group']);
    expect(res.statusCode).toBe(404);
    expect(await groupNames(bugId)).toEqual(before);
    expect(await groupActivity(bugId)).toEqual([]);
  });
});

describe('PUT /rest/bug/:id — clearing bug groups', () => {
  it('removes the membership and records the removal in bug_group activity', async () => {
    await putGroups([CORE]);

    const res = await putGroups([]);
    expect(res.statusCode).toBe(200);

    expect(await groupNames(bugId)).toEqual([]);
    expect(await groupActivity(bugId)).toEqual([
      { actorEmail: editorEmail, oldValue: '', newValue: CORE },
      { actorEmail: editorEmail, oldValue: CORE, newValue: '' },
    ]);
  });
});

describe('PUT /rest/bug/:id — authorization', () => {
  it('rejects a caller without editBugs rights with 403 and writes nothing', async () => {
    const outsider = await createUser({ email: 'gate-outsider@x.io' });
    const cookie = await loginAs(app, outsider);

    const res = await putGroups([CORE], cookie);
    expect(res.statusCode).toBe(403);
    expect(await groupNames(bugId)).toEqual([]);
    expect(await groupActivity(bugId)).toEqual([]);
  });
});

describe('PUT /rest/bug/:id — per-group visibility after the change', () => {
  it('hides the bug from a non-member (404) while a group member still sees it', async () => {
    const res = await putGroups([CORE]);
    expect(res.statusCode).toBe(200);

    const outsider = await createUser({ email: 'gate-reader@x.io' });
    const member = await createUser({ email: 'gate-member@x.io' });
    await addToGroup(member.id, coreGroupId);

    const outsiderCookie = await loginAs(app, outsider);
    const memberCookie = await loginAs(app, member);

    const denied = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugId}`,
      headers: { cookie: outsiderCookie },
    });
    expect(denied.statusCode).toBe(404);

    const allowed = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugId}`,
      headers: { cookie: memberCookie },
    });
    expect(allowed.statusCode).toBe(200);
  });
});
