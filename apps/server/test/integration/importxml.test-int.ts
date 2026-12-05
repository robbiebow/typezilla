import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { runCli } from '../../src/import/cli';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  loginAs,
  setControl,
} from '../helpers/fixtures';

const EMAILS = {
  admin: 'admin@example.com',
  reporter: 'reporter@example.com',
  assignee: 'assignee@example.com',
  qa: 'qa@example.com',
  ccOne: 'cc-one@example.com',
  ccTwo: 'cc-two@example.com',
  commenter: 'commenter@example.com',
  attacher: 'attacher@example.com',
  setter: 'setter@example.com',
  requestee: 'requestee@example.com',
} as const;

const ATTACHMENT_BYTES = Buffer.from([0x00, 0xff, 0x80, 0x41, 0x0a, 0x00, 0xc3, 0xa9]);

function bug502Xml(product = 'Widget'): string {
  return `
  <bug>
    <bug_id>502</bug_id>
    <creation_ts>2024-01-02 09:00:00 +0000</creation_ts>
    <short_desc>Dependency target</short_desc>
    <delta_ts>2024-01-02 09:00:00 +0000</delta_ts>
    <reporter_accessible>1</reporter_accessible>
    <cclist_accessible>0</cclist_accessible>
    <classification_id>1</classification_id>
    <classification>Unclassified</classification>
    <product>${product}</product>
    <component>General</component>
    <version>1.0</version>
    <rep_platform>PC</rep_platform>
    <op_sys>Linux</op_sys>
    <bug_status>CONFIRMED</bug_status>
    <priority>P3</priority>
    <bug_severity>normal</bug_severity>
    <everconfirmed>1</everconfirmed>
    <reporter name="Reporter">${EMAILS.reporter}</reporter>
    <assigned_to name="Assignee">${EMAILS.assignee}</assigned_to>
    <long_desc isprivate="0">
      <commentid>9002</commentid>
      <comment_count>0</comment_count>
      <who name="Reporter">${EMAILS.reporter}</who>
      <bug_when>2024-01-02 09:00:00 +0000</bug_when>
      <thetext>Bug 502 description</thetext>
    </long_desc>
  </bug>`;
}

function bug501Xml(product = 'Widget'): string {
  return `
  <bug>
    <bug_id>501</bug_id>
    <alias>widget-crash</alias>
    <creation_ts>2024-01-01 08:00:00 +0000</creation_ts>
    <short_desc>Café &amp; tea &lt;crash&gt; 東京</short_desc>
    <delta_ts>2024-01-03 10:00:00 +0000</delta_ts>
    <reporter_accessible>0</reporter_accessible>
    <cclist_accessible>1</cclist_accessible>
    <classification_id>1</classification_id>
    <classification>Unclassified</classification>
    <product>${product}</product>
    <component>General</component>
    <version>1.0</version>
    <rep_platform>PC</rep_platform>
    <op_sys>Linux</op_sys>
    <bug_status>CONFIRMED</bug_status>
    <see_also>https://tracker.example/issues/77</see_also>
    <keywords>regression</keywords>
    <priority>P2</priority>
    <bug_severity>major</bug_severity>
    <target_milestone>M2</target_milestone>
    <dependson>502</dependson>
    <everconfirmed>1</everconfirmed>
    <reporter name="Reporter">${EMAILS.reporter}</reporter>
    <assigned_to name="Assignee">${EMAILS.assignee}</assigned_to>
    <cc>${EMAILS.ccOne}</cc>
    <cc>${EMAILS.ccTwo}</cc>
    <estimated_time>3.5</estimated_time>
    <remaining_time>1.5</remaining_time>
    <actual_time>2</actual_time>
    <deadline>2024-02-29</deadline>
    <qa_contact name="QA">${EMAILS.qa}</qa_contact>
    <token>this-export-token-must-be-ignored</token>
    <group id="7">security</group>
    <flag name="review" id="7001" type_id="70" status="+" setter="${EMAILS.setter}" />
    <comment_sort_order>oldest_to_newest</comment_sort_order>
    <long_desc isprivate="0">
      <commentid>9001</commentid>
      <comment_count>0</comment_count>
      <who name="Commenter">${EMAILS.commenter}</who>
      <bug_when>2024-01-01 08:30:00 +0000</bug_when>
      <work_time>0.75</work_time>
      <thetext>Initial &amp; detailed description</thetext>
    </long_desc>
    <long_desc isprivate="1">
      <commentid>9003</commentid>
      <comment_count>1</comment_count>
      <attachid>8001</attachid>
      <who name="Attacher">${EMAILS.attacher}</who>
      <bug_when>2024-01-03 09:30:00 +0000</bug_when>
      <thetext>Created attachment 8001</thetext>
    </long_desc>
    <attachment isobsolete="0" ispatch="1" isprivate="0">
      <attachid>8001</attachid>
      <date>2024-01-03 09:30:00 +0000</date>
      <delta_ts>2024-01-03 09:30:00 +0000</delta_ts>
      <desc>Binary patch</desc>
      <filename>fix.patch</filename>
      <type>text/x-patch</type>
      <size>${ATTACHMENT_BYTES.length}</size>
      <attacher name="Attacher">${EMAILS.attacher}</attacher>
      <data encoding="base64">${ATTACHMENT_BYTES.toString('base64')}</data>
      <flag name="review" id="7002" type_id="70" status="?" setter="${EMAILS.setter}" requestee="${EMAILS.requestee}" />
    </attachment>
  </bug>`;
}

function dtdDocument(product501 = 'Widget'): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<!DOCTYPE bugzilla SYSTEM "https://old.example/page.cgi?id=bugzilla.dtd">
<bugzilla version="5.2" urlbase="https://old.example/" maintainer="${EMAILS.admin}" exporter="${EMAILS.admin}">
${bug501Xml(product501)}
${bug502Xml()}
</bugzilla>`;
}

async function seedTarget() {
  await Promise.all(Object.values(EMAILS).map((email) => createUser({ email })));

  const adminGroup = await createGroupRow('admin');
  const admin = await prisma.user.findUniqueOrThrow({ where: { email: EMAILS.admin } });
  await addToGroup(admin.id, adminGroup.id);

  const taxonomy = await createTaxonomy('xml');
  const product = await prisma.product.update({
    where: { id: taxonomy.product.id },
    data: { name: 'Widget' },
  });
  const component = await prisma.component.update({
    where: { id: taxonomy.component.id },
    data: { name: 'General' },
  });
  const version = await prisma.version.update({
    where: { id: taxonomy.version.id },
    data: { name: '1.0' },
  });
  await prisma.milestone.create({ data: { productId: product.id, name: 'M2' } });
  await prisma.keyword.create({ data: { name: 'regression' } });
  await prisma.flagType.create({
    data: { name: 'review', isRequestable: true, targetBugs: true, targetAttachments: true },
  });

  const security = await createGroupRow('security');
  await setControl(product.id, security.id, { memberControl: 'Shown', otherControl: 'Shown' });

  return { product, component, version, security };
}

async function importDocument(xml: string) {
  const directory = mkdtempSync(join(tmpdir(), 'typezilla-importxml-'));
  const path = join(directory, 'bugzilla-5.2.xml');
  writeFileSync(path, xml);
  const stdout: string[] = [];
  const stderr: string[] = [];
  const code = await runCli(['--from-xml', '--source', path], {
    prisma,
    stdout: { write: (chunk: string) => stdout.push(chunk) },
    stderr: { write: (chunk: string) => stderr.push(chunk) },
  });
  return { code, stdout: stdout.join(''), stderr: stderr.join('') };
}

describe('--from-xml Bugzilla 5.2 DTD import', () => {
  it('imports bugs and all related DTD data by resolving names and emails against the target database', async () => {
    const target = await seedTarget();

    const result = await importDocument(dtdDocument());

    expect(result.stderr).toBe('');
    expect(result.code).toBe(0);
    expect(await prisma.bug.count()).toBe(2);

    const bug = await prisma.bug.findUniqueOrThrow({
      where: { alias: 'widget-crash' },
      include: { product: true, component: true, version: true, targetMilestone: true },
    });
    expect(bug).toMatchObject({
      summary: 'Café & tea <crash> 東京',
      status: 'CONFIRMED',
      resolution: null,
      productId: target.product.id,
      componentId: target.component.id,
      versionId: target.version.id,
      hardware: 'PC',
      os: 'Linux',
      priority: 'P2',
      severity: 'major',
      reporterEmail: EMAILS.reporter,
      reporterAccessible: false,
      cclistAccessible: true,
      assigneeEmail: EMAILS.assignee,
      qaContactEmail: EMAILS.qa,
      estimatedTime: '3.50',
      remainingTime: '1.50',
    });
    expect(bug.product.name).toBe('Widget');
    expect(bug.component.name).toBe('General');
    expect(bug.version.name).toBe('1.0');
    expect(bug.targetMilestone?.name).toBe('M2');
    expect(bug.deadline?.toISOString().slice(0, 10)).toBe('2024-02-29');

    const comments = await prisma.bugComment.findMany({
      where: { bugId: bug.id },
      orderBy: { id: 'asc' },
    });
    expect(comments).toHaveLength(2);
    expect(comments).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          authorEmail: EMAILS.commenter,
          text: 'Initial & detailed description',
          workTime: '0.75',
          isPrivate: false,
        }),
        expect.objectContaining({
          authorEmail: EMAILS.attacher,
          text: 'Created attachment 8001',
          isPrivate: true,
          attachId: expect.any(Number),
        }),
      ]),
    );

    const attachment = await prisma.attachment.findUniqueOrThrow({
      where: { id: comments.find((comment) => comment.attachId !== null)?.attachId ?? -1 },
    });
    expect(attachment).toMatchObject({
      bugId: bug.id,
      authorEmail: EMAILS.attacher,
      filename: 'fix.patch',
      description: 'Binary patch',
      mimeType: 'text/x-patch',
      size: ATTACHMENT_BYTES.length,
      isPatch: true,
      isObsolete: false,
      isPrivate: false,
    });
    expect(Buffer.from(attachment.content)).toEqual(ATTACHMENT_BYTES);

    const flags = await prisma.flag.findMany({
      where: { bugId: bug.id },
      include: { flagType: true },
      orderBy: { attachmentId: 'asc' },
    });
    expect(flags).toHaveLength(2);
    expect(flags).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          attachmentId: null,
          status: '+',
          setterEmail: EMAILS.setter,
          requesteeEmail: null,
          flagType: expect.objectContaining({ name: 'review' }),
        }),
        expect.objectContaining({
          attachmentId: attachment.id,
          status: '?',
          setterEmail: EMAILS.setter,
          requesteeEmail: EMAILS.requestee,
          flagType: expect.objectContaining({ name: 'review' }),
        }),
      ]),
    );

    const ccs = await prisma.bugCc.findMany({
      where: { bugId: bug.id },
      orderBy: { email: 'asc' },
    });
    expect(ccs.map((cc) => cc.email)).toEqual([EMAILS.ccOne, EMAILS.ccTwo].sort());
    const keywords = await prisma.bugKeyword.findMany({
      where: { bugId: bug.id },
      include: { keyword: true },
    });
    expect(keywords.map((keyword) => keyword.keyword.name)).toEqual(['regression']);
    const seeAlso = await prisma.bugSeeAlso.findMany({ where: { bugId: bug.id } });
    expect(seeAlso.map((row) => row.url)).toEqual(['https://tracker.example/issues/77']);

    const dependencyTarget = await prisma.bug.findFirstOrThrow({
      where: { summary: 'Dependency target' },
    });
    expect(dependencyTarget).toMatchObject({ reporterAccessible: true, cclistAccessible: false });
    // Bugzilla `<dependson>502</dependson>` on bug 501 means 501 depends on 502,
    // i.e. 502 is the blocker and 501 is blocked (dependencies.blocked=501,
    // dependson=502), the same orientation the importer and fidelity harness use.
    expect(await prisma.bugDependency.findMany({ where: { blocksId: bug.id } })).toEqual([
      { blockerId: dependencyTarget.id, blocksId: bug.id },
    ]);
    expect(await prisma.bugGroup.findMany({ where: { bugId: bug.id } })).toEqual([
      { bugId: bug.id, groupId: target.security.id },
    ]);
  });

  it('round-trips reporter and CC-list accessibility through the XML export', async () => {
    const target = await seedTarget();
    expect((await importDocument(dtdDocument())).code).toBe(0);
    const admin = await prisma.user.findUniqueOrThrow({ where: { email: EMAILS.admin } });
    await addToGroup(admin.id, target.security.id);
    const app = buildApp();

    try {
      const headers = {
        cookie: await loginAs(app, { email: EMAILS.admin, password: 'password123' }),
      };
      const res = await app.inject({ method: 'GET', url: '/bug/501/export.xml', headers });

      expect(res.statusCode).toBe(200);
      expect(res.body).toContain('<reporter_accessible>0</reporter_accessible>');
      expect(res.body).toContain('<cclist_accessible>1</cclist_accessible>');
    } finally {
      await app.close();
    }
  });

  it('is idempotent when the same DTD document is imported twice', async () => {
    await seedTarget();
    expect((await importDocument(dtdDocument())).code).toBe(0);
    const before = {
      bugs: await prisma.bug.count(),
      comments: await prisma.bugComment.count(),
      attachments: await prisma.attachment.count(),
      flags: await prisma.flag.count(),
      dependencies: await prisma.bugDependency.count(),
      groups: await prisma.bugGroup.count(),
    };

    const second = await importDocument(dtdDocument());

    expect(second.stderr).toBe('');
    expect(second.code).toBe(0);
    expect({
      bugs: await prisma.bug.count(),
      comments: await prisma.bugComment.count(),
      attachments: await prisma.attachment.count(),
      flags: await prisma.flag.count(),
      dependencies: await prisma.bugDependency.count(),
      groups: await prisma.bugGroup.count(),
    }).toEqual(before);
  });

  it('fails clearly and writes no bug when the document names an unknown product', async () => {
    await seedTarget();

    const result = await importDocument(dtdDocument('No Such Product'));

    expect(result.code).toBe(1);
    expect(result.stderr).toMatch(/No Such Product/);
    expect(result.stderr).toMatch(/product/i);
    expect(await prisma.bug.findUnique({ where: { id: 501 } })).toBeNull();
    expect(await prisma.bugComment.count({ where: { bugId: 501 } })).toBe(0);
    expect(await prisma.attachment.count({ where: { bugId: 501 } })).toBe(0);
    expect(await prisma.flag.count({ where: { bugId: 501 } })).toBe(0);
    expect(await prisma.bugDependency.count({ where: { blockerId: 501 } })).toBe(0);
    expect(await prisma.bugGroup.count({ where: { bugId: 501 } })).toBe(0);
  });
});
