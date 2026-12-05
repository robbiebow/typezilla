import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { updateBug } from '../../src/repositories/bugRepository';
import { createCustomField } from '../../src/repositories/customFieldRepository';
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
  type Taxonomy,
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

type MoveFixture = Awaited<ReturnType<typeof moveFixture>>;

async function moveFixture(suffix: string) {
  const source = await createTaxonomy(`${suffix}-source`);
  const target = await createTaxonomy(`${suffix}-target`);
  const editors = await createGroupRow(`${suffix}-editors`);
  await setControl(source.product.id, editors.id, { editBugs: true, entry: true });
  await setControl(target.product.id, editors.id, { editBugs: true, entry: true });
  const actor = await createUser({ email: `${suffix}-actor@x.io` });
  await addToGroup(actor.id, editors.id);
  const { key } = await createApiKeyFor(actor);
  const bug = await insertBug(source, {
    summary: `${suffix} original summary`,
    reporterEmail: `${suffix}-reporter@x.io`,
  });
  return {
    source,
    target,
    actor,
    bug,
    editors,
    headers: { authorization: `ApiKey ${key}` },
    move: {
      productId: target.product.id,
      componentId: target.component.id,
      versionId: target.version.id,
    },
  };
}

async function putBug(
  fixture: Pick<MoveFixture, 'bug' | 'headers'>,
  payload: Record<string, unknown>,
) {
  return app.inject({
    method: 'PUT',
    url: `/rest/bug/${fixture.bug.id}`,
    headers: fixture.headers,
    payload,
  });
}

async function taxonomyActivity(bugId: number) {
  return prisma.bugActivity.findMany({
    where: { bugId, field: { in: ['productId', 'componentId', 'versionId'] } },
    select: { field: true, oldValue: true, newValue: true },
    orderBy: { id: 'asc' },
  });
}

async function comments(bugId: number) {
  return prisma.bugComment.findMany({
    where: { bugId },
    select: { authorEmail: true, text: true, isPrivate: true },
    orderBy: { id: 'asc' },
  });
}

async function groupNames(bugId: number) {
  const rows = await prisma.bugGroup.findMany({
    where: { bugId },
    include: { group: { select: { name: true } } },
    orderBy: { group: { name: 'asc' } },
  });
  return rows.map((row) => row.group.name);
}

async function duplicateFixture(suffix: string) {
  const fixture = await moveFixture(suffix);
  const reporter = await createUser({ email: fixture.bug.reporterEmail });
  const targetBug = await insertBug(fixture.source, {
    summary: `${suffix} duplicate target`,
    reporterEmail: `${suffix}-target-reporter@x.io`,
  });
  return { ...fixture, reporter, targetBug };
}

function duplicatePayload(targetId: number, comment = 'closing as a duplicate') {
  return { resolution: 'DUPLICATE', duplicateOfId: targetId, comment };
}

describe('native taxonomy updates and atomic validation', () => {
  it('moves a bug to a coherent target tuple and writes exactly three taxonomy activity rows', async () => {
    const fixture = await moveFixture('move-ok');

    const res = await putBug(fixture, fixture.move);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject(fixture.move);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject(
      fixture.move,
    );
    expect(await taxonomyActivity(fixture.bug.id)).toEqual([
      {
        field: 'productId',
        oldValue: fixture.source.product.name,
        newValue: fixture.target.product.name,
      },
      {
        field: 'componentId',
        oldValue: fixture.source.component.name,
        newValue: fixture.target.component.name,
      },
      {
        field: 'versionId',
        oldValue: fixture.source.version.name,
        newValue: fixture.target.version.name,
      },
    ]);
  });

  it('records move history as human-readable names, matching the imported Bugzilla 5.2 history', async () => {
    const fixture = await moveFixture('move-names');

    const res = await putBug(fixture, fixture.move);

    expect(res.statusCode).toBe(200);
    // Bugzilla 5.2 bugs_activity stores the names; the importer keeps them
    // verbatim (field product/component/version -> productId/componentId/
    // versionId). Native moves must record the same name values.
    expect(await taxonomyActivity(fixture.bug.id)).toEqual([
      {
        field: 'productId',
        oldValue: fixture.source.product.name,
        newValue: fixture.target.product.name,
      },
      {
        field: 'componentId',
        oldValue: fixture.source.component.name,
        newValue: fixture.target.component.name,
      },
      {
        field: 'versionId',
        oldValue: fixture.source.version.name,
        newValue: fixture.target.version.name,
      },
    ]);
  });

  it('treats repeated taxonomy IDs as a no-op with no additional activity or mail', async () => {
    const fixture = await moveFixture('move-noop');

    const initial = await putBug(fixture, fixture.move);
    expect(initial.statusCode).toBe(200);
    expect(initial.json()).toMatchObject(fixture.move);
    const activityBefore = await prisma.bugActivity.count({ where: { bugId: fixture.bug.id } });
    clearSentMails();

    const res = await putBug(fixture, fixture.move);

    expect(res.statusCode).toBe(200);
    expect(await prisma.bugActivity.count({ where: { bugId: fixture.bug.id } })).toBe(
      activityBefore,
    );
    expect(getSentMails()).toEqual([]);
  });

  it('documents productId, componentId, versionId, and comment in the native PUT schema', async () => {
    const res = await app.inject({ method: 'GET', url: '/documentation/json' });

    expect(res.statusCode).toBe(200);
    const properties =
      res.json().paths['/rest/bug/{id}'].put.requestBody.content['application/json'].schema
        .properties;
    expect(properties).toMatchObject({
      productId: { type: 'integer' },
      componentId: { type: 'integer' },
      versionId: { type: 'integer' },
      comment: { type: 'string' },
    });
  });

  it('edits component and version within the source product without target-product permission', async () => {
    const fixture = await moveFixture('same-product');
    const component = await createComponent(fixture.source.product.id, 'Second component');
    const version = await createVersion(fixture.source.product.id, '2.0');
    const targetOnlyEditors = await createGroupRow('same-product-target-only');
    await prisma.productGroupControl.update({
      where: {
        productId_groupId: { productId: fixture.target.product.id, groupId: fixture.editors.id },
      },
      data: { editBugs: false, entry: false },
    });
    await setControl(fixture.target.product.id, targetOnlyEditors.id, {
      editBugs: true,
      entry: true,
    });

    const res = await putBug(fixture, { componentId: component.id, versionId: version.id });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      productId: fixture.source.product.id,
      componentId: component.id,
      versionId: version.id,
    });
  });

  it.each([
    ['a missing product', (f: MoveFixture) => ({ ...f.move, productId: 999_999 })],
    ['a missing component', (f: MoveFixture) => ({ ...f.move, componentId: 999_999 })],
    [
      'a foreign component',
      (f: MoveFixture) => ({ ...f.move, componentId: f.source.component.id }),
    ],
    ['a missing version', (f: MoveFixture) => ({ ...f.move, versionId: 999_999 })],
    ['a foreign version', (f: MoveFixture) => ({ ...f.move, versionId: f.source.version.id })],
  ])('returns 400 for %s in the effective tuple and writes nothing', async (_label, payload) => {
    const fixture = await moveFixture(`invalid-${_label.replaceAll(' ', '-')}`);

    const res = await putBug(fixture, payload(fixture));

    expect(res.statusCode).toBe(400);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject({
      productId: fixture.source.product.id,
      componentId: fixture.source.component.id,
      versionId: fixture.source.version.id,
    });
    expect(await prisma.bugActivity.count({ where: { bugId: fixture.bug.id } })).toBe(0);
    expect(getSentMails()).toEqual([]);
  });

  it('rejects a retained source-only milestone and rolls back every simultaneous mutation', async () => {
    const fixture = await moveFixture('source-milestone');
    const milestone = await prisma.milestone.create({
      data: { productId: fixture.source.product.id, name: 'Source only' },
    });
    await prisma.bug.update({
      where: { id: fixture.bug.id },
      data: { targetMilestoneId: milestone.id },
    });
    const cc = await prisma.bugCc.create({
      data: { bugId: fixture.bug.id, email: 'existing-cc@x.io' },
    });

    const res = await putBug(fixture, {
      ...fixture.move,
      summary: 'must roll back',
      comment: 'must not be stored',
    });

    expect(res.statusCode).toBe(400);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject({
      productId: fixture.source.product.id,
      componentId: fixture.source.component.id,
      versionId: fixture.source.version.id,
      targetMilestoneId: milestone.id,
      summary: 'source-milestone original summary',
    });
    expect(await comments(fixture.bug.id)).toEqual([]);
    expect(await prisma.bugActivity.count({ where: { bugId: fixture.bug.id } })).toBe(0);
    expect(await prisma.bugCc.findMany({ where: { bugId: fixture.bug.id } })).toEqual([cc]);
    expect(await groupNames(fixture.bug.id)).toEqual([]);
    expect(getSentMails()).toEqual([]);
  });

  it('rejects explicit groups in the same request as a product move', async () => {
    const fixture = await moveFixture('move-groups-conflict');

    const res = await putBug(fixture, { ...fixture.move, groups: [] });

    expect(res.statusCode).toBe(400);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject({
      productId: fixture.source.product.id,
    });
    expect(await prisma.bugActivity.count({ where: { bugId: fixture.bug.id } })).toBe(0);
  });
});

describe('move authorization and automatic group reconciliation', () => {
  it('returns 403 without target product visibility and leaves the move uncommitted', async () => {
    const fixture = await moveFixture('target-invisible');
    const secret = await createGroupRow('target-invisible-secret');
    await setControl(fixture.target.product.id, secret.id, { memberControl: 'Mandatory' });

    const res = await putBug(fixture, { ...fixture.move, summary: 'must roll back' });

    expect(res.statusCode).toBe(403);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject({
      productId: fixture.source.product.id,
      summary: 'target-invisible original summary',
    });
    expect(await prisma.bugActivity.count()).toBe(0);
    expect(getSentMails()).toEqual([]);
  });

  it('returns 403 without target entry permission and leaves the move uncommitted', async () => {
    const fixture = await moveFixture('target-entry-denied');
    // The actor's editors group loses target entry, so the actor is in no
    // target entry group once the dedicated entrants group (actor not a
    // member) is added.
    await prisma.productGroupControl.update({
      where: {
        productId_groupId: { productId: fixture.target.product.id, groupId: fixture.editors.id },
      },
      data: { entry: false },
    });
    const entrants = await createGroupRow('target-entry-entrants');
    await setControl(fixture.target.product.id, entrants.id, { entry: true });

    const res = await putBug(fixture, fixture.move);

    expect(res.statusCode).toBe(403);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).productId).toBe(
      fixture.source.product.id,
    );
    expect(await prisma.bugActivity.count()).toBe(0);
  });

  it('allows a move when the actor is in one of several target entry groups, matching createBug', async () => {
    const fixture = await moveFixture('target-entry-parity');
    const secondEntrants = await createGroupRow('target-entry-parity-second');
    await setControl(fixture.target.product.id, secondEntrants.id, { entry: true });

    const res = await putBug(fixture, fixture.move);

    expect(res.statusCode).toBe(200);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).productId).toBe(
      fixture.target.product.id,
    );
  });

  it('returns 403 without target edit permission and leaves the move uncommitted', async () => {
    const fixture = await moveFixture('target-edit-denied');
    const targetEditors = await createGroupRow('target-edit-only');
    await prisma.productGroupControl.update({
      where: {
        productId_groupId: { productId: fixture.target.product.id, groupId: fixture.editors.id },
      },
      data: { editBugs: false },
    });
    await setControl(fixture.target.product.id, targetEditors.id, { editBugs: true });

    const res = await putBug(fixture, fixture.move);

    expect(res.statusCode).toBe(403);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).productId).toBe(
      fixture.source.product.id,
    );
    expect(await prisma.bugActivity.count()).toBe(0);
  });

  it('drops source-only groups, retains target-valid groups, adds mandatory groups, and records one sorted diff', async () => {
    const fixture = await moveFixture('move-revalidate');
    const sourceOnly = await createGroupRow('move-source-only');
    const retained = await createGroupRow('move-retained');
    const mandatory = await createGroupRow('move-target-mandatory');
    for (const group of [sourceOnly, retained, mandatory])
      await addToGroup(fixture.actor.id, group.id);
    await setControl(fixture.source.product.id, sourceOnly.id, { memberControl: 'Open' });
    await setControl(fixture.source.product.id, retained.id, { memberControl: 'Open' });
    await setControl(fixture.target.product.id, retained.id, { memberControl: 'Open' });
    await setControl(fixture.target.product.id, mandatory.id, { memberControl: 'Mandatory' });
    await prisma.bugGroup.createMany({
      data: [
        { bugId: fixture.bug.id, groupId: sourceOnly.id },
        { bugId: fixture.bug.id, groupId: retained.id },
      ],
    });

    const res = await putBug(fixture, fixture.move);

    expect(res.statusCode).toBe(200);
    expect(await groupNames(fixture.bug.id)).toEqual(['move-retained', 'move-target-mandatory']);
    expect(
      await prisma.bugActivity.findMany({
        where: { bugId: fixture.bug.id, field: 'bug_group' },
        select: { oldValue: true, newValue: true },
      }),
    ).toEqual([
      {
        oldValue: 'move-retained,move-source-only',
        newValue: 'move-retained,move-target-mandatory',
      },
    ]);
  });

  it('leaves every group join untouched when a move is rejected', async () => {
    const fixture = await moveFixture('rejected-groups');
    const sourceOnly = await createGroupRow('rejected-source-group');
    await prisma.bugGroup.create({ data: { bugId: fixture.bug.id, groupId: sourceOnly.id } });
    const targetEditors = await createGroupRow('rejected-target-editors');
    await prisma.productGroupControl.update({
      where: {
        productId_groupId: { productId: fixture.target.product.id, groupId: fixture.editors.id },
      },
      data: { editBugs: false },
    });
    await setControl(fixture.target.product.id, targetEditors.id, { editBugs: true });

    const res = await putBug(fixture, fixture.move);

    // The source bug is restricted to a group the mover is not in, so the write
    // fails closed at the visibility gate with 404 (no existence leak) before the
    // target-product authorization check. The invariant under test is unchanged:
    // a rejected move writes no group joins and no activity.
    expect(res.statusCode).toBe(404);
    expect(await groupNames(fixture.bug.id)).toEqual(['rejected-source-group']);
    expect(await prisma.bugActivity.count({ where: { bugId: fixture.bug.id } })).toBe(0);
  });

  it('mails old and new component recipients once and includes the taxonomy diff', async () => {
    const fixture = await moveFixture('move-mail');
    await prisma.component.update({
      where: { id: fixture.source.component.id },
      data: { defaultAssignee: 'old-component-owner@x.io' },
    });
    await prisma.component.update({
      where: { id: fixture.target.component.id },
      data: { defaultAssignee: 'new-component-owner@x.io' },
    });
    await prisma.componentCc.createMany({
      data: [
        { componentId: fixture.source.component.id, email: 'shared-component-cc@x.io' },
        { componentId: fixture.source.component.id, email: 'old-component-cc@x.io' },
        { componentId: fixture.target.component.id, email: 'SHARED-component-cc@X.IO' },
        { componentId: fixture.target.component.id, email: 'new-component-cc@x.io' },
      ],
    });
    // Unknown-recipient suppression: every address expected below must be a
    // registered user (the shared CC is one user; lookups are case-insensitive).
    for (const email of [
      'old-component-owner@x.io',
      'new-component-owner@x.io',
      'old-component-cc@x.io',
      'new-component-cc@x.io',
      'shared-component-cc@x.io',
    ]) {
      await createUser({ email });
    }

    const res = await putBug(fixture, fixture.move);

    expect(res.statusCode).toBe(200);
    const mail = getSentMails();
    const recipients = mail.map((message) => String(message.to).toLowerCase());
    for (const email of [
      'old-component-owner@x.io',
      'new-component-owner@x.io',
      'old-component-cc@x.io',
      'new-component-cc@x.io',
      'shared-component-cc@x.io',
    ]) {
      expect(recipients.filter((recipient) => recipient === email)).toHaveLength(1);
    }
    expect(
      mail.some((message) =>
        String(message.text).includes(
          `componentId: ${fixture.source.component.name} → ${fixture.target.component.name}`,
        ),
      ),
    ).toBe(true);
  });
});

describe('duplicate side effects, target safety, and close guards', () => {
  it('auto-closes with separate supplied and marker comments, eligible reporter CC, history, and source/target mail', async () => {
    await setSystemParameter('commentonduplicate', '1');
    await setSystemParameter('duplicate_or_move_bug_status', 'RESOLVED');
    const fixture = await duplicateFixture('duplicate-full');

    const res = await putBug(fixture, duplicatePayload(fixture.targetBug.id));

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: 'RESOLVED', resolution: 'DUPLICATE' });
    expect(await comments(fixture.bug.id)).toEqual([
      { authorEmail: fixture.actor.email, text: 'closing as a duplicate', isPrivate: false },
      {
        authorEmail: fixture.actor.email,
        text: `*** This bug has been marked as a duplicate of bug ${fixture.targetBug.id} ***`,
        isPrivate: false,
      },
    ]);
    expect(await comments(fixture.targetBug.id)).toEqual([
      {
        authorEmail: fixture.actor.email,
        text: `*** Bug ${fixture.bug.id} has been marked as a duplicate of this bug. ***`,
        isPrivate: false,
      },
    ]);
    expect(
      await prisma.bugCc.findMany({
        where: { bugId: fixture.targetBug.id },
        select: { email: true },
      }),
    ).toEqual([{ email: fixture.reporter.email }]);
    expect(
      await prisma.bugActivity.findMany({
        where: { bugId: fixture.targetBug.id },
        select: { field: true, oldValue: true, newValue: true },
      }),
    ).toEqual([{ field: 'cc', oldValue: null, newValue: fixture.reporter.email }]);
    expect(
      (
        await prisma.bugActivity.findMany({
          where: { bugId: fixture.bug.id },
          select: { field: true },
        })
      )
        .map((row) => row.field)
        .sort(),
    ).toEqual(['duplicateOfId', 'resolution', 'status']);
    const mail = getSentMails();
    expect(
      mail.some(
        (message) =>
          String(message.subject).includes(`[Bug ${fixture.bug.id}]`) &&
          String(message.subject).includes('(changed)'),
      ),
    ).toBe(true);
    expect(
      mail.some(
        (message) =>
          String(message.subject).includes(`[Bug ${fixture.targetBug.id}]`) &&
          String(message.subject).includes('(comment)'),
      ),
    ).toBe(true);
  });

  it('rejects a duplicate with an open blocker without comments, CC, activity, or mail, then permits it after the blocker resolves', async () => {
    await setSystemParameter('noresolveonopenblockers', '1');
    const fixture = await duplicateFixture('duplicate-blocker');
    const blocker = await insertBug(fixture.source, { status: 'CONFIRMED' });
    await prisma.bugDependency.create({
      data: { blockerId: blocker.id, blocksId: fixture.bug.id },
    });

    const rejected = await putBug(fixture, duplicatePayload(fixture.targetBug.id));

    expect(rejected.statusCode).toBe(409);
    expect(await comments(fixture.bug.id)).toEqual([]);
    expect(await comments(fixture.targetBug.id)).toEqual([]);
    expect(await prisma.bugCc.count({ where: { bugId: fixture.targetBug.id } })).toBe(0);
    expect(await prisma.bugActivity.count()).toBe(0);
    expect(getSentMails()).toEqual([]);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject({
      status: 'UNCONFIRMED',
      resolution: null,
      duplicateOfId: null,
    });

    await updateBug(
      blocker.id,
      { status: 'RESOLVED', resolution: 'FIXED' },
      fixture.actor.email,
      fixture.actor.id,
    );
    clearSentMails();
    const accepted = await putBug(fixture, duplicatePayload(fixture.targetBug.id));

    expect(accepted.statusCode).toBe(200);
    expect(await comments(fixture.bug.id)).toHaveLength(2);
    expect(await comments(fixture.targetBug.id)).toHaveLength(1);
    expect(await prisma.bugCc.count({ where: { bugId: fixture.targetBug.id } })).toBe(1);
    expect(getSentMails().length).toBeGreaterThan(0);
  });

  it('adds no artifacts or mail when an unchanged duplicate relationship is submitted again', async () => {
    const fixture = await duplicateFixture('duplicate-unchanged');
    const initial = await putBug(fixture, duplicatePayload(fixture.targetBug.id));
    expect(initial.statusCode).toBe(200);
    expect(await prisma.bugComment.count({ where: { bugId: fixture.bug.id } })).toBe(2);
    expect(await prisma.bugComment.count({ where: { bugId: fixture.targetBug.id } })).toBe(1);
    const before = {
      sourceComments: await prisma.bugComment.count({ where: { bugId: fixture.bug.id } }),
      targetComments: await prisma.bugComment.count({ where: { bugId: fixture.targetBug.id } }),
      sourceActivity: await prisma.bugActivity.count({ where: { bugId: fixture.bug.id } }),
      targetActivity: await prisma.bugActivity.count({ where: { bugId: fixture.targetBug.id } }),
      targetCc: await prisma.bugCc.count({ where: { bugId: fixture.targetBug.id } }),
    };
    clearSentMails();

    const res = await putBug(fixture, duplicatePayload(fixture.targetBug.id));

    expect(res.statusCode).toBe(200);
    expect({
      sourceComments: await prisma.bugComment.count({ where: { bugId: fixture.bug.id } }),
      targetComments: await prisma.bugComment.count({ where: { bugId: fixture.targetBug.id } }),
      sourceActivity: await prisma.bugActivity.count({ where: { bugId: fixture.bug.id } }),
      targetActivity: await prisma.bugActivity.count({ where: { bugId: fixture.targetBug.id } }),
      targetCc: await prisma.bugCc.count({ where: { bugId: fixture.targetBug.id } }),
    }).toEqual(before);
    expect(getSentMails()).toEqual([]);
  });

  it('does not duplicate CC or CC activity for an already-CC’d source reporter', async () => {
    const fixture = await duplicateFixture('duplicate-existing-cc');
    await prisma.bugCc.create({
      data: { bugId: fixture.targetBug.id, email: fixture.reporter.email },
    });

    const res = await putBug(fixture, duplicatePayload(fixture.targetBug.id));

    expect(res.statusCode).toBe(200);
    expect(await comments(fixture.targetBug.id)).toHaveLength(1);
    expect(
      await prisma.bugCc.count({
        where: { bugId: fixture.targetBug.id, email: fixture.reporter.email },
      }),
    ).toBe(1);
    expect(
      await prisma.bugActivity.count({ where: { bugId: fixture.targetBug.id, field: 'cc' } }),
    ).toBe(0);
  });

  it('does not CC the source reporter when they already report the target', async () => {
    const fixture = await duplicateFixture('duplicate-same-reporter');
    await prisma.bug.update({
      where: { id: fixture.targetBug.id },
      data: { reporterEmail: fixture.reporter.email },
    });

    const res = await putBug(fixture, duplicatePayload(fixture.targetBug.id));

    expect(res.statusCode).toBe(200);
    expect(await comments(fixture.targetBug.id)).toHaveLength(1);
    expect(await prisma.bugCc.count({ where: { bugId: fixture.targetBug.id } })).toBe(0);
    expect(
      await prisma.bugActivity.count({ where: { bugId: fixture.targetBug.id, field: 'cc' } }),
    ).toBe(0);
  });

  it('does not CC an unregistered source reporter', async () => {
    const fixture = await moveFixture('duplicate-unregistered');
    const targetBug = await insertBug(fixture.source);

    const res = await putBug(fixture, duplicatePayload(targetBug.id));

    expect(res.statusCode).toBe(200);
    expect(await comments(targetBug.id)).toHaveLength(1);
    expect(await prisma.bugCc.count({ where: { bugId: targetBug.id } })).toBe(0);
  });

  it('keeps visible duplicate comments but does not CC a reporter who cannot see the target', async () => {
    const fixture = await duplicateFixture('duplicate-hidden-reporter');
    const secret = await createGroupRow('duplicate-target-secret');
    await addToGroup(fixture.actor.id, secret.id);
    await prisma.bugGroup.create({ data: { bugId: fixture.targetBug.id, groupId: secret.id } });

    const res = await putBug(fixture, duplicatePayload(fixture.targetBug.id));

    expect(res.statusCode).toBe(200);
    expect(await comments(fixture.targetBug.id)).toHaveLength(1);
    expect(
      await prisma.bugCc.count({
        where: { bugId: fixture.targetBug.id, email: fixture.reporter.email },
      }),
    ).toBe(0);
    expect(
      await prisma.bugActivity.count({ where: { bugId: fixture.targetBug.id, field: 'cc' } }),
    ).toBe(0);
  });

  it('returns 404 duplicate target not found for an actor-invisible target without any artifacts', async () => {
    const fixture = await duplicateFixture('duplicate-invisible-target');
    const secret = await createGroupRow('invisible-target-secret');
    await prisma.bugGroup.create({ data: { bugId: fixture.targetBug.id, groupId: secret.id } });

    const res = await putBug(fixture, duplicatePayload(fixture.targetBug.id));

    expect(res.statusCode).toBe(404);
    expect(res.json()).toMatchObject({ code: 404, message: 'duplicate target not found' });
    expect(await comments(fixture.bug.id)).toEqual([]);
    expect(await comments(fixture.targetBug.id)).toEqual([]);
    expect(await prisma.bugCc.count({ where: { bugId: fixture.targetBug.id } })).toBe(0);
    expect(await prisma.bugActivity.count()).toBe(0);
    expect(getSentMails()).toEqual([]);
  });

  it('rejects a duplicate cycle with 409 and preserves both existing relationships', async () => {
    const fixture = await duplicateFixture('duplicate-cycle');
    expect((await putBug(fixture, duplicatePayload(fixture.targetBug.id))).statusCode).toBe(200);
    const { key } = await createApiKeyFor(fixture.actor);
    clearSentMails();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${fixture.targetBug.id}`,
      headers: { authorization: `ApiKey ${key}` },
      payload: duplicatePayload(fixture.bug.id),
    });

    expect(res.statusCode).toBe(409);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject({
      duplicateOfId: fixture.targetBug.id,
    });
    expect(
      await prisma.bug.findUniqueOrThrow({ where: { id: fixture.targetBug.id } }),
    ).toMatchObject({
      status: 'UNCONFIRMED',
      resolution: null,
      duplicateOfId: null,
    });
    expect(await comments(fixture.targetBug.id)).toHaveLength(1);
    expect(getSentMails()).toEqual([]);
  });

  it('rejects manual MOVED with 409 and leaves the bug unchanged', async () => {
    const fixture = await moveFixture('manual-moved');

    const res = await putBug(fixture, {
      status: 'RESOLVED',
      resolution: 'MOVED',
      summary: 'must roll back',
      comment: 'must not persist',
    });

    expect(res.statusCode).toBe(409);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject({
      status: 'UNCONFIRMED',
      resolution: null,
      summary: 'manual-moved original summary',
    });
    expect(await comments(fixture.bug.id)).toEqual([]);
    expect(await prisma.bugActivity.count()).toBe(0);
    expect(getSentMails()).toEqual([]);
  });
});

/**
 * M3 gate data warning: a product move that also sets custom fields validated
 * them against the bug's CURRENT product. Bugzilla validates the submitted
 * values against the product the bug will be in after the move.
 */
describe('product move custom-field validation', () => {
  it('validates customFields against the NEW product on a move', async () => {
    const fixture = await moveFixture('move-cf-target');
    // A text custom field that only applies to the TARGET product.
    await createCustomField({
      name: 'cf_move_target_only',
      label: 'Target only',
      type: 'TEXT',
      productIds: [fixture.target.product.id],
    });

    const res = await putBug(fixture, {
      ...fixture.move,
      customFields: { cf_move_target_only: 'hello' },
    });

    expect(res.statusCode).toBe(200);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } })).toMatchObject(
      fixture.move,
    );
    const value = await prisma.bugCustomValue.findFirst({
      where: { bugId: fixture.bug.id, field: { name: 'cf_move_target_only' } },
    });
    expect(value?.valueText).toBe('hello');
  });

  it('refuses a source-only custom field on a move and rolls the move back', async () => {
    const fixture = await moveFixture('move-cf-source');
    await createCustomField({
      name: 'cf_move_source_only',
      label: 'Source only',
      type: 'TEXT',
      productIds: [fixture.source.product.id],
    });

    const res = await putBug(fixture, {
      ...fixture.move,
      customFields: { cf_move_source_only: 'x' },
    });

    expect(res.statusCode).toBe(400);
    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: fixture.bug.id } });
    expect(bug.productId).toBe(fixture.source.product.id);
    expect(bug.componentId).toBe(fixture.source.component.id);
    expect(await prisma.bugCustomValue.count({ where: { bugId: fixture.bug.id } })).toBe(0);
  });
});
