import { describe, expect, it } from 'vitest';
import { mapBug, type BugLookups } from '../../../src/import/transform/bug';
import { mapBugGroupMap } from '../../../src/import/transform/groups';
import { mapUser } from '../../../src/import/transform/user';
import { planCustomFields } from '../../../src/import/writers/customFields';
import { runPreflight } from '../../../src/import/preflight';
import { SOURCE_COLUMNS } from '../../../src/import/source/columns';
import type { ImportOptions } from '../../../src/import/options';
import type { SchemaInfo, SourceReader, SourceRow } from '../../../src/import/source/reader';

/**
 * M1 task 13a (unit half): bug_group_map -> BugGroup (no --allow-unmapped-bug-groups needed),
 * profiles realname/disabledtext -> User realName/disabledText, and real Bugzilla 5.2 source
 * shapes (bugs_aliases, fielddefs.is_mandatory) accepted alongside the older bugs.alias and
 * `mandatory` forms. Minimal rows only; the full-dump shape lives in
 * test/fidelity/bz52-full.sql.
 */

/* ------------------------------- source stubs ------------------------------- */

type Column = SchemaInfo['columns'][number];

/** Every table/column SOURCE_COLUMNS expects, with charset null (charset checks are not under test). */
function fullSchema(mutate?: (cols: Column[]) => void): SchemaInfo {
  const cols: Column[] = [];
  for (const [table, columns] of Object.entries(SOURCE_COLUMNS))
    for (const column of columns) cols.push({ table, column, charset: null });
  mutate?.(cols);
  return { columns: cols, maxAllowedPacket: 1 << 30 };
}

function makeReader(
  tables: Record<string, SourceRow[]>,
  schema: SchemaInfo,
): SourceReader {
  return {
    readTable: async function* (table: string) {
      yield* tables[table] ?? [];
    },
    fetchBlob: async () => null,
    inspectSchema: async () => schema,
  };
}

const emptyPrisma = {
  importMap: { findMany: async () => [] },
  bug: { findMany: async () => [] },
  bugComment: { findMany: async () => [] },
  attachment: { findMany: async () => [] },
} as unknown as Parameters<typeof runPreflight>[0]['prisma'];

const baseOptions: ImportOptions = {
  source: 'unit://stub',
  fromXml: false,
  dryRun: true,
  sourceCharset: 'utf8mb4',
  insiderGroup: 'insidergroup',
  allowUnmappedBugGroups: false,
  batchSize: 500,
  maxAttachmentMb: 64,
};

/* -------------------------- 1. bug_group_map -> BugGroup -------------------------- */

describe('mapBugGroupMap', () => {
  it('maps each bug_group_map row to a BugGroup preserving bug and group ids', () => {
    expect(
      mapBugGroupMap([
        { bug_id: 7, group_id: 3 },
        { bug_id: 7, group_id: 9 },
      ]),
    ).toEqual([
      { bugId: 7, groupId: 3 },
      { bugId: 7, groupId: 9 },
    ]);
  });

  it('maps an empty bug_group_map to no BugGroups', () => {
    expect(mapBugGroupMap([])).toEqual([]);
  });
});

describe('preflight with bug_group_map rows', () => {
  it('is ok without --allow-unmapped-bug-groups and no UNMAPPED_BUG_GROUPS issue', async () => {
    const source = makeReader({ bug_group_map: [{ bug_id: 1, group_id: 2 }] }, fullSchema());
    const result = await runPreflight({ source, prisma: emptyPrisma, options: baseOptions });

    expect(result.failures.map((f) => f.code)).not.toContain('UNMAPPED_BUG_GROUPS');
    expect(result.warnings.map((w) => w.code)).not.toContain('UNMAPPED_BUG_GROUPS');
    expect(result.ok).toBe(true);
  });
});

/* ------------------------- 2. profiles -> User fields ------------------------- */

const profile = { userid: 4, login_name: 'alice@example.com', realname: 'Alice A', disabledtext: '' };

describe('mapUser M1 fields', () => {
  it('maps profiles.realname to realName', () => {
    expect(mapUser(profile).realName).toBe('Alice A');
  });

  it('maps profiles.disabledtext to disabledText', () => {
    expect(mapUser({ ...profile, disabledtext: 'left the company' }).disabledText).toBe('left the company');
  });

  it('imports an empty disabledtext as a null disabledText', () => {
    expect(mapUser(profile).disabledText).toBeNull();
  });

  it('imports a null disabledtext as a null disabledText', () => {
    expect(mapUser({ ...profile, disabledtext: null }).disabledText).toBeNull();
  });

  it('keeps a non-empty disabledtext in sync with isActive', () => {
    const mapped = mapUser({ ...profile, disabledtext: 'gone' });
    expect(mapped.disabledText).toBe('gone');
    expect(mapped.isActive).toBe(false);
  });
});

/* ------------------- 3. Bugzilla 5.2 aliases and is_mandatory ------------------- */

describe('preflight acceptance of Bugzilla 5.2 source shapes', () => {
  it('accepts bugs_aliases in place of the bugs.alias column', async () => {
    const schema = fullSchema((cols) => {
      cols.push({ table: 'bugs_aliases', column: 'alias', charset: null });
      cols.push({ table: 'bugs_aliases', column: 'bug_id', charset: null });
    });
    // Real 5.2 has no bugs.alias column at all.
    schema.columns = schema.columns.filter((c) => !(c.table === 'bugs' && c.column === 'alias'));
    const source = makeReader({ bugs_aliases: [{ alias: 'seed-1', bug_id: 1 }] }, schema);

    const result = await runPreflight({ source, prisma: emptyPrisma, options: baseOptions });

    expect(
      result.failures.filter((f) => f.code === 'MISSING_SOURCE_COLUMN' && f.table === 'bugs' && f.column === 'alias'),
    ).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it('accepts fielddefs.is_mandatory in place of fielddefs.mandatory', async () => {
    const schema = fullSchema((cols) => {
      cols.push({ table: 'fielddefs', column: 'is_mandatory', charset: null });
    });
    schema.columns = schema.columns.filter(
      (c) => !(c.table === 'fielddefs' && c.column === 'mandatory'),
    );
    const source = makeReader({}, schema);

    const result = await runPreflight({ source, prisma: emptyPrisma, options: baseOptions });

    expect(
      result.failures.filter(
        (f) => f.code === 'MISSING_SOURCE_COLUMN' && f.table === 'fielddefs' && f.column === 'mandatory',
      ),
    ).toEqual([]);
    expect(result.ok).toBe(true);
  });
});

describe('mapBug alias resolution from bugs_aliases', () => {
  const lookups: BugLookups = {
    userEmail: () => null,
    productId: () => 100,
    componentId: () => 200,
    versionId: () => 300,
    milestoneId: () => null,
    bugAlias: (bugId: number) => (bugId === 42 ? 'seed-42' : null),
  };
  const row = {
    bug_id: 42, assigned_to: null, bug_status: 'NEW', resolution: null, short_desc: 'Crash',
    op_sys: 'Linux', rep_platform: 'PC', priority: 'P2', bug_severity: 'major', product_id: 10,
    component_id: 20, version: '1.0', target_milestone: '---', reporter: null, qa_contact: null,
    status_whiteboard: null, everconfirmed: 1, deadline: null, alias: null,
    creation_ts: new Date('2020-01-02T03:04:05Z'), delta_ts: new Date('2021-01-02T03:04:05Z'),
  };

  it('resolves the alias through the bugAlias lookup when bugs.alias is absent', () => {
    expect(mapBug(row, lookups).alias).toBe('seed-42');
  });

  it('resolves the alias through the bugAlias lookup when the bugs.alias column does not exist (5.2)', () => {
    const { alias: _omitted, ...rowWithoutAlias } = row;
    expect(mapBug(rowWithoutAlias, lookups).alias).toBe('seed-42');
  });

  it('keeps the legacy bugs.alias value when both forms are present', () => {
    expect(mapBug({ ...row, alias: 'legacy-alias' }, lookups).alias).toBe('legacy-alias');
  });

  it('imports no alias when neither form provides one', () => {
    const none: BugLookups = { ...lookups, bugAlias: () => null };
    expect(mapBug(row, none).alias).toBeNull();
  });
});

describe('planCustomFields with fielddefs.is_mandatory', () => {
  it('reads mandatory from fielddefs.is_mandatory (Bugzilla 5.2)', async () => {
    const schema = fullSchema((cols) => {
      cols.push({ table: 'fielddefs', column: 'is_mandatory', charset: null });
    });
    schema.columns = schema.columns.filter(
      (c) => !(c.table === 'fielddefs' && c.column === 'mandatory'),
    );
    const source = makeReader(
      {
        fielddefs: [
          { id: 1, name: 'cf_x', type: 1, description: null, sortkey: 0, is_mandatory: 1, obsolete: 0, custom: 1 },
        ],
      },
      schema,
    );

    const plan = await planCustomFields(source);

    expect(plan.definitions).toHaveLength(1);
    expect(plan.definitions[0].name).toBe('cf_x');
    expect(plan.definitions[0].isRequired).toBe(true);
  });

  it('still reads the older fielddefs.mandatory form', async () => {
    const source = makeReader(
      {
        fielddefs: [
          { id: 1, name: 'cf_x', type: 1, description: null, sortkey: 0, mandatory: 0, obsolete: 0, custom: 1 },
        ],
      },
      fullSchema(),
    );

    const plan = await planCustomFields(source);

    expect(plan.definitions).toHaveLength(1);
    expect(plan.definitions[0].isRequired).toBe(false);
  });
});
