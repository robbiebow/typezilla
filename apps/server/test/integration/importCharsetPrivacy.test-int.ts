/**
 * M2 review closure: legacy charsets end-to-end (latin1, latin1-utf8-bytes) and the private-attachment warning.
 * The fixture is loaded fresh per test and mutated through a writable connection.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';
import { fixtureSql, runFixtureImport } from '../helpers/importRun';

type Fixture = Awaited<ReturnType<typeof loadBugzillaFixture>>;
let fixture: Fixture;
beforeEach(async () => {
  fixture = await loadBugzillaFixture();
});
afterEach(async () => {
  await fixture.drop();
});

/** Converts bugs.short_desc and longdescs.thetext to latin1 columns holding the given raw bytes (hex). */
const latin1Columns = (summaryHex: string, textHex: string) => `
  ALTER TABLE bugs MODIFY short_desc VARCHAR(255) CHARACTER SET latin1 NOT NULL;
  ALTER TABLE longdescs MODIFY thetext MEDIUMTEXT CHARACTER SET latin1 NOT NULL;
  UPDATE bugs SET short_desc = X'${summaryHex}' WHERE bug_id = 1;
  UPDATE longdescs SET thetext = X'${textHex}' WHERE comment_id = 3;`;

describe('source charset modes, end to end', () => {
  it("latin1-utf8-bytes: UTF-8 bytes in a latin1 column import as 'café', and NULs are stripped", async () => {
    await fixtureSql(fixture.config, latin1Columns('636166C3A9', '6100620063C3A900')); // 'caf' C3A9 ; 'a' NUL 'bc' C3A9 NUL
    await runFixtureImport(fixture.config, { sourceCharset: 'latin1-utf8-bytes' });

    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: 1 } });
    const comment = await prisma.bugComment.findUniqueOrThrow({ where: { id: 3 } });
    expect([bug.summary, comment.text]).toEqual(['café', 'abcé']);
  });

  it("latin1: a latin1-encoded 'café' imports as 'café', and NULs are stripped", async () => {
    await fixtureSql(fixture.config, latin1Columns('636166E9', '610062E900'));
    await runFixtureImport(fixture.config, { sourceCharset: 'latin1' });

    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: 1 } });
    const comment = await prisma.bugComment.findUniqueOrThrow({ where: { id: 3 } });
    expect([bug.summary, comment.text]).toEqual(['café', 'abé']);
  });

  it('strips NULs from text in utf8mb4 mode too', async () => {
    await fixtureSql(
      fixture.config,
      `UPDATE longdescs SET thetext = X'6100C3A9' WHERE comment_id = 3`,
    );
    await runFixtureImport(fixture.config);

    expect((await prisma.bugComment.findUniqueOrThrow({ where: { id: 3 } })).text).toBe('aé');
  });

  it('never decodes blobs: attachment bytes are identical in latin1-utf8-bytes mode', async () => {
    await runFixtureImport(fixture.config, { sourceCharset: 'latin1-utf8-bytes' });

    const a = await prisma.attachment.findUniqueOrThrow({ where: { id: 2 } });
    expect(Buffer.from(a.content).toString('hex')).toBe('00ff80410a00c3a9fe');
  });
});

describe('private attachments', () => {
  it('imports a private attachment with isPrivate preserved and no dropped warning', async () => {
    await fixtureSql(fixture.config, 'UPDATE attachments SET isprivate = 1 WHERE attach_id = 1');
    const report = await runFixtureImport(fixture.config);

    expect(report.warnings.filter((w: any) => w.code === 'PRIVATE_ATTACHMENT_DROPPED')).toEqual([]);
    expect(await prisma.attachment.count()).toBe(2);
    await expect(prisma.attachment.findUniqueOrThrow({ where: { id: 1 } })).resolves.toMatchObject({
      isPrivate: true,
    });
  });

  it('emits no warning when no attachment is private', async () => {
    const report = await runFixtureImport(fixture.config);

    expect(report.warningCounts.PRIVATE_ATTACHMENT_DROPPED).toBeUndefined();
    await expect(prisma.attachment.findUniqueOrThrow({ where: { id: 1 } })).resolves.toMatchObject({
      isPrivate: false,
    });
  });
});
