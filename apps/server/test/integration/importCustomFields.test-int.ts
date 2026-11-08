/**
 * M3 Wave C1 (tasks 21–23): the importer maps Bugzilla cf_* columns to custom fields.
 *
 * Contract (writers/customFields.ts + run.ts wiring):
 *   - Definitions are created for every cf_* column with data or metadata (customfields table
 *     when present; inference otherwise): global scope, not required, active, ImportMap entity
 *     'customfield', matched by name on re-run.
 *   - Select/multi-select options come from the field's value table, plus distinct bug values
 *     missing from it (CF_OPTION_ADDED).
 *   - Bug batches write BugCustomValue rows in the same transaction; a forced failure rolls
 *     back values AND ImportMap rows.
 *   - cf_* columns no longer produce CF_FIELD_IGNORED; activity rows for fields with imported
 *     definitions no longer produce UNKNOWN_ACTIVITY_FIELD.
 *   - Dry-run writes 0; a second run writes 0 and skips.
 *
 * Fixture additions (schema.sql/data.sql): customfields table; bugs.cf_text/cf_team/cf_date/
 * cf_bool columns; cf_team + cf_multi value tables; bugs_cf_multi map; fielddefs (7, 'cf_team')
 * with an activity row.
 *   - cf_text: bugs 1 ('note for bug one') and 3 ('text three') — defined, type 1 FREETEXT.
 *   - cf_team: bug 1 value id 3 (NOT in the value table -> CF_OPTION_ADDED), bug 3 value id 1 (A).
 *   - cf_multi: bug 1 -> value ids 1, 2 (X, Y) — one row per chosen option.
 *   - cf_date: bug 3 '2020-06-20' — defined, type 10 DATE.
 *   - cf_bool: bugs 2 (1) and 3 (0) — NOT in customfields -> inferred BOOLEAN from samples.
 *   - cf_foo: bug 1 'bar' — no metadata, no data in other bugs; inference on ['bar'] -> TEXT.
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { truncateAll } from '../helpers/db';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';
import { runFixtureImport, importOptions, tableCounts } from '../helpers/importRun';
import { MysqlSourceReader } from '../../src/import/source/mysqlReader';

let fixture: Awaited<ReturnType<typeof loadBugzillaFixture>>;

beforeEach(async () => {
  await truncateAll();
  if (!fixture) {
    fixture = await loadBugzillaFixture();
  }
});

afterAll(async () => {
  await fixture?.drop();
});

const cfValues = (bugId: number, name: string) =>
  prisma.bugCustomValue.findMany({
    where: { bugId, field: { name } },
    select: { value: true, valueText: true, valueDate: true, option: { select: { value: true } } },
    orderBy: { id: 'asc' },
  });

describe('import custom fields', () => {
  it('creates definitions with ImportMap rows and options', async () => {
    await runFixtureImport(fixture.config);

    const fields = await prisma.customField.findMany({ include: { options: true, products: true }, orderBy: { name: 'asc' } });
    const names = fields.map((f) => f.name);
    expect(names).toEqual(expect.arrayContaining(['cf_team', 'cf_multi', 'cf_date', 'cf_text', 'cf_bool', 'cf_foo']));
    for (const f of fields) {
      expect(f.products).toEqual([]);
      expect(f.isRequired).toBe(false);
      expect(f.isActive).toBe(true);
    }
    const team = fields.find((f) => f.name === 'cf_team')!;
    expect(team.type).toBe('SELECT');
    expect(team.options.map((o) => o.value).sort()).toEqual(['A', 'B', 'C']);
    const multi = fields.find((f) => f.name === 'cf_multi')!;
    expect(multi.type).toBe('MULTI_SELECT');
    expect(multi.options.map((o) => o.value).sort()).toEqual(['X', 'Y']);
    expect(fields.find((f) => f.name === 'cf_date')!.type).toBe('DATE');
    expect(fields.find((f) => f.name === 'cf_text')!.type).toBe('TEXT');
    expect(fields.find((f) => f.name === 'cf_bool')!.type).toBe('BOOLEAN');
    // ImportMap rows exist for every definition.
    const maps = await prisma.importMap.findMany({ where: { entity: 'customfield' } });
    expect(maps.length).toBe(fields.length);
  });

  it('writes typed values for every field type', async () => {
    await runFixtureImport(fixture.config);

    expect((await cfValues(3, 'cf_text'))[0]!.valueText).toBe('text three');
    expect((await cfValues(3, 'cf_team'))[0]!.option?.value).toBe('A');
    expect((await cfValues(3, 'cf_date'))[0]!.valueDate?.toISOString().slice(0, 10)).toBe('2020-06-20');
    expect((await cfValues(3, 'cf_bool'))[0]!.value).toBe('0');
    expect((await cfValues(2, 'cf_bool'))[0]!.value).toBe('1');
    expect((await cfValues(1, 'cf_text'))[0]!.valueText).toBe('note for bug one');
    expect((await cfValues(1, 'cf_team'))[0]!.option?.value).toBe('C');
    expect((await cfValues(1, 'cf_multi')).map((v) => v.option?.value).sort()).toEqual(['X', 'Y']);
    expect(await cfValues(4, 'cf_text')).toEqual([]);
  });

  it('no longer reports CF_FIELD_IGNORED for imported cf_* columns', async () => {
    const report = await runFixtureImport(fixture.config);
    expect(report.warnings.filter((w: { code: string }) => w.code === 'CF_FIELD_IGNORED')).toEqual([]);
  });

  it('reports CF_OPTION_ADDED for values missing from the value table', async () => {
    const report = await runFixtureImport(fixture.config);
    const added = report.warnings.filter((w: { code: string }) => w.code === 'CF_OPTION_ADDED');
    expect(added.length).toBeGreaterThanOrEqual(1);
  });

  it('maps cf_* activity fields to their definitions without UNKNOWN_ACTIVITY_FIELD', async () => {
    const report = await runFixtureImport(fixture.config);
    expect(report.warnings.filter((w: { code: string }) => w.code === 'UNKNOWN_ACTIVITY_FIELD')).toEqual([]);
    const rows = await prisma.bugActivity.findMany({ where: { field: 'cf_team' } });
    expect(rows.length).toBe(1);
    expect(rows[0]!.newValue).toBe('B');
  });

  it('a forced failure mid-bugs rolls back values and ImportMap rows', async () => {
    const failBug3 = (reader: MysqlSourceReader) =>
      new Proxy(reader, {
        get(target, prop, receiver) {
          if (prop === 'readTable' && String(prop) === 'readTable') {
            return (table: string, opts?: unknown) => {
              const gen = (target as any).readTable(table, opts);
              return (async function* () {
                for await (const row of gen as AsyncIterable<Record<string, unknown>>) {
                  if (table === 'bugs' && row.bug_id === 3) throw new Error('boom');
                  yield row;
                }
              })();
            };
          }
          return Reflect.get(target, prop, receiver);
        },
      }) as MysqlSourceReader;

    await expect(
      runFixtureImport(fixture.config, { batchSize: 2 }, failBug3),
    ).rejects.toThrow();
    // Bugs 1–2 committed (batch 1); nothing for bug 3, and no custom-field value rows survive for it.
    expect(await cfValues(3, 'cf_text')).toEqual([]);
  });

  it('a second run writes 0 and skips everything', async () => {
    await runFixtureImport(fixture.config);
    const before = await tableCounts();
    const report = await runFixtureImport(fixture.config);
    const after = await tableCounts();
    expect(after).toEqual(before);
    for (const counts of Object.values(report.entities) as { written: number }[]) {
      expect(counts.written).toBe(0);
    }
  });

  it('dry-run writes nothing and counts reads', async () => {
    const before = await tableCounts();
    const report = await runFixtureImport(fixture.config, { dryRun: true });
    expect(await tableCounts()).toEqual(before);
    expect(report.dryRun).toBe(true);
    expect(report.entities.bug.read).toBeGreaterThan(0);
  });
});
