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
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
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

/**
 * M3 gate security warning: the XML export leaked time-activity history rows
 * (estimatedTime/remainingTime/workTime, native and imported snake_case names)
 * to every viewer. Bugzilla keeps time data visible only to members of
 * `timetrackinggroup`; the export must use the same centralized redaction as
 * the REST history (redactTimeActivity).
 */
describe('GET /bug/:idOrAlias/export.xml time activity redaction', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  async function timeSetup() {
    await setSystemParameter('timetrackinggroup', 'timers');
    const timers = await createGroupRow('timers');
    const taxonomy = await createTaxonomy('timexml');
    const bug = await insertBug(taxonomy, { summary: 'timexml bug' });
    await prisma.bugActivity.createMany({
      data: [
        { bugId: bug.id, actorEmail: 'a@x.io', field: 'status', oldValue: 'UNCONFIRMED', newValue: 'CONFIRMED' },
        { bugId: bug.id, actorEmail: 'a@x.io', field: 'estimatedTime', oldValue: null, newValue: '10.25' },
        { bugId: bug.id, actorEmail: 'a@x.io', field: 'remainingTime', oldValue: '5.00', newValue: null },
        { bugId: bug.id, actorEmail: 'a@x.io', field: 'workTime', oldValue: null, newValue: '1.50' },
        { bugId: bug.id, actorEmail: 'a@x.io', field: 'estimated_time', oldValue: null, newValue: '7.77' },
      ],
    });
    return { timers, bug };
  }

  async function exportBody(bugId: number, user?: { email: string; password: string }): Promise<string> {
    let headers: Record<string, string> = {};
    if (user) {
      const login = await app.inject({
        method: 'POST',
        url: '/auth/login',
        payload: { email: user.email, password: user.password },
      });
      headers = { cookie: `sid=${login.cookies.find((c) => c.name === 'sid')!.value}` };
    }
    const res = await app.inject({ method: 'GET', url: `/bug/${bugId}/export.xml`, headers });
    expect(res.statusCode).toBe(200);
    return res.body;
  }

  it('hides time activity rows (native and imported names) from a non-member', async () => {
    const { bug } = await timeSetup();
    const viewer = await createUser();

    const body = await exportBody(bug.id, viewer);

    expect(body).toContain('<field>status</field>');
    expect(body).not.toContain('<field>estimatedTime</field>');
    expect(body).not.toContain('<field>remainingTime</field>');
    expect(body).not.toContain('<field>workTime</field>');
    expect(body).not.toContain('<field>estimated_time</field>');
  });

  it('hides time activity rows from an anonymous caller', async () => {
    const { bug } = await timeSetup();

    const body = await exportBody(bug.id);

    expect(body).toContain('<field>status</field>');
    expect(body).not.toContain('<field>estimatedTime</field>');
    expect(body).not.toContain('<field>workTime</field>');
  });

  it('keeps time activity rows for a timetrackinggroup member', async () => {
    const { bug, timers } = await timeSetup();
    const member = await createUser();
    await addToGroup(member.id, timers.id);

    const body = await exportBody(bug.id, member);

    expect(body).toContain('<field>estimatedTime</field>');
    expect(body).toContain('<field>remainingTime</field>');
    expect(body).toContain('<field>workTime</field>');
    expect(body).toContain('<field>estimated_time</field>');
    expect(body).toContain('<added>10.25</added>');
  });
});
