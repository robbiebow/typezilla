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
  loginAs,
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
 * Bugzilla 5.2 show.xml.tmpl does not export activity at all. Consequently no
 * activity row, including time-activity history, may leak for any viewer.
 */
describe('GET /bug/:idOrAlias/export.xml Bugzilla DTD fidelity', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  async function exportBody(
    bugId: number,
    user?: { email: string; password: string },
  ): Promise<string> {
    const headers = user ? { cookie: await loginAs(app, user) } : {};
    const res = await app.inject({ method: 'GET', url: `/bug/${bugId}/export.xml`, headers });
    expect(res.statusCode).toBe(200);
    return res.body;
  }

  async function flaggedAttachmentsSetup(suffix: string) {
    const taxonomy = await createTaxonomy(suffix);
    const bug = await insertBug(taxonomy);
    const publicAttachment = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'public-attacher@x.io',
        filename: `${suffix}-public.txt`,
        description: 'public attachment',
        mimeType: 'text/plain',
        size: 6,
        content: Buffer.from('public'),
      },
    });
    const privateAttachment = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'private-attacher@x.io',
        filename: `${suffix}-private.txt`,
        description: 'private attachment',
        mimeType: 'text/plain',
        size: 7,
        content: Buffer.from('private'),
        isPrivate: true,
      },
    });
    const [publicType, privateType, bugType] = await Promise.all([
      prisma.flagType.create({ data: { name: `${suffix}_public_review` } }),
      prisma.flagType.create({ data: { name: `${suffix}_private_review` } }),
      prisma.flagType.create({ data: { name: `${suffix}_bug_review` } }),
    ]);
    const publicFlag = await prisma.flag.create({
      data: {
        bugId: bug.id,
        attachmentId: publicAttachment.id,
        flagTypeId: publicType.id,
        status: '+',
        setterEmail: 'public-flag-setter@x.io',
      },
    });
    const privateFlag = await prisma.flag.create({
      data: {
        bugId: bug.id,
        attachmentId: privateAttachment.id,
        flagTypeId: privateType.id,
        status: '?',
        setterEmail: 'private-flag-setter@x.io',
        requesteeEmail: 'private-flag-requestee@x.io',
      },
    });
    const bugFlag = await prisma.flag.create({
      data: {
        bugId: bug.id,
        flagTypeId: bugType.id,
        status: '-',
        setterEmail: 'bug-flag-setter@x.io',
      },
    });
    return {
      bug,
      publicAttachment,
      privateAttachment,
      publicType,
      privateType,
      publicFlag,
      privateFlag,
      bugFlag,
    };
  }

  it('exports bug accessibility flags and the product classification', async () => {
    const taxonomy = await createTaxonomy('xmldtd');
    const classification = await prisma.classification.findUniqueOrThrow({
      where: { id: taxonomy.product.classificationId },
    });
    const bug = await insertBug(taxonomy);
    await prisma.bug.update({
      where: { id: bug.id },
      data: { reporterAccessible: false, cclistAccessible: true },
    });

    const body = await exportBody(bug.id);

    expect(body).toContain('<reporter_accessible>0</reporter_accessible>');
    expect(body).toContain('<cclist_accessible>1</cclist_accessible>');
    expect(body).toContain(`<classification_id>${classification.id}</classification_id>`);
    expect(body).toContain(`<classification>${classification.name}</classification>`);
  });

  it('assigns insider comment_count values from the zero-based full comment order', async () => {
    const taxonomy = await createTaxonomy('xmlordinalinsider');
    const bug = await insertBug(taxonomy);
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'a@x.io', text: 'ordinal public first' },
    });
    await prisma.bugComment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'a@x.io',
        text: 'ordinal private second',
        isPrivate: true,
      },
    });
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'a@x.io', text: 'ordinal public third' },
    });
    const insider = await createUser();
    await addToGroup(insider.id, await insiderGroupId());

    const body = await exportBody(bug.id, insider);

    const counts = [...body.matchAll(/<comment_count>(\d+)<\/comment_count>/g)].map((match) =>
      Number(match[1]),
    );
    expect(counts).toEqual([0, 1, 2]);
    expect(body).toContain('ordinal private second');
  });

  it('preserves original comment ordinals for non-insiders while omitting the private comment', async () => {
    const taxonomy = await createTaxonomy('xmlordinaloutsider');
    const bug = await insertBug(taxonomy);
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'a@x.io', text: 'ordinal public first' },
    });
    await prisma.bugComment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'a@x.io',
        text: 'ordinal private second',
        isPrivate: true,
      },
    });
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'a@x.io', text: 'ordinal public third' },
    });
    const outsider = await createUser();

    const body = await exportBody(bug.id, outsider);

    const counts = [...body.matchAll(/<comment_count>(\d+)<\/comment_count>/g)].map((match) =>
      Number(match[1]),
    );
    expect(counts).toEqual([0, 2]);
    expect(body).not.toContain('ordinal private second');
    expect(body).not.toContain('<long_desc isprivate="1">');
  });

  async function timeTrackingSetup(suffix: string) {
    await setSystemParameter('timetrackinggroup', 'timers');
    const timers = await createGroupRow('timers');
    const taxonomy = await createTaxonomy(suffix);
    const bug = await insertBug(taxonomy);
    await prisma.bug.update({
      where: { id: bug.id },
      data: {
        estimatedTime: '3.50',
        remainingTime: '1.50',
        deadline: new Date('2030-04-05T00:00:00.000Z'),
      },
    });
    await prisma.bugComment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'timer@x.io',
        text: 'first timed work',
        workTime: '1.50',
      },
    });
    await prisma.bugComment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'timer@x.io',
        text: 'second timed work',
        workTime: '0.50',
      },
    });
    return { bug, timers };
  }

  it('exports bug times, summed actual time, and comment work times to a timetrackinggroup member', async () => {
    const { bug, timers } = await timeTrackingSetup('xmltimemember');
    const member = await createUser();
    await addToGroup(member.id, timers.id);

    const body = await exportBody(bug.id, member);

    expect(body).toContain('<estimated_time>3.50</estimated_time>');
    expect(body).toContain('<remaining_time>1.50</remaining_time>');
    expect(body).toContain('<actual_time>2.00</actual_time>');
    expect(body).toContain('<work_time>1.50</work_time>');
    expect(body).toContain('<work_time>0.50</work_time>');
    expect(body).toContain('<deadline>2030-04-05</deadline>');
  });

  it('hides all bug and comment time values from a non-member but keeps the deadline visible', async () => {
    const { bug } = await timeTrackingSetup('xmltimeoutsider');
    const outsider = await createUser();

    const body = await exportBody(bug.id, outsider);

    expect(body).not.toContain('<estimated_time>');
    expect(body).not.toContain('<remaining_time>');
    expect(body).not.toContain('<actual_time>');
    expect(body).not.toContain('<work_time>');
    expect(body).toContain('<deadline>2030-04-05</deadline>');
  });

  it('hides all bug and comment time values from an anonymous caller but keeps the deadline visible', async () => {
    const { bug } = await timeTrackingSetup('xmltimeanonymous');

    const body = await exportBody(bug.id);

    expect(body).not.toContain('<estimated_time>');
    expect(body).not.toContain('<remaining_time>');
    expect(body).not.toContain('<actual_time>');
    expect(body).not.toContain('<work_time>');
    expect(body).toContain('<deadline>2030-04-05</deadline>');
  });

  it('omits private attachment flags and does not duplicate visible flags for a non-insider', async () => {
    const {
      bug,
      publicAttachment,
      privateAttachment,
      publicType,
      privateType,
      publicFlag,
      privateFlag,
      bugFlag,
    } = await flaggedAttachmentsSetup('xmlflagoutsider');
    const outsider = await createUser();

    const body = await exportBody(bug.id, outsider);

    expect(body).not.toContain(privateAttachment.filename);
    expect(body).not.toContain(privateType.name);
    expect(body).not.toContain(privateFlag.setterEmail);
    expect(body).not.toContain(privateFlag.requesteeEmail!);
    expect(body).not.toContain('status="?"');
    expect(body.match(/<flag\b/g) ?? []).toHaveLength(2);
    expect(body.match(new RegExp(`<flag\\b[^>]*\\bid="${publicFlag.id}"`, 'g')) ?? []).toHaveLength(
      1,
    );
    expect(body.match(new RegExp(`<flag\\b[^>]*\\bid="${bugFlag.id}"`, 'g')) ?? []).toHaveLength(1);
    const attachments = body.match(/<attachment\b[\s\S]*?<\/attachment>/g) ?? [];
    expect(attachments).toHaveLength(1);
    expect(attachments[0]).toContain(`<filename>${publicAttachment.filename}</filename>`);
    expect(attachments[0]).toContain(`<flag name="${publicType.name}" id="${publicFlag.id}"`);
  });

  it('places each visible attachment flag exactly once inside its own attachment for an insider', async () => {
    const {
      bug,
      publicAttachment,
      privateAttachment,
      publicType,
      privateType,
      publicFlag,
      privateFlag,
      bugFlag,
    } = await flaggedAttachmentsSetup('xmlflaginsider');
    const insider = await createUser();
    await addToGroup(insider.id, await insiderGroupId());

    const body = await exportBody(bug.id, insider);

    expect(body.match(/<flag\b/g) ?? []).toHaveLength(3);
    for (const flag of [publicFlag, privateFlag, bugFlag]) {
      expect(body.match(new RegExp(`<flag\\b[^>]*\\bid="${flag.id}"`, 'g')) ?? []).toHaveLength(1);
    }
    const attachments = body.match(/<attachment\b[\s\S]*?<\/attachment>/g) ?? [];
    expect(attachments).toHaveLength(2);
    const publicBlock = attachments.find((block) =>
      block.includes(`<filename>${publicAttachment.filename}</filename>`),
    );
    const privateBlock = attachments.find((block) =>
      block.includes(`<filename>${privateAttachment.filename}</filename>`),
    );
    expect(publicBlock).toContain(`<flag name="${publicType.name}" id="${publicFlag.id}"`);
    expect(privateBlock).toContain(`<flag name="${privateType.name}" id="${privateFlag.id}"`);
    // Scope to the <flag> id attribute: an attachment's own type_id may share
    // the numeric value of another flag's id.
    expect(publicBlock).not.toMatch(new RegExp(`<flag\\b[^>]*\\bid="${privateFlag.id}"`));
    expect(privateBlock).not.toMatch(new RegExp(`<flag\\b[^>]*\\bid="${publicFlag.id}"`));
  });

  it('exports DATE custom field values as YYYY-MM-DD', async () => {
    const taxonomy = await createTaxonomy('xmldate');
    const bug = await insertBug(taxonomy);
    const field = await prisma.customField.create({
      data: { name: 'release_date', label: 'Release date', type: 'DATE', isActive: true },
    });
    await prisma.bugCustomValue.create({
      data: { bugId: bug.id, fieldId: field.id, valueDate: new Date('2031-06-07T00:00:00.000Z') },
    });

    const body = await exportBody(bug.id);

    expect(body).toContain('<cf_release_date>2031-06-07</cf_release_date>');
  });

  it('exports the complete zero time triplet to a timetrackinggroup member when bug times are unset', async () => {
    await setSystemParameter('timetrackinggroup', 'timers');
    const timers = await createGroupRow('timers');
    const taxonomy = await createTaxonomy('xmltimezeros');
    const bug = await insertBug(taxonomy);
    await prisma.bug.update({
      where: { id: bug.id },
      data: { estimatedTime: null, remainingTime: '0.00' },
    });
    const member = await createUser();
    await addToGroup(member.id, timers.id);

    const body = await exportBody(bug.id, member);

    expect(body).toContain('<estimated_time>0.00</estimated_time>');
    expect(body).toContain('<remaining_time>0.00</remaining_time>');
    expect(body).toContain('<actual_time>0.00</actual_time>');
  });

  it('exports BUG_ID custom field integer values including zero', async () => {
    const taxonomy = await createTaxonomy('xmlbugid');
    const bug = await insertBug(taxonomy);
    const referencedBug = await insertBug(taxonomy);
    const relatedField = await prisma.customField.create({
      data: { name: 'related_bug', label: 'Related bug', type: 'BUG_ID', isActive: true },
    });
    const zeroField = await prisma.customField.create({
      data: { name: 'zero_bug', label: 'Zero bug', type: 'BUG_ID', isActive: true },
    });
    await prisma.bugCustomValue.createMany({
      data: [
        { bugId: bug.id, fieldId: relatedField.id, valueInt: referencedBug.id },
        { bugId: bug.id, fieldId: zeroField.id, valueInt: 0 },
      ],
    });

    const body = await exportBody(bug.id);

    expect(body).toContain(`<cf_related_bug>${referencedBug.id}</cf_related_bug>`);
    expect(body).toContain('<cf_zero_bug>0</cf_zero_bug>');
  });
});

describe('GET /bug/:idOrAlias/export.xml activity omission', () => {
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
        {
          bugId: bug.id,
          actorEmail: 'a@x.io',
          field: 'status',
          oldValue: 'UNCONFIRMED',
          newValue: 'CONFIRMED',
        },
        {
          bugId: bug.id,
          actorEmail: 'a@x.io',
          field: 'estimatedTime',
          oldValue: null,
          newValue: '10.25',
        },
        {
          bugId: bug.id,
          actorEmail: 'a@x.io',
          field: 'remainingTime',
          oldValue: '5.00',
          newValue: null,
        },
        {
          bugId: bug.id,
          actorEmail: 'a@x.io',
          field: 'workTime',
          oldValue: null,
          newValue: '1.50',
        },
        {
          bugId: bug.id,
          actorEmail: 'a@x.io',
          field: 'estimated_time',
          oldValue: null,
          newValue: '7.77',
        },
      ],
    });
    return { timers, bug };
  }

  async function exportBody(
    bugId: number,
    user?: { email: string; password: string },
  ): Promise<string> {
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

  it('omits all activity, including native and imported time fields, from a non-member', async () => {
    const { bug } = await timeSetup();
    const viewer = await createUser();

    const body = await exportBody(bug.id, viewer);

    expect(body).not.toContain('<activity');
    expect(body).not.toContain('<field>status</field>');
    expect(body).not.toContain('<field>estimatedTime</field>');
    expect(body).not.toContain('<field>remainingTime</field>');
    expect(body).not.toContain('<field>workTime</field>');
    expect(body).not.toContain('<field>estimated_time</field>');
  });

  it('omits all activity from an anonymous caller', async () => {
    const { bug } = await timeSetup();

    const body = await exportBody(bug.id);

    expect(body).not.toContain('<activity');
    expect(body).not.toContain('<field>status</field>');
    expect(body).not.toContain('<field>estimatedTime</field>');
    expect(body).not.toContain('<field>workTime</field>');
  });

  it('omits all activity even for a timetrackinggroup member', async () => {
    const { bug, timers } = await timeSetup();
    const member = await createUser();
    await addToGroup(member.id, timers.id);

    const body = await exportBody(bug.id, member);

    expect(body).not.toContain('<activity');
    expect(body).not.toContain('<field>estimatedTime</field>');
    expect(body).not.toContain('<field>remainingTime</field>');
    expect(body).not.toContain('<field>workTime</field>');
    expect(body).not.toContain('<field>estimated_time</field>');
    expect(body).not.toContain('<added>10.25</added>');
  });
});
