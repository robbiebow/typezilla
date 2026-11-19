/**
 * Reviewer Critical 1 (XML export product visibility):
 * `GET /bug/:idOrAlias/export.xml` must honor product visibility.
 * - Anonymous and non-member callers get 404 for a bug in a Mandatory-controlled
 *   (restricted) product — existence must not leak.
 * - A member of the product's group gets 200 with the XML document.
 * - Private comment text stays insider-only even for authorized members.
 *
 * Contract for the builder: `routes/xmlExport.ts` / `bugExportRepository.loadBugExport`
 * must consult `getVisibleProductIds` (or equivalent) for the resolved viewer, throwing
 * the standard 404 for non-visible products.
 */
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

async function restrictedSetup() {
  const taxonomy = await createTaxonomy('xmlvis');
  const group = await createGroupRow('xmlsecret');
  await setControl(taxonomy.product.id, group.id, { memberControl: 'Mandatory' });
  const bug = await insertBug(taxonomy, { summary: 'xmlvis restricted bug' });
  return { taxonomy, group, bug };
}

async function insiderGroupId(): Promise<number> {
  const existing = await prisma.group.findFirst({ where: { name: 'insider' } });
  return (existing ?? (await createGroupRow('insider'))).id;
}

describe('GET /bug/:idOrAlias/export.xml product visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('returns 404 to an anonymous caller for a bug in a restricted product', async () => {
    const { bug } = await restrictedSetup();

    const res = await app.inject({ method: 'GET', url: `/bug/${bug.id}/export.xml` });

    expect(res.statusCode).toBe(404);
  });

  it('returns 404 to a logged-in non-member for a bug in a restricted product', async () => {
    const { bug } = await restrictedSetup();
    const outsider = await createUser();
    const login = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: outsider.email, password: outsider.password },
    });
    const cookie = `sid=${login.cookies.find((c) => c.name === 'sid')!.value}`;

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(404);
  });

  it('returns 200 XML to a member of the required group', async () => {
    const { bug, group } = await restrictedSetup();
    const member = await createUser();
    await addToGroup(member.id, group.id);
    const login = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: member.email, password: member.password },
    });
    const cookie = `sid=${login.cookies.find((c) => c.name === 'sid')!.value}`;

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('application/xml; charset=utf-8');
    expect(res.body).toContain(`<bug_id>${bug.id}</bug_id>`);
  });

  it('keeps private comment text out of the export for a non-insider member', async () => {
    const { bug, group } = await restrictedSetup();
    await prisma.bugComment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'insider@x.io',
        text: 'CONFIDENTIAL xmlvis secret comment',
        isPrivate: true,
      },
    });
    const member = await createUser();
    await addToGroup(member.id, group.id);
    const login = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: member.email, password: member.password },
    });
    const cookie = `sid=${login.cookies.find((c) => c.name === 'sid')!.value}`;

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain('CONFIDENTIAL xmlvis secret comment');
  });

  it('includes private comment text for an insider member', async () => {
    const { bug, group } = await restrictedSetup();
    await prisma.bugComment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'insider@x.io',
        text: 'CONFIDENTIAL xmlvis insider comment',
        isPrivate: true,
      },
    });
    const insider = await createUser();
    await addToGroup(insider.id, group.id); // product visibility
    await addToGroup(insider.id, await insiderGroupId()); // private comments
    const login = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: insider.email, password: insider.password },
    });
    const cookie = `sid=${login.cookies.find((c) => c.name === 'sid')!.value}`;

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('CONFIDENTIAL xmlvis insider comment');
  });
});
