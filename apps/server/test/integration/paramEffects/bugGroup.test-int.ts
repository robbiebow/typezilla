/**
 * M2 task 23b — parameter-effect specifications for the BugChange, BugFields
 * and GroupSecurity panels (docs/parity/bugzilla-5.2-params.md, 27 parameters).
 *
 * One behavioral test per parameter. Each test sets the parameter through the
 * system parameter store (`setSystemParameter`) and then observes the
 * parameter's effect on bug change / field / group security behavior.
 *
 * These are RED specifications: none of these parameters is consulted by the
 * server today, so every test below fails because the behavior is missing.
 *
 * Conventions:
 * - Boolean parameters are stored as '1' / '0' (same convention as
 *   `allow_attachment_deletion` in attachmentSecurity.test-int.ts).
 * - REST calls authenticate with an API key (see other integration tests).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../../src/app';
import { prisma } from '../../../src/db';
import { WorkflowError } from '../../../src/errors';
import { createBug, updateBug } from '../../../src/repositories/bugRepository';
import { addComment } from '../../../src/repositories/commentRepository';
import { setSystemParameter } from '../../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  type Taxonomy,
  type TestUser,
} from '../../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const set = (name: string, value: string) => setSystemParameter(name, value);
const reload = (id: number) => prisma.bug.findUniqueOrThrow({ where: { id } });

function input(t: Taxonomy, extra: Record<string, unknown> = {}) {
  return {
    summary: 'S',
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    reporterEmail: 'r@x.io',
    ...extra,
  };
}

const milestone = (productId: number, name = 'M1') =>
  prisma.milestone.create({ data: { name, productId } });

/** A product with an editBugs group; the actor is an editor (matches bugLifecycle setup). */
async function editorSetup(suffix = 'e') {
  const t = await createTaxonomy(suffix);
  const editors = await createGroupRow('editors');
  await setControl(t.product.id, editors.id, { editBugs: true });
  const actor = await createUser({ email: `editor-${suffix}@x.io` });
  await addToGroup(actor.id, editors.id);
  const bug = await insertBug(t, { status: 'CONFIRMED' });
  return { t, actor, bug };
}

async function apiKeyHeaders(user: TestUser) {
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

async function adminUser() {
  const adminGroup = await createGroupRow('admin');
  const user = await createUser();
  await addToGroup(user.id, adminGroup.id);
  return user;
}

describe('BugChange panel parameters', () => {
  it('duplicate_or_move_bug_status: marking a bug DUPLICATE moves it to the configured status', async () => {
    await set('duplicate_or_move_bug_status', 'VERIFIED');
    const { t, actor, bug } = await editorSetup('dup');
    const target = await insertBug(t, { status: 'CONFIRMED' });

    await updateBug(
      bug.id,
      { resolution: 'DUPLICATE', duplicateOfId: target.id },
      actor.email,
      actor.id,
    );

    expect((await reload(bug.id)).status).toBe('VERIFIED');
  });

  it('letsubmitterchoosepriority=0: the submitter-chosen priority is replaced by the default', async () => {
    await set('letsubmitterchoosepriority', '0');
    const t = await createTaxonomy('prio');
    const reporter = await createUser();

    const bug = await createBug(input(t, { priority: 'P1' }), reporter.id);

    // The submitter's P1 is ignored; the default priority (P3) is used.
    expect((await reload(bug.id)).priority).toBe('P3');
  });

  it('letsubmitterchoosemilestone=0: the submitter-chosen milestone is not applied', async () => {
    await set('letsubmitterchoosemilestone', '0');
    const t = await createTaxonomy('ms');
    const m = await milestone(t.product.id);
    const reporter = await createUser();

    const bug = await createBug(input(t, { targetMilestoneId: m.id }), reporter.id);

    expect((await reload(bug.id)).targetMilestoneId).toBeNull();
  });

  it('musthavemilestoneonaccept=1: accepting a bug (CONFIRMED -> IN_PROGRESS) without a milestone is rejected', async () => {
    await set('musthavemilestoneonaccept', '1');
    const { actor, bug } = await editorSetup('acc');

    await expect(
      updateBug(bug.id, { status: 'IN_PROGRESS' }, actor.email, actor.id),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('commentonchange_resolution=1: changing the resolution without a comment is rejected', async () => {
    await set('commentonchange_resolution', '1');
    const { t, actor, bug } = await editorSetup('res');
    await prisma.bug.update({ where: { id: bug.id }, data: { status: 'IN_PROGRESS' } });

    await expect(
      updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, actor.email, actor.id),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('commentonduplicate=1: marking a bug DUPLICATE without a comment is rejected', async () => {
    await set('commentonduplicate', '1');
    const { t, actor, bug } = await editorSetup('dupc');
    const target = await insertBug(t, { status: 'CONFIRMED' });

    await expect(
      updateBug(
        bug.id,
        { status: 'RESOLVED', resolution: 'DUPLICATE', duplicateOfId: target.id },
        actor.email,
        actor.id,
      ),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('noresolveonopenblockers=1: resolving a bug with an open blocker is rejected', async () => {
    await set('noresolveonopenblockers', '1');
    const { t, actor, bug } = await editorSetup('blk');
    const blocker = await insertBug(t, { status: 'CONFIRMED' });
    await prisma.bugDependency.create({
      data: { blockerId: blocker.id, blocksId: bug.id },
    });

    await expect(
      updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, actor.email, actor.id),
    ).rejects.toBeInstanceOf(WorkflowError);
  });
});

describe('BugFields panel parameters', () => {
  it('useclassification=0: the product listing omits classification data', async () => {
    await set('useclassification', '0');
    await createTaxonomy('cls');
    const user = await createUser();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/product',
      headers: await apiKeyHeaders(user),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.length).toBeGreaterThan(0);
    for (const product of res.json().data) {
      expect(product).not.toHaveProperty('classificationId');
    }
  });

  it('usetargetmilestone=0: a target milestone supplied at creation is not persisted', async () => {
    await set('usetargetmilestone', '0');
    const t = await createTaxonomy('tm');
    const m = await milestone(t.product.id);

    const bug = await createBug(input(t, { targetMilestoneId: m.id }));

    expect((await reload(bug.id)).targetMilestoneId).toBeNull();
  });

  it('useqacontact=0: a QA contact supplied at creation is not persisted', async () => {
    await set('useqacontact', '0');
    const t = await createTaxonomy('qa');

    const bug = await createBug(input(t, { qaContactEmail: 'qa@x.io' }));

    expect((await reload(bug.id)).qaContactEmail).toBeNull();
  });

  it('usestatuswhiteboard=0: a whiteboard supplied on update is ignored', async () => {
    await set('usestatuswhiteboard', '0');
    const { actor, bug } = await editorSetup('wb');

    await updateBug(bug.id, { whiteboard: '[sec]' }, actor.email, actor.id);

    expect((await reload(bug.id)).whiteboard).toBeNull();
  });

  it('use_see_also=1: a see-also URL supplied at creation is persisted and returned', async () => {
    await set('use_see_also', '1');
    const t = await createTaxonomy('see');
    const user = await createUser();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: await apiKeyHeaders(user),
      payload: input(t, { seeAlso: ['https://example.com/bug/1'] }),
    });

    expect(res.statusCode).toBe(201);
    expect(res.json().seeAlso).toEqual(['https://example.com/bug/1']);
  });

  it('defaultpriority: a bug created without a priority gets the configured default', async () => {
    await set('defaultpriority', 'P1');
    const t = await createTaxonomy('dp');

    const bug = await createBug(input(t));

    expect((await reload(bug.id)).priority).toBe('P1');
  });

  it('defaultseverity: a bug created without a severity gets the configured default', async () => {
    await set('defaultseverity', 'blocker');
    const t = await createTaxonomy('ds');

    const bug = await createBug(input(t));

    expect((await reload(bug.id)).severity).toBe('blocker');
  });

  it('defaultplatform: a bug created without a platform gets the configured default', async () => {
    await set('defaultplatform', 'All');
    const t = await createTaxonomy('dpl');

    const bug = await createBug(input(t));

    expect((await reload(bug.id)).hardware).toBe('All');
  });

  it('defaultopsys: a bug created without an operating system gets the configured default', async () => {
    await set('defaultopsys', 'All');
    const t = await createTaxonomy('dos');

    const bug = await createBug(input(t));

    expect((await reload(bug.id)).os).toBe('All');
  });

  it('collapsed_comment_tags: a comment tagged with a configured tag is reported as collapsed', async () => {
    await set('collapsed_comment_tags', 'obsolete, spam');
    const t = await createTaxonomy('cct');
    const bug = await insertBug(t);
    const tagger = await createUser();
    const taggers = await createGroupRow('taggers');
    await addToGroup(tagger.id, taggers.id);
    await set('comment_taggers_group', 'taggers');
    const comment = await addComment(bug.id, tagger.email, 'spammy');

    const tagRes = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}/comment/${comment.id}`,
      headers: await apiKeyHeaders(tagger),
      payload: { tags: ['spam'] },
    });
    expect(tagRes.statusCode).toBe(200);

    const listRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/comment`,
      headers: await apiKeyHeaders(tagger),
    });
    expect(listRes.statusCode).toBe(200);
    const tagged = listRes
      .json()
      .comments.find((c: { id: number }) => c.id === comment.id);
    expect(tagged.collapsed).toBe(true);
  });
});

describe('GroupSecurity panel parameters', () => {
  it('makeproductgroups=1: creating a product auto-creates a group named after it', async () => {
    await set('makeproductgroups', '1');
    const admin = await adminUser();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers: await apiKeyHeaders(admin),
      payload: { name: 'AutoGroupProduct' },
    });
    expect(res.statusCode).toBe(201);

    expect(
      await prisma.group.findUnique({ where: { name: 'AutoGroupProduct' } }),
    ).not.toBeNull();
  });

  it('chartgroup: a user outside the configured group cannot run reports', async () => {
    await set('chartgroup', 'charters');
    await createGroupRow('charters');
    const user = await createUser();
    const t = await createTaxonomy('cg');
    await insertBug(t, { summary: 'chart row', status: 'NEW' });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/report?groupBy=status&chart=${encodeURIComponent(
        JSON.stringify([[{ field: 'summary', operator: 'equals', value: 'chart row' }]]),
      )}`,
      headers: await apiKeyHeaders(user),
    });

    expect(res.statusCode).toBe(403);
  });

  it('insidergroup: a member of the configured group may mark a comment private', async () => {
    await set('insidergroup', 'secret-insiders');
    const t = await createTaxonomy('ins');
    const bug = await insertBug(t);
    const insiders = await createGroupRow('secret-insiders');
    const user = await createUser();
    await addToGroup(user.id, insiders.id);
    const comment = await addComment(bug.id, user.email, 'text');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}/comment/${comment.id}`,
      headers: await apiKeyHeaders(user),
      payload: { isPrivate: true },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().isPrivate).toBe(true);
  });

  it('timetrackinggroup: a member of the configured group sees time-tracking fields on a bug', async () => {
    await set('timetrackinggroup', 'timers');
    const timers = await createGroupRow('timers');
    const user = await createUser();
    await addToGroup(user.id, timers.id);
    const t = await createTaxonomy('tt');
    const bug = await insertBug(t);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: await apiKeyHeaders(user),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveProperty('estimatedTime');
  });

  it('querysharegroup: a user outside the configured group cannot share a saved search', async () => {
    await set('querysharegroup', 'sharers');
    await createGroupRow('sharers');
    const user = await createUser();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/saved-search',
      headers: await apiKeyHeaders(user),
      payload: {
        name: 'shared search',
        chart: [[{ field: 'status', operator: 'equals', value: 'NEW' }]],
        isShared: true,
      },
    });

    expect(res.statusCode).toBe(403);
  });

  it('comment_taggers_group: a member of the configured group can tag a comment', async () => {
    await set('comment_taggers_group', 'taggers');
    const taggers = await createGroupRow('taggers');
    const user = await createUser();
    await addToGroup(user.id, taggers.id);
    const t = await createTaxonomy('ctg');
    const bug = await insertBug(t);
    const comment = await addComment(bug.id, user.email, 'text');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}/comment/${comment.id}`,
      headers: await apiKeyHeaders(user),
      payload: { tags: ['spam'] },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().tags).toEqual(['spam']);
  });

  it('debug_group: a member of the configured group receives debug information on errors', async () => {
    await set('debug_group', 'debuggers');
    const debuggers = await createGroupRow('debuggers');
    const user = await createUser();
    await addToGroup(user.id, debuggers.id);

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug/999999999',
      headers: await apiKeyHeaders(user),
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toHaveProperty('debug');
  });

  it('usevisibilitygroups=1: a group whose visibility is restricted is hidden from non-members', async () => {
    await set('usevisibilitygroups', '1');
    const viewers = await createGroupRow('viewers');
    const hidden = await createGroupRow('hidden-group');
    const admin = await adminUser();

    // Admin restricts `hidden-group` so only members of `viewers` can see it.
    const restrictRes = await app.inject({
      method: 'PUT',
      url: `/groups/${hidden.id}/visibility`,
      headers: await apiKeyHeaders(admin),
      payload: { visibleToGroupId: viewers.id },
    });
    expect(restrictRes.statusCode).toBe(200);

    const t = await createTaxonomy('vis');
    const editor = await createUser();
    const editors = await createGroupRow('editors-vis');
    await setControl(t.product.id, editors.id, { editBugs: true });
    await addToGroup(editor.id, editors.id);

    // A non-viewer cannot reference the hidden group on a bug update.
    await expect(
      updateBug(
        (await insertBug(t, { status: 'CONFIRMED' })).id,
        { groups: ['hidden-group'] },
        editor.email,
        editor.id,
      ),
    ).rejects.toThrow();
  });

  it('strict_isolation=1: a user restricted to one product cannot see bugs in another product', async () => {
    await set('strict_isolation', '1');
    const restricted = await createGroupRow('restricted');
    const t1 = await createTaxonomy('iso1');
    await setControl(t1.product.id, restricted.id, { memberControl: 'Mandatory' });
    const user = await createUser();
    await addToGroup(user.id, restricted.id);

    // A second, fully open product with a bug.
    const t2 = await createTaxonomy('iso2');
    const bug = await insertBug(t2);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: await apiKeyHeaders(user),
    });

    expect(res.statusCode).toBe(404);
  });

  it('or_groups=1: membership in one of a bug\'s groups is enough to see it', async () => {
    await set('or_groups', '1');
    const groupA = await createGroupRow('or-a');
    const groupB = await createGroupRow('or-b');
    const t = await createTaxonomy('or');
    const bug = await insertBug(t);
    await prisma.bugGroup.createMany({
      data: [
        { bugId: bug.id, groupId: groupA.id },
        { bugId: bug.id, groupId: groupB.id },
      ],
    });

    const user = await createUser();
    await addToGroup(user.id, groupA.id);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: await apiKeyHeaders(user),
    });

    expect(res.statusCode).toBe(200);
  });
});
