/**
 * M2 task 29: runPreflight({ source, prisma, options }) -> Promise<{ ok, failures, warnings }>
 * (src/import/preflight.ts). Each issue is { code, message, entity?, ids?, table?, column? }.
 * Codes: ID_COLLISION (failure; entity 'bug'|'comment'|'attachment', ids = colliding source ids, ascending),
 * MISSING_SOURCE_TABLE (failure; table), MISSING_SOURCE_COLUMN (failure; table, column — with
 * Bugzilla 5.2 alternate shapes accepted: bugs.alias via the bugs_aliases table and
 * fielddefs.mandatory via fielddefs.is_mandatory),
 * CHARSET_MISMATCH (warning), MAX_ALLOWED_PACKET_LOW (warning, packet < maxAttachmentMb MiB).
 * ok === (failures.length === 0). Also exports PreflightError(result) with name 'PreflightError' and `.result`.
 * The source supplies information_schema data through source.inspectSchema() (see helpers/fakeSource.ts).
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { MysqlSourceReader } from '../../src/import/source/mysqlReader';
import { fakeSource, fullColumns } from '../helpers/fakeSource';
import { createTaxonomy, insertBug } from '../helpers/fixtures';
import {
  fixtureSql,
  importOptions,
  loadPreflight,
  loadRun,
  tableCounts,
} from '../helpers/importRun';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';

const preflight = async (source: unknown, over: Record<string, unknown> = {}) => {
  const { runPreflight } = await loadPreflight();
  return runPreflight({ source, prisma, options: importOptions(over) });
};
const issue = (r: any, kind: 'failures' | 'warnings', code: string, entity?: string) =>
  r[kind].find((i: any) => i.code === code && (entity === undefined || i.entity === entity));

describe('preflight id collisions', () => {
  it('reports no failure when the target is empty', async () => {
    const r = await preflight(
      fakeSource({
        tables: {
          bugs: [{ bug_id: 1 }],
          longdescs: [{ comment_id: 1, bug_id: 1 }],
          attachments: [{ attach_id: 1, bug_id: 1 }],
        },
      }),
    );

    expect([r.ok, r.failures]).toEqual([true, []]);
  });

  it('fails with the colliding bug ids when a source bug id exists in the target without an ImportMap row', async () => {
    await prisma.bug.create({ data: { ...(await bugData()), id: 2 } });
    const r = await preflight(
      fakeSource({ tables: { bugs: [{ bug_id: 1 }, { bug_id: 2 }, { bug_id: 3 }] } }),
    );

    expect(r.ok).toBe(false);
    expect(issue(r, 'failures', 'ID_COLLISION', 'bug')).toMatchObject({ ids: [2] });
  });

  it('does not report a bug id that has an ImportMap row', async () => {
    await prisma.bug.create({ data: { ...(await bugData()), id: 2 } });
    await prisma.importMap.create({ data: { entity: 'bug', sourceId: 2, targetId: 2 } });
    const r = await preflight(fakeSource({ tables: { bugs: [{ bug_id: 2 }] } }));

    expect(r.failures).toEqual([]);
  });

  it('fails with the colliding comment ids', async () => {
    const { id: bugId } = await insertBug(await createTaxonomy());
    await prisma.bugComment.create({ data: { id: 5, bugId, authorEmail: 'a@x.io', text: 't' } });
    const r = await preflight(
      fakeSource({
        tables: {
          longdescs: [
            { comment_id: 5, bug_id: 1 },
            { comment_id: 6, bug_id: 1 },
          ],
        },
      }),
    );

    expect(issue(r, 'failures', 'ID_COLLISION', 'comment')).toMatchObject({ ids: [5] });
  });

  it('fails with the colliding attachment ids', async () => {
    const { id: bugId } = await insertBug(await createTaxonomy());
    await prisma.attachment.create({
      data: {
        id: 7,
        bugId,
        authorEmail: 'a@x.io',
        filename: 'f',
        mimeType: 'text/plain',
        size: 1,
        content: new Uint8Array([1]),
      },
    });
    const r = await preflight(
      fakeSource({
        tables: {
          attachments: [
            { attach_id: 7, bug_id: 1 },
            { attach_id: 8, bug_id: 1 },
          ],
        },
      }),
    );

    expect(issue(r, 'failures', 'ID_COLLISION', 'attachment')).toMatchObject({ ids: [7] });
  });

  it('lists several colliding ids in one issue', async () => {
    const data = await bugData();
    await prisma.bug.create({ data: { ...data, id: 1 } });
    await prisma.bug.create({ data: { ...data, id: 3 } });
    const r = await preflight(
      fakeSource({ tables: { bugs: [{ bug_id: 1 }, { bug_id: 2 }, { bug_id: 3 }] } }),
    );

    expect(issue(r, 'failures', 'ID_COLLISION', 'bug').ids).toEqual([1, 3]);
  });
});

describe('preflight bug_group_map', () => {
  const groups = {
    bug_group_map: [
      { bug_id: 2, group_id: 3 },
      { bug_id: 1, group_id: 3 },
      { bug_id: 1, group_id: 4 },
    ],
  };

  it('is ok with bug_group_map rows: they import as BugGroup, with or without the legacy flag', async () => {
    for (const over of [{}, { allowUnmappedBugGroups: true }]) {
      const r = await preflight(fakeSource({ tables: groups }), over);

      expect([r.ok, r.failures]).toEqual([true, []]);
      expect(
        issue(r, 'failures', 'UNMAPPED_BUG_GROUPS') ?? issue(r, 'warnings', 'UNMAPPED_BUG_GROUPS'),
      ).toBeUndefined();
    }
  });

  it('reports nothing when bug_group_map is empty', async () => {
    const r = await preflight(fakeSource());

    expect(
      issue(r, 'failures', 'UNMAPPED_BUG_GROUPS') ?? issue(r, 'warnings', 'UNMAPPED_BUG_GROUPS'),
    ).toBeUndefined();
  });
});

describe('preflight source schema', () => {
  it('fails naming a missing table', async () => {
    const columns = fullColumns().filter((c) => c.table !== 'flags');
    const r = await preflight(fakeSource({ columns }));

    expect(issue(r, 'failures', 'MISSING_SOURCE_TABLE')).toMatchObject({ table: 'flags' });
  });

  it('fails naming a missing column', async () => {
    // (bugs.alias is a poor probe since M1: a missing bugs.alias passes when the 5.2
    // bugs_aliases alternate shape supplies it, so probe a column with no alternate.)
    const columns = fullColumns().filter((c) => !(c.table === 'bugs' && c.column === 'short_desc'));
    const r = await preflight(fakeSource({ columns }));

    expect(issue(r, 'failures', 'MISSING_SOURCE_COLUMN')).toMatchObject({
      table: 'bugs',
      column: 'short_desc',
    });
  });

  it('accepts the Bugzilla 5.2 bugs_aliases table in place of the bugs.alias column', async () => {
    const columns = fullColumns().filter((c) => !(c.table === 'bugs' && c.column === 'alias'));
    const r = await preflight(fakeSource({ columns }));

    expect(r.failures).toEqual([]);
  });

  it('accepts fielddefs.is_mandatory in place of fielddefs.mandatory', async () => {
    const columns = fullColumns()
      .filter((c) => !(c.table === 'fielddefs' && c.column === 'mandatory'))
      .concat([{ table: 'fielddefs', column: 'is_mandatory', charset: 'utf8mb4' }]);
    const r = await preflight(fakeSource({ columns }));

    expect(r.failures).toEqual([]);
  });

  it('does not report a missing column for a table that is missing entirely', async () => {
    const r = await preflight(
      fakeSource({ columns: fullColumns().filter((c) => c.table !== 'flags') }),
    );

    expect(issue(r, 'failures', 'MISSING_SOURCE_COLUMN')).toBeUndefined();
  });

  it('passes against the loaded fixture (real information_schema)', async () => {
    const fixture = await loadBugzillaFixture();
    const reader = new MysqlSourceReader(fixture.config, { charset: 'utf8mb4' });
    await reader.open();
    try {
      const r = await preflight(reader);

      expect(r.failures).toEqual([]);
    } finally {
      await reader.close();
      await fixture.drop();
    }
  });

  it('fails against a fixture whose flags table was dropped', async () => {
    const fixture = await loadBugzillaFixture();
    await fixtureSql(fixture.config, 'DROP TABLE flags');
    const reader = new MysqlSourceReader(fixture.config, { charset: 'utf8mb4' });
    await reader.open();
    try {
      const r = await preflight(reader);

      expect(issue(r, 'failures', 'MISSING_SOURCE_TABLE')).toMatchObject({ table: 'flags' });
    } finally {
      await reader.close();
      await fixture.drop();
    }
  });

  it('fails against a fixture whose bugs.alias column was dropped', async () => {
    const fixture = await loadBugzillaFixture();
    await fixtureSql(fixture.config, 'ALTER TABLE bugs DROP COLUMN alias');
    const reader = new MysqlSourceReader(fixture.config, { charset: 'utf8mb4' });
    await reader.open();
    try {
      const r = await preflight(reader);

      expect(issue(r, 'failures', 'MISSING_SOURCE_COLUMN')).toMatchObject({
        table: 'bugs',
        column: 'alias',
      });
    } finally {
      await reader.close();
      await fixture.drop();
    }
  });
});

describe('preflight charset and packet warnings', () => {
  const cols = (charset: string) => ({ columns: fullColumns(charset) });

  it('does not warn when utf8mb4 columns match --source-charset utf8mb4', async () => {
    expect(
      issue(await preflight(fakeSource(cols('utf8mb4'))), 'warnings', 'CHARSET_MISMATCH'),
    ).toBeUndefined();
  });

  it('warns when latin1 columns are read with --source-charset utf8mb4', async () => {
    expect(
      issue(await preflight(fakeSource(cols('latin1'))), 'warnings', 'CHARSET_MISMATCH'),
    ).toBeDefined();
  });

  it('does not warn when latin1 columns are read with --source-charset latin1', async () => {
    const r = await preflight(fakeSource(cols('latin1')), { sourceCharset: 'latin1' });

    expect(issue(r, 'warnings', 'CHARSET_MISMATCH')).toBeUndefined();
  });

  it('does not warn when latin1 columns are read with latin1-utf8-bytes', async () => {
    const r = await preflight(fakeSource(cols('latin1')), { sourceCharset: 'latin1-utf8-bytes' });

    expect(issue(r, 'warnings', 'CHARSET_MISMATCH')).toBeUndefined();
  });

  it('warns when utf8mb4 columns are read with --source-charset latin1', async () => {
    const r = await preflight(fakeSource(cols('utf8mb4')), { sourceCharset: 'latin1' });

    expect(issue(r, 'warnings', 'CHARSET_MISMATCH')).toBeDefined();
  });

  it('keeps a charset mismatch a warning, not a failure', async () => {
    const r = await preflight(fakeSource(cols('latin1')));

    expect(r.ok).toBe(true);
  });

  it('warns when max_allowed_packet is below --max-attachment-mb', async () => {
    const r = await preflight(fakeSource({ maxAllowedPacket: 1024 * 1024 }), {
      maxAttachmentMb: 64,
    });

    expect(issue(r, 'warnings', 'MAX_ALLOWED_PACKET_LOW')).toBeDefined();
  });

  it('does not warn when max_allowed_packet covers --max-attachment-mb', async () => {
    const r = await preflight(fakeSource({ maxAllowedPacket: 128 * 1024 * 1024 }), {
      maxAttachmentMb: 64,
    });

    expect(issue(r, 'warnings', 'MAX_ALLOWED_PACKET_LOW')).toBeUndefined();
  });
});

describe('runImport with failing preflight', () => {
  it('rejects with a PreflightError and writes nothing', async () => {
    await prisma.bug.create({ data: { ...(await bugData()), id: 2 } });
    const before = await tableCounts();
    const { runImport } = await loadRun();

    await expect(
      runImport({
        source: fakeSource({ tables: { bugs: [{ bug_id: 2 }] } }),
        prisma,
        options: importOptions(),
      }),
    ).rejects.toMatchObject({ name: 'PreflightError' });
    expect(await tableCounts()).toEqual(before);
  });
});

async function bugData() {
  const t = await createTaxonomy();
  return {
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    summary: 's',
    status: 'UNCONFIRMED',
    reporterEmail: 'r@x.io',
  };
}
