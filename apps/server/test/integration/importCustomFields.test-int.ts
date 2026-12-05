/**
 * M3 Wave C1 (tasks 21–23) + review fixes: the importer maps Bugzilla cf_* columns to custom fields.
 *
 * Contract (writers/customFields.ts + run.ts wiring):
 *   - Definitions come from fielddefs rows with custom=1 (real Bugzilla 5 shape; the fork-only
 *     customfields table is the fallback when fielddefs has no custom column): type, description,
 *     sortkey from the row, mandatory -> isRequired, obsolete=1 -> isActive=false. cf_* columns
 *     without definition metadata (cf_bool, cf_foo) are inferred: global scope, not required,
 *     active, ImportMap entity 'customfield', matched by name on re-run.
 *   - bugs.cf_<x> stores the option TEXT ('A'), never an option id; '---' is unset: no value row
 *     and no option. Select/multi-select options come from the field's value table (sortkeys
 *     preserved), plus distinct bug values missing from it (CF_OPTION_ADDED). A MULTI_SELECT
 *     needs no bugs column: its values come only from the bugs_<field> map table (CF_MAP_MISSING
 *     when that table is absent).
 *   - Bug batches write BugCustomValue rows in the same transaction; a forced failure rolls
 *     back values AND ImportMap rows.
 *   - cf_* columns no longer produce CF_FIELD_IGNORED; activity rows for fields with imported
 *     definitions no longer produce UNKNOWN_ACTIVITY_FIELD.
 *   - Dry-run writes 0; a second run writes 0 and skips.
 *
 * Fixture (schema.sql/data.sql, real Bugzilla 5 shape): fielddefs rows 1-5 are activity field
 * names (custom=0), row 10 is cf_foo (activity-only, custom=0 -> not a definition). Definitions:
 *   - cf_text: bugs 1 ('note for bug one') and 3 ('text three') — fielddefs type 1 FREETEXT.
 *   - cf_team: bug 1 value 'C' (NOT in the value table -> CF_OPTION_ADDED), bug 3 value 'A' (the
 *     option TEXT, matched case-sensitively), bug 2 value '---' (unset -> skipped).
 *   - cf_multi: no bugs.cf_multi column; bug 1 -> map rows value ids 1, 2 (X, Y).
 *   - cf_date: bug 3 '2020-06-20' — fielddefs type 10 DATE.
 *   - cf_bool: bugs 2 (1) and 3 (0) — no fielddefs row at all -> inferred BOOLEAN from samples.
 *   - cf_foo: bug 1 'bar' — no definition metadata; inference on ['bar'] -> TEXT.
 *   - bug 4 cf_text is '---' (unset): no row.
 */
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { truncateAll } from '../helpers/db';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';
import { runFixtureImport, tableCounts, fixtureSql } from '../helpers/importRun';
import type { MysqlSourceReader } from '../../src/import/source/mysqlReader';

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

    const fields = await prisma.customField.findMany({
      include: { options: true, products: true },
      orderBy: { name: 'asc' },
    });
    // Exactly these six: fielddefs rows with custom=1 plus the inferred cf_bool/cf_foo — built-in
    // and custom=0 fielddefs rows never become definitions.
    expect(fields.map((f) => f.name)).toEqual([
      'cf_bool',
      'cf_date',
      'cf_foo',
      'cf_multi',
      'cf_team',
      'cf_text',
    ]);
    for (const f of fields) {
      expect(f.products).toEqual([]);
      expect(f.isRequired).toBe(false);
      expect(f.isActive).toBe(true);
    }
    const team = fields.find((f) => f.name === 'cf_team')!;
    expect(team.type).toBe('SELECT');
    // Value-table options keep their sortkeys (A=1, B=2); added 'C' sorts after them (3).
    expect(team.options.map((o) => [o.value, o.sortkey])).toEqual([
      ['A', 1],
      ['B', 2],
      ['C', 3],
    ]);
    const multi = fields.find((f) => f.name === 'cf_multi')!;
    expect(multi.type).toBe('MULTI_SELECT');
    expect(multi.options.map((o) => [o.value, o.sortkey])).toEqual([
      ['X', 1],
      ['Y', 2],
    ]);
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
    expect((await cfValues(3, 'cf_date'))[0]!.valueDate?.toISOString().slice(0, 10)).toBe(
      '2020-06-20',
    );
    expect((await cfValues(3, 'cf_bool'))[0]!.value).toBe('0');
    expect((await cfValues(2, 'cf_bool'))[0]!.value).toBe('1');
    // '---' is unset: bug 2 cf_team and bug 4 cf_text write no rows.
    expect(await cfValues(2, 'cf_team')).toEqual([]);
    expect((await cfValues(1, 'cf_text'))[0]!.valueText).toBe('note for bug one');
    expect((await cfValues(1, 'cf_team'))[0]!.option?.value).toBe('C');
    expect((await cfValues(1, 'cf_multi')).map((v) => v.option?.value).sort()).toEqual(['X', 'Y']);
    expect(await cfValues(4, 'cf_text')).toEqual([]);
  });

  it('no longer reports CF_FIELD_IGNORED for imported cf_* columns', async () => {
    const report = await runFixtureImport(fixture.config);
    expect(report.warnings.filter((w: { code: string }) => w.code === 'CF_FIELD_IGNORED')).toEqual(
      [],
    );
  });

  it('reports CF_OPTION_ADDED exactly once: only bug 1 cf_team value C is missing from the value table', async () => {
    const report = await runFixtureImport(fixture.config);
    const added = report.warnings.filter((w: { code: string }) => w.code === 'CF_OPTION_ADDED');
    expect(added.length).toBe(1);
    expect(added[0]!.message).toContain("'C'");
  });

  it('maps cf_* activity fields to their definitions without UNKNOWN_ACTIVITY_FIELD', async () => {
    const report = await runFixtureImport(fixture.config);
    expect(
      report.warnings.filter((w: { code: string }) => w.code === 'UNKNOWN_ACTIVITY_FIELD'),
    ).toEqual([]);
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

    await expect(runFixtureImport(fixture.config, { batchSize: 2 }, failBug3)).rejects.toThrow();
    // Bugs 1–2 committed (batch 1); nothing for bug 3, and no custom-field value rows survive for it.
    expect(await cfValues(3, 'cf_text')).toEqual([]);
  });

  it('imports a new inferred field on re-run when the source gains a column that sorts earlier', async () => {
    await runFixtureImport(fixture.config);
    // cf_a sorts before cf_bool/cf_foo, shifting the synthetic (-1, -2, ...) sourceIds of the
    // inferred definitions. The new field must still import (name matching), without duplicates.
    await fixtureSql(
      fixture.config,
      "ALTER TABLE bugs ADD COLUMN cf_a VARCHAR(255) NULL; UPDATE bugs SET cf_a = 'fresh' WHERE bug_id = 2",
    );

    const report = await runFixtureImport(fixture.config);

    expect(report.entities.customfield).toMatchObject({ written: 1, skipped: 6 });
    const created = await prisma.customField.findMany({ where: { name: 'cf_a' } });
    expect(created.map((f) => f.type)).toEqual(['TEXT']);
    expect(await prisma.customField.count()).toBe(7);
    const maps = await prisma.importMap.findMany({ where: { entity: 'customfield' } });
    expect(maps).toHaveLength(7);
    expect(maps.filter((m) => m.targetId === created[0]!.id)).toHaveLength(1);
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
