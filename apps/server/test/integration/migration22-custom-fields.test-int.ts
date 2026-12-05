/**
 * M3 Wave A task 1. Contract: hand-written migration `20260101000022_custom_fields` creates
 * CustomField, CustomFieldOption, CustomFieldProduct, BugCustomValue (see docs/plans/pv1-013-m3-brief.md §2).
 * Scratch-DB pattern from importMapMigration.test-int.ts: replay 1-21 with data, apply 22+.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCRATCH_DB = scratchDbName('migration22_scratch');
const FIRST_NEW = '20260101000022_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migration 22 (custom fields, scratch DB)', () => {
  let conn: Connection;

  const apply = async (names: string[]) => {
    for (const d of names)
      await conn.query(readFileSync(`${MIGRATIONS_DIR}${d}/migration.sql`, 'utf8'));
  };

  beforeEach(async () => {
    const db = await startMysqlOnceForWorker();
    const admin = await createConnection({
      host: '127.0.0.1',
      port: db.port,
      user: db.username,
      password: '',
    });
    await admin.query(`DROP DATABASE IF EXISTS ${SCRATCH_DB}`);
    await admin.query(`CREATE DATABASE ${SCRATCH_DB}`);
    await admin.end();
    conn = await createConnection({
      host: '127.0.0.1',
      port: db.port,
      user: db.username,
      password: '',
      database: SCRATCH_DB,
      multipleStatements: true,
    });
  });

  afterEach(async () => {
    await conn.end();
    const db = await startMysqlOnceForWorker();
    const admin = await createConnection({
      host: '127.0.0.1',
      port: db.port,
      user: db.username,
      password: '',
    });
    await admin.query(`DROP DATABASE IF EXISTS ${SCRATCH_DB}`);
    await admin.end();
  });

  const POPULATE = `
    INSERT INTO Classification (id, name) VALUES (1, 'C');
    INSERT INTO Product (id, name, classificationId) VALUES (1, 'P', 1);
    INSERT INTO Component (id, name, productId, defaultAssignee) VALUES (1, 'K', 1, 'a@x.io');
    INSERT INTO Version (id, name, productId) VALUES (1, 'v1', 1);
    INSERT INTO Bug (id, productId, componentId, versionId, summary, status, reporterEmail)
      VALUES (7, 1, 1, 1, 'kept', 'NEW', 'r@x.io');
  `;

  async function migrateAll(populate = false, extra = '') {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    if (populate) await conn.query(POPULATE + extra);
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000022_',
    ).toBeGreaterThan(0);
    await apply(newer);
  }

  /**
   * Apply migrations up to `through` (inclusive), seed, then apply the rest. Needed when a
   * seed writes columns that a later migration introduces.
   */
  async function migrateThrough(through: string, sql: string) {
    const all = dirs();
    await apply(all.filter((d) => d <= through));
    await conn.query(sql);
    await apply(all.filter((d) => d > through));
  }

  const columns = async (table: string) => {
    const [rows] = await conn.query(
      `SELECT COLUMN_NAME AS name, DATA_TYPE AS type, COLUMN_TYPE AS columnType, CHARACTER_MAXIMUM_LENGTH AS len,
              IS_NULLABLE AS nullable
       FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION`,
      [SCRATCH_DB, table],
    );
    return rows as {
      name: string;
      type: string;
      columnType: string;
      len: number | null;
      nullable: string;
    }[];
  };

  /** Index name -> ordered column list, plus uniqueness. */
  const indexes = async (table: string) => {
    const [rows] = await conn.query(
      `SELECT INDEX_NAME AS idx, COLUMN_NAME AS col, NON_UNIQUE AS nonUnique
       FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY INDEX_NAME, SEQ_IN_INDEX`,
      [SCRATCH_DB, table],
    );
    const out: Record<string, { cols: string[]; unique: boolean }> = {};
    for (const r of rows as { idx: string; col: string; nonUnique: number }[]) {
      const e = out[r.idx] ?? { cols: [], unique: Number(r.nonUnique) === 0 };
      e.cols.push(r.col);
      out[r.idx] = e;
    }
    return Object.values(out);
  };
  const hasIndex = (idx: { cols: string[]; unique: boolean }[], cols: string[], unique?: boolean) =>
    idx.some(
      (i) => i.cols.join(',') === cols.join(',') && (unique === undefined || i.unique === unique),
    );

  const seedField = async () => {
    await conn.query(
      "INSERT INTO CustomField (id, name, label, type) VALUES (1, 'cf_team', 'Team', 'SELECT')",
    );
  };

  it('applies cleanly on a populated database and keeps existing rows', async () => {
    await migrateAll(true);

    const [rows] = await conn.query('SELECT summary FROM Bug WHERE id = 7');
    expect((rows as { summary: string }[])[0]!.summary).toBe('kept');
  });

  it('creates the four tables', async () => {
    await migrateAll();

    const [rows] = await conn.query(
      `SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?
       AND TABLE_NAME IN ('CustomField','CustomFieldOption','CustomFieldProduct','BugCustomValue') ORDER BY TABLE_NAME`,
      [SCRATCH_DB],
    );
    expect((rows as { name: string }[]).map((r) => r.name)).toEqual([
      'BugCustomValue',
      'CustomField',
      'CustomFieldOption',
      'CustomFieldProduct',
    ]);
  });

  it('gives CustomField the brief columns plus the M2 5.2 parity columns', async () => {
    await migrateAll();

    expect((await columns('CustomField')).map((c) => c.name)).toEqual([
      'id',
      'name',
      'label',
      'description',
      'type',
      'sortkey',
      'isRequired',
      'isActive',
      'createdAt',
      // M2 (migration 36): fielddefs enter_bug / mailhead / buglist and the
      // visibility_field_id / value_field_id controlling-field columns.
      'enterBug',
      'isMailhead',
      'isBuglist',
      'visibilityFieldId',
      'valueFieldId',
    ]);
  });

  it('carries an M2 option-based valueFieldId into the visibility values and clears the column', async () => {
    // M2 modelled value_field_id as an option of the controller. Migration 37 must keep that
    // visibility (the option becomes a visibility value) and must not leave an option id in a
    // column that now references CustomField(id). Seed as M2 left it, then apply 37.
    await migrateThrough(
      '20260101000036_m2_admin_configuration',
      `
        INSERT INTO CustomField (id, name, label, type, valueFieldId, visibilityFieldId)
          VALUES (2, 'cf_ctrl', 'Ctrl', 'SELECT', NULL, NULL);
        INSERT INTO CustomFieldOption (id, fieldId, value) VALUES (10, 2, 'A');
        INSERT INTO CustomField (id, name, label, type, valueFieldId, visibilityFieldId)
          VALUES (3, 'cf_kid', 'Kid', 'TEXT', 10, 2);
      `,
    );

    const [kid] = await conn.query(
      'SELECT valueFieldId, visibilityFieldId FROM CustomField WHERE id = 3',
    );
    expect((kid as { valueFieldId: number | null; visibilityFieldId: number }[])[0]).toEqual({
      valueFieldId: null,
      visibilityFieldId: 2,
    });

    const [vis] = await conn.query(
      'SELECT fieldId, optionId FROM CustomFieldVisibilityValue WHERE fieldId = 3',
    );
    expect(vis as { fieldId: number; optionId: number }[]).toEqual([{ fieldId: 3, optionId: 10 }]);
  });

  it('stores visibility values in their own table and points valueFieldId at a field', async () => {
    await migrateAll();

    const [tables] = await conn.query(
      `SELECT TABLE_NAME AS name FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'CustomFieldVisibilityValue'`,
      [SCRATCH_DB],
    );
    expect((tables as { name: string }[]).map((r) => r.name)).toEqual([
      'CustomFieldVisibilityValue',
    ]);

    // Bugzilla 5.2: fielddefs.value_field_id REFERENCES fielddefs(id), never an option.
    const [fks] = await conn.query(
      `SELECT COLUMN_NAME AS columnName, REFERENCED_TABLE_NAME AS refTable
       FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'CustomField' AND REFERENCED_TABLE_NAME IS NOT NULL`,
      [SCRATCH_DB],
    );
    const byColumn = Object.fromEntries(
      (fks as { columnName: string; refTable: string }[]).map((r) => [r.columnName, r.refTable]),
    );
    expect(byColumn.valueFieldId).toBe('CustomField');
    expect(byColumn.visibilityFieldId).toBe('CustomField');
  });

  it('sizes CustomField.name VARCHAR(64), label VARCHAR(100), description nullable VARCHAR(255)', async () => {
    await migrateAll();

    const by = Object.fromEntries((await columns('CustomField')).map((c) => [c.name, c]));
    expect([
      Number(by.name!.len),
      Number(by.label!.len),
      Number(by.description!.len),
      by.description!.nullable,
    ]).toEqual([64, 100, 255, 'YES']);
  });

  it('makes CustomField.type an ENUM of the real Bugzilla 5.2 types', async () => {
    await migrateAll();

    const type = (await columns('CustomField')).find((c) => c.name === 'type')!;
    // M2 (migration 36): LARGE_TEXT, BUG_ID and BUG_URLS join the pre-M2 five types.
    expect(type.columnType).toBe(
      "enum('TEXT','LARGE_TEXT','SELECT','MULTI_SELECT','DATE','BOOLEAN','BUG_ID','BUG_URLS')",
    );
  });

  it('defaults sortkey 0, isRequired false, isActive true', async () => {
    await migrateAll();
    await seedField();

    const [rows] = await conn.query(
      'SELECT sortkey, isRequired, isActive, createdAt FROM CustomField WHERE id = 1',
    );
    const r = (rows as Record<string, unknown>[])[0]!;
    expect([Number(r.sortkey), Number(r.isRequired), Number(r.isActive)]).toEqual([0, 0, 1]);
    expect(r.createdAt).toBeTruthy();
  });

  it('rejects a duplicate CustomField.name', async () => {
    await migrateAll();
    await seedField();

    await expect(
      conn.query("INSERT INTO CustomField (name, label, type) VALUES ('cf_team', 'Other', 'TEXT')"),
    ).rejects.toThrow(/duplicate/i);
  });

  it('rejects an unknown CustomField.type', async () => {
    await migrateAll();

    await expect(
      conn.query("INSERT INTO CustomField (name, label, type) VALUES ('cf_x', 'X', 'NUMBER')"),
    ).rejects.toThrow();
  });

  it('gives CustomFieldOption the columns id, fieldId, value, sortkey, isActive', async () => {
    await migrateAll();

    expect((await columns('CustomFieldOption')).map((c) => c.name)).toEqual([
      'id',
      'fieldId',
      'value',
      'sortkey',
      'isActive',
    ]);
  });

  it('rejects a duplicate (fieldId, value) option', async () => {
    await migrateAll();
    await seedField();
    await conn.query("INSERT INTO CustomFieldOption (fieldId, value) VALUES (1, 'A')");

    await expect(
      conn.query("INSERT INTO CustomFieldOption (fieldId, value) VALUES (1, 'A')"),
    ).rejects.toThrow(/duplicate/i);
  });

  it('allows the same option value under a different field', async () => {
    await migrateAll();
    await seedField();
    await conn.query(
      "INSERT INTO CustomField (id, name, label, type) VALUES (2, 'cf_other', 'O', 'SELECT')",
    );
    await conn.query("INSERT INTO CustomFieldOption (fieldId, value) VALUES (1, 'A')");

    await expect(
      conn.query("INSERT INTO CustomFieldOption (fieldId, value) VALUES (2, 'A')"),
    ).resolves.toBeDefined();
  });

  it('rejects an option for a nonexistent field (FK)', async () => {
    await migrateAll();

    await expect(
      conn.query("INSERT INTO CustomFieldOption (fieldId, value) VALUES (99, 'A')"),
    ).rejects.toThrow();
  });

  it('gives CustomFieldProduct a composite primary key (fieldId, productId)', async () => {
    await migrateAll(true);

    const idx = await indexes('CustomFieldProduct');
    expect(hasIndex(idx, ['fieldId', 'productId'], true)).toBe(true);
    expect((await columns('CustomFieldProduct')).map((c) => c.name)).toEqual([
      'fieldId',
      'productId',
    ]);
  });

  it('rejects a duplicate (fieldId, productId) scope row', async () => {
    await migrateAll(true);
    await seedField();
    await conn.query('INSERT INTO CustomFieldProduct (fieldId, productId) VALUES (1, 1)');

    await expect(
      conn.query('INSERT INTO CustomFieldProduct (fieldId, productId) VALUES (1, 1)'),
    ).rejects.toThrow(/duplicate/i);
  });

  it('gives BugCustomValue the brief columns plus the M2 valueInt column', async () => {
    await migrateAll();

    expect((await columns('BugCustomValue')).map((c) => c.name)).toEqual([
      'id',
      'bugId',
      'fieldId',
      'value',
      'valueText',
      'valueDate',
      'optionId',
      // M2 (migration 36): BUG_ID custom fields store the referenced bug id.
      'valueInt',
    ]);
  });

  it('types BugCustomValue value VARCHAR(255) NULL, valueText LONGTEXT NULL, valueDate DATE NULL, optionId INT NULL, valueInt INT NULL', async () => {
    await migrateAll();

    const by = Object.fromEntries((await columns('BugCustomValue')).map((c) => [c.name, c]));
    expect([
      [by.value!.type, Number(by.value!.len), by.value!.nullable],
      [by.valueText!.type, by.valueText!.nullable],
      [by.valueDate!.type, by.valueDate!.nullable],
      [by.optionId!.type, by.optionId!.nullable],
      [by.valueInt!.type, by.valueInt!.nullable],
    ]).toEqual([
      ['varchar', 255, 'YES'],
      // M2 (migration 36): LARGE_TEXT round-trips beyond the TEXT bound, so valueText is LONGTEXT.
      ['longtext', 'YES'],
      ['date', 'YES'],
      ['int', 'YES'],
      ['int', 'YES'],
    ]);
  });

  it.each([
    [['fieldId', 'value']],
    [['fieldId', 'valueDate']],
    [['fieldId', 'optionId']],
    [['bugId', 'fieldId']],
  ])('indexes BugCustomValue on (%s)', async (cols) => {
    await migrateAll();

    expect(hasIndex(await indexes('BugCustomValue'), cols)).toBe(true);
  });

  it('cascades BugCustomValue rows when the bug is deleted', async () => {
    await migrateAll(true);
    await seedField();
    await conn.query(
      "INSERT INTO BugCustomValue (bugId, fieldId, valueText) VALUES (7, 1, 'x'), (7, 1, 'y')",
    );

    await conn.query('DELETE FROM Bug WHERE id = 7');

    const [rows] = await conn.query('SELECT COUNT(*) AS n FROM BugCustomValue');
    expect(Number((rows as { n: number }[])[0]!.n)).toBe(0);
  });

  it('rejects a BugCustomValue for a nonexistent field (FK)', async () => {
    await migrateAll(true);

    await expect(
      conn.query("INSERT INTO BugCustomValue (bugId, fieldId, valueText) VALUES (7, 99, 'x')"),
    ).rejects.toThrow();
  });

  it('rejects deleting a CustomField that still has values (no cascade from field)', async () => {
    await migrateAll(true);
    await seedField();
    await conn.query("INSERT INTO BugCustomValue (bugId, fieldId, valueText) VALUES (7, 1, 'x')");

    await expect(conn.query('DELETE FROM CustomField WHERE id = 1')).rejects.toThrow();
  });

  it('cascades options and scope rows when the field is deleted', async () => {
    await migrateAll(true);
    await seedField();
    await conn.query("INSERT INTO CustomFieldOption (fieldId, value) VALUES (1, 'A')");
    await conn.query('INSERT INTO CustomFieldProduct (fieldId, productId) VALUES (1, 1)');

    await conn.query('DELETE FROM CustomField WHERE id = 1');

    const [o] = await conn.query('SELECT COUNT(*) AS n FROM CustomFieldOption');
    const [p] = await conn.query('SELECT COUNT(*) AS n FROM CustomFieldProduct');
    expect([Number((o as { n: number }[])[0]!.n), Number((p as { n: number }[])[0]!.n)]).toEqual([
      0, 0,
    ]);
  });
});

describe('custom field Prisma models', () => {
  it('round-trips CustomField with options, product scope and a value', async () => {
    const { prisma } = await import('../../src/db');
    const { createTaxonomy, insertBug } = await import('../helpers/fixtures');
    const tax = await createTaxonomy();
    const bug = await insertBug(tax);

    const field = await prisma.customField.create({
      data: { name: 'cf_team', label: 'Team', type: 'SELECT' },
    });
    const option = await prisma.customFieldOption.create({
      data: { fieldId: field.id, value: 'A', sortkey: 3 },
    });
    await prisma.customFieldProduct.create({
      data: { fieldId: field.id, productId: tax.product.id },
    });
    await prisma.bugCustomValue.create({
      data: {
        bugId: bug.id,
        fieldId: field.id,
        optionId: option.id,
        value: null,
        valueText: null,
        valueDate: null,
      },
    });

    const back = await prisma.customField.findUniqueOrThrow({ where: { id: field.id } });
    const scope = await prisma.customFieldProduct.findUnique({
      where: { fieldId_productId: { fieldId: field.id, productId: tax.product.id } },
    });
    const values = await prisma.bugCustomValue.findMany({ where: { bugId: bug.id } });
    expect([back.sortkey, back.isRequired, back.isActive, back.description]).toEqual([
      0,
      false,
      true,
      null,
    ]);
    expect(scope).not.toBeNull();
    expect(values.map((v) => v.optionId)).toEqual([option.id]);
    expect(option.isActive).toBe(true);
  });
});
