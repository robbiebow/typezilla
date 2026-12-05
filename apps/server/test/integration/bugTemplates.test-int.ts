import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  type Taxonomy,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function actor(email = 'clone@x.io') {
  const user = await createUser({ email });
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

function createInput(t: Taxonomy, extra: Record<string, unknown> = {}) {
  return {
    summary: 'created bug',
    description: 'raw description',
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    reporterEmail: 'clone@x.io',
    ...extra,
  };
}

describe('visibility-safe clone drafts', () => {
  it('copies supported fields, visible CC/dependencies and role CC, prefixes dependsOn, and marks the first comment', async () => {
    // The actor is a member of `editbugs`, the registry-default
    // timetrackinggroup, so it may legitimately receive the source's times.
    const who = await actor();
    const editors = await createGroupRow('editbugs');
    await addToGroup(who.user.id, editors.id);
    const t = await createTaxonomy('clone-source');
    const source = await insertBug(t, {
      summary: 'source summary',
      severity: 'critical',
      priority: 'P1',
    });
    await prisma.bug.update({
      where: { id: source.id },
      data: {
        hardware: 'PC',
        os: 'Linux',
        whiteboard: 'clone-whiteboard',
        deadline: new Date('2030-04-05T00:00:00.000Z'),
        estimatedTime: '3.50',
      },
    });
    await prisma.bugComment.create({
      data: { bugId: source.id, authorEmail: who.user.email, text: 'first comment to clone' },
    });
    const keyword = await prisma.keyword.create({ data: { name: 'clone-keyword' } });
    await prisma.bugKeyword.create({ data: { bugId: source.id, keywordId: keyword.id } });
    await prisma.bugCc.create({ data: { bugId: source.id, email: 'direct-cc@x.io' } });
    await prisma.componentCc.create({
      data: { componentId: t.component.id, email: 'role-cc@x.io' },
    });
    const dependency = await insertBug(t, { summary: 'visible dependency' });
    const blocked = await insertBug(t, { summary: 'visible blocked bug' });
    const hiddenTaxonomy = await createTaxonomy('clone-hidden');
    const secret = await createGroupRow('clone-secret');
    await setControl(hiddenTaxonomy.product.id, secret.id, { memberControl: 'Mandatory' });
    const hidden = await insertBug(hiddenTaxonomy, { summary: 'hidden dependency' });
    await prisma.bugDependency.createMany({
      data: [
        { blockerId: dependency.id, blocksId: source.id },
        { blockerId: source.id, blocksId: blocked.id },
        { blockerId: hidden.id, blocksId: source.id },
      ],
    });
    const field = await prisma.customField.create({
      data: { name: 'cf_clone', label: 'Clone value', type: 'TEXT' },
    });
    await prisma.customFieldProduct.create({
      data: { fieldId: field.id, productId: t.product.id },
    });
    await prisma.bugCustomValue.create({
      data: { bugId: source.id, fieldId: field.id, value: 'copied custom value' },
    });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${source.id}/clone`,
      headers: who.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().clonedBugId).toBe(source.id);
    expect(res.json().draft).toMatchObject({
      productId: t.product.id,
      componentId: t.component.id,
      versionId: t.version.id,
      summary: 'source summary',
      severity: 'critical',
      priority: 'P1',
      hardware: 'PC',
      os: 'Linux',
      whiteboard: 'clone-whiteboard',
      keywords: ['clone-keyword'],
      cc: expect.arrayContaining(['direct-cc@x.io', 'role-cc@x.io']),
      dependsOn: expect.arrayContaining([source.id, dependency.id]),
      blocks: [blocked.id],
      customFields: { cf_clone: 'copied custom value' },
      estimatedTime: 3.5,
      commentIsPrivate: false,
    });
    expect(res.json().draft.dependsOn).not.toContain(hidden.id);
    expect(res.json().draft.description).toContain(`clone of Bug #${source.id}`);
    expect(res.json().draft.description).toContain('first comment to clone');
    expect(res.json().draft.deadline).toBe('2030-04-05');
  });

  it('omits source taxonomy for a cross-product draft and redacts private comments and time fields from unauthorized users', async () => {
    const who = await actor('clone-outsider@x.io');
    const sourceTaxonomy = await createTaxonomy('clone-private-source');
    const target = await createTaxonomy('clone-target');
    const source = await insertBug(sourceTaxonomy);
    await prisma.bug.update({
      where: { id: source.id },
      data: { estimatedTime: '8.00', remainingTime: '4.00' },
    });
    await prisma.bugComment.create({
      data: {
        bugId: source.id,
        authorEmail: 'insider@x.io',
        text: 'PRIVATE FIRST COMMENT',
        isPrivate: true,
      },
    });
    await setSystemParameter('timetrackinggroup', 'clone-timers');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${source.id}/clone?productId=${target.product.id}`,
      headers: who.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().draft.productId).toBe(target.product.id);
    expect(res.json().draft).not.toHaveProperty('componentId');
    expect(res.json().draft).not.toHaveProperty('versionId');
    expect(res.json().draft).not.toHaveProperty('estimatedTime');
    expect(res.json().draft).not.toHaveProperty('remainingTime');
    expect(res.json().draft.commentIsPrivate).toBe(false);
    expect(res.body).not.toContain('PRIVATE FIRST COMMENT');
  });

  it('omits times from the clone draft for a plain viewer when timetrackinggroup is unset, and the draft round-trips', async () => {
    // The registry default timetrackinggroup is `editbugs`, so with the parameter
    // unset a viewer outside editbugs (strict membership) may not see times.
    const who = await actor('clone-default@x.io');
    const t = await createTaxonomy('clone-default-time');
    const source = await insertBug(t, { summary: 'source with default times' });
    await prisma.bug.update({
      where: { id: source.id },
      data: { estimatedTime: '3.50', remainingTime: '2.00' },
    });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${source.id}/clone`,
      headers: who.headers,
    });

    expect(res.statusCode).toBe(200);
    const draft = res.json().draft;
    expect(draft).not.toHaveProperty('estimatedTime');
    expect(draft).not.toHaveProperty('remainingTime');
    expect(res.body).not.toContain('3.5');

    // The redacted draft is directly creatable: no 403 from time input.
    const created = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: who.headers,
      payload: { ...draft, reporterEmail: who.user.email },
    });
    expect(created.statusCode).toBe(201);
  });

  it('uses indistinguishable 404 for an invisible source and 403 for a target the user cannot enter', async () => {
    const who = await actor('clone-permissions@x.io');
    const hiddenTaxonomy = await createTaxonomy('clone-invisible');
    const secret = await createGroupRow('clone-invisible-group');
    await setControl(hiddenTaxonomy.product.id, secret.id, { memberControl: 'Mandatory' });
    const source = await insertBug(hiddenTaxonomy);
    const visibleSource = await insertBug(await createTaxonomy('clone-visible'));
    const restrictedTarget = await createTaxonomy('clone-restricted-target');
    const entry = await createGroupRow('clone-entry');
    await setControl(restrictedTarget.product.id, entry.id, { entry: true });

    const hiddenRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${source.id}/clone`,
      headers: who.headers,
    });
    const targetRes = await app.inject({
      method: 'GET',
      url: `/rest/bug/${visibleSource.id}/clone?productId=${restrictedTarget.product.id}`,
      headers: who.headers,
    });

    expect(hiddenRes.statusCode).toBe(404);
    expect(targetRes.statusCode).toBe(403);
  });
});

describe('transactional creation from clone drafts', () => {
  it('accepts a clone draft in one request and persists CC, dependencies, and private first comment', async () => {
    const who = await actor('clone-create@x.io');
    const insider = await createGroupRow('insider');
    await addToGroup(who.user.id, insider.id);
    const t = await createTaxonomy('clone-create');
    const blocker = await insertBug(t);

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: who.headers,
      payload: createInput(t, {
        description: `+++ This bug was initially created as a clone of Bug #${blocker.id} +++\n\nprivate clone description`,
        commentIsPrivate: true,
        cc: ['clone-cc@x.io'],
        dependsOn: [blocker.id],
        blocks: [],
      }),
    });

    expect(res.statusCode).toBe(201);
    const id = res.json().id as number;
    expect(await prisma.bugCc.findMany({ where: { bugId: id }, select: { email: true } })).toEqual([
      { email: 'clone-cc@x.io' },
    ]);
    expect(
      await prisma.bugDependency.findMany({ where: { blocksId: id }, select: { blockerId: true } }),
    ).toEqual([{ blockerId: blocker.id }]);
    expect(await prisma.bugComment.findFirstOrThrow({ where: { bugId: id } })).toMatchObject({
      text: expect.stringContaining('private clone description'),
      isPrivate: true,
    });
  });

  it('revalidates related-bug visibility and rolls back the bug, comment, and CC when a dependency is invisible', async () => {
    const who = await actor('clone-revalidate@x.io');
    const t = await createTaxonomy('clone-revalidate');
    const hiddenTaxonomy = await createTaxonomy('clone-revalidate-hidden');
    const secret = await createGroupRow('clone-revalidate-secret');
    await setControl(hiddenTaxonomy.product.id, secret.id, { memberControl: 'Mandatory' });
    const hidden = await insertBug(hiddenTaxonomy);

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: who.headers,
      payload: createInput(t, { dependsOn: [hidden.id], cc: ['must-rollback@x.io'] }),
    });

    expect(res.statusCode).toBe(404);
    expect(await prisma.bug.count({ where: { summary: 'created bug' } })).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
    expect(await prisma.bugCc.count()).toBe(0);
  });
});

describe('default and guided creation formats', () => {
  it('creates the formatted guided first comment and keeps default descriptions byte-compatible', async () => {
    const who = await actor('guided-create@x.io');
    const t = await createTaxonomy('guided-create');

    const guided = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: who.headers,
      payload: createInput(t, {
        description: undefined,
        format: 'guided',
        stepsToReproduce: 'Press Save',
        actualResults: 'Nothing happens',
        expectedResults: 'The bug saves',
        additionalInformation: '',
      }),
    });
    const plain = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: who.headers,
      payload: createInput(t, { description: '  exact\n<plain> text  ' }),
    });

    expect(guided.statusCode).toBe(201);
    const guidedComment = await prisma.bugComment.findFirstOrThrow({
      where: { bugId: guided.json().id },
    });
    expect(guidedComment.text).toBe(
      'Steps to reproduce:\nPress Save\n\nActual results:\nNothing happens\n\nExpected results:\nThe bug saves',
    );
    const plainComment = await prisma.bugComment.findFirstOrThrow({
      where: { bugId: plain.json().id },
    });
    expect(plainComment.text).toBe('  exact\n<plain> text  ');
  });

  it('omits untouched guided placeholders in the actor’s own locale', async () => {
    const who = await actor('guided-no@x.io');
    await prisma.user.update({ where: { id: who.user.id }, data: { locale: 'no' } });
    const t = await createTaxonomy('guided-no');

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: who.headers,
      payload: createInput(t, {
        description: undefined,
        format: 'guided',
        stepsToReproduce: 'Trykk lagre',
        actualResults: 'Hva skjedde faktisk?',
        expectedResults: 'Hva forventet du skulle skje?',
      }),
    });

    expect(res.statusCode).toBe(201);
    const comment = await prisma.bugComment.findFirstOrThrow({ where: { bugId: res.json().id } });
    // The Norwegian placeholders the form pre-filled are untouched and must
    // not be stored; only the edited section survives.
    expect(comment.text).toBe('Steps to reproduce:\nTrykk lagre');
  });

  it('returns 400 and creates nothing for an unknown description format', async () => {
    const who = await actor('unknown-format@x.io');
    const t = await createTaxonomy('unknown-format');

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: who.headers,
      payload: createInput(t, { format: 'markdown' }),
    });

    expect(res.statusCode).toBe(400);
    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
  });
});
