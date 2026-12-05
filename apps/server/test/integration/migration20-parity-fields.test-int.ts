/**
 * Contract for the builder (M1 task 1): a hand-written migration whose directory name starts with
 * `20260101000020_` adds to `Bug`: assigneeEmail, qaContactEmail, alias (unique, case-insensitive),
 * whiteboard, targetMilestoneId (FK Milestone), deadline, everconfirmed; adds `Keyword` and
 * `BugKeyword`; adds `BugActivity.attachId`. It backfills `assigneeEmail` from the component's
 * `defaultAssignee` and `everconfirmed` (false iff status = UNCONFIRMED).
 *
 * The first describe block replays migrations 1-19 into a scratch database, seeds rows, then applies
 * migration 20 and later, so the backfill itself is exercised. The second checks the end-state schema
 * through Prisma.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';
import { createTaxonomy, insertBug } from '../helpers/fixtures';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCRATCH_DB = scratchDbName('migration20_scratch');
const FIRST_NEW = '20260101000020_';

function migrationDirs(): string[] {
  return readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

describe('migration 20 backfill (scratch DB seeded at migration 19)', () => {
  let conn: Connection;

  const apply = async (dirs: string[]) => {
    for (const dir of dirs) {
      await conn.query(readFileSync(`${MIGRATIONS_DIR}${dir}/migration.sql`, 'utf8'));
    }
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
  });

  async function seedAtMigration19() {
    const dirs = migrationDirs();
    await apply(dirs.filter((d) => d < FIRST_NEW));
    await conn.query(`
      INSERT INTO Classification (id, name) VALUES (1, 'C');
      INSERT INTO Product (id, name, classificationId) VALUES (1, 'P', 1);
      INSERT INTO Component (id, name, productId, defaultAssignee) VALUES
        (1, 'Alpha', 1, 'alpha-owner@x.io'), (2, 'Beta', 1, 'beta-owner@x.io');
      INSERT INTO Version (id, name, productId) VALUES (1, 'v1', 1);
      INSERT INTO Bug (id, productId, componentId, versionId, summary, status, reporterEmail) VALUES
        (1, 1, 1, 1, 'unconfirmed', 'UNCONFIRMED', 'r@x.io'),
        (2, 1, 1, 1, 'confirmed', 'CONFIRMED', 'r@x.io'),
        (3, 1, 2, 1, 'resolved', 'RESOLVED', 'r@x.io');
      INSERT INTO BugActivity (id, bugId, actorEmail, field, oldValue, newValue) VALUES (1, 1, 'r@x.io', 'status', 'a', 'b');
    `);
    const newer = dirs.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000020_',
    ).toBeGreaterThan(0);
    await apply(newer);
  }

  const bugRow = async (id: number) => {
    const [rows] = await conn.query('SELECT * FROM Bug WHERE id = ?', [id]);
    return (rows as Record<string, unknown>[])[0]!;
  };

  it('backfills everconfirmed=false for an UNCONFIRMED bug', async () => {
    await seedAtMigration19();

    expect(Number((await bugRow(1)).everconfirmed)).toBe(0);
  });

  it('backfills everconfirmed=true for a CONFIRMED bug', async () => {
    await seedAtMigration19();

    expect(Number((await bugRow(2)).everconfirmed)).toBe(1);
  });

  it('backfills everconfirmed=true for a RESOLVED bug', async () => {
    await seedAtMigration19();

    expect(Number((await bugRow(3)).everconfirmed)).toBe(1);
  });

  it('backfills assigneeEmail from the component defaultAssignee', async () => {
    await seedAtMigration19();

    expect((await bugRow(1)).assigneeEmail).toBe('alpha-owner@x.io');
    expect((await bugRow(3)).assigneeEmail).toBe('beta-owner@x.io');
  });

  it('leaves the other new Bug columns null on existing rows', async () => {
    await seedAtMigration19();

    const row = await bugRow(1);
    expect(row).toMatchObject({
      qaContactEmail: null,
      alias: null,
      whiteboard: null,
      targetMilestoneId: null,
      deadline: null,
    });
  });

  it('leaves attachId null on existing BugActivity rows', async () => {
    await seedAtMigration19();

    const [rows] = await conn.query('SELECT * FROM BugActivity WHERE id = 1');
    expect((rows as Record<string, unknown>[])[0]).toHaveProperty('attachId', null);
  });
});

describe('migration 20 end-state schema', () => {
  it('round-trips the new nullable Bug fields', async () => {
    const t = await createTaxonomy();
    const milestone = await prisma.milestone.create({
      data: { name: 'M1', productId: t.product.id },
    });
    const deadline = new Date('2030-01-02T00:00:00.000Z');

    const bug = await prisma.bug.create({
      data: {
        productId: t.product.id,
        componentId: t.component.id,
        versionId: t.version.id,
        summary: 's',
        status: 'NEW',
        reporterEmail: 'r@x.io',
        assigneeEmail: 'a@x.io',
        qaContactEmail: 'qa@x.io',
        alias: 'my-alias',
        whiteboard: 'wb',
        targetMilestoneId: milestone.id,
        deadline,
        everconfirmed: true,
      },
    });

    expect(bug).toMatchObject({
      assigneeEmail: 'a@x.io',
      qaContactEmail: 'qa@x.io',
      alias: 'my-alias',
      whiteboard: 'wb',
      targetMilestoneId: milestone.id,
      everconfirmed: true,
    });
    expect(bug.deadline).toEqual(deadline);
  });

  it('defaults the optional Bug fields to null', async () => {
    const bug = await insertBug(await createTaxonomy());

    expect(bug).toMatchObject({
      assigneeEmail: null,
      qaContactEmail: null,
      alias: null,
      whiteboard: null,
      targetMilestoneId: null,
      deadline: null,
    });
  });

  it('rejects an alias that differs only by case', async () => {
    const t = await createTaxonomy();
    await prisma.bug.create({ data: { ...base(t), alias: 'Foo' } });

    await expect(prisma.bug.create({ data: { ...base(t), alias: 'fOO' } })).rejects.toThrow(
      /unique constraint/i,
    );
  });

  it('allows several bugs with a null alias', async () => {
    const t = await createTaxonomy();
    await insertBug(t);

    await expect(insertBug(t)).resolves.toBeDefined();
  });

  it('rejects a targetMilestoneId that references no milestone (FK)', async () => {
    const t = await createTaxonomy();

    await expect(
      prisma.bug.create({ data: { ...base(t), targetMilestoneId: 999_999 } }),
    ).rejects.toThrow(/foreign key|constraint/i);
  });

  it('rejects a duplicate Keyword name', async () => {
    await prisma.keyword.create({ data: { name: 'crash' } });

    await expect(prisma.keyword.create({ data: { name: 'crash' } })).rejects.toThrow();
  });

  it('rejects the same keyword attached twice to one bug', async () => {
    const bug = await insertBug(await createTaxonomy());
    const kw = await prisma.keyword.create({ data: { name: 'crash' } });
    await prisma.bugKeyword.create({ data: { bugId: bug.id, keywordId: kw.id } });

    await expect(
      prisma.bugKeyword.create({ data: { bugId: bug.id, keywordId: kw.id } }),
    ).rejects.toThrow();
  });

  it('stores an attachId on BugActivity', async () => {
    const bug = await insertBug(await createTaxonomy());

    const row = await prisma.bugActivity.create({
      data: { bugId: bug.id, actorEmail: 'r@x.io', field: 'attachments.isobsolete', attachId: 7 },
    });

    expect(row.attachId).toBe(7);
  });
});

function base(t: Awaited<ReturnType<typeof createTaxonomy>>) {
  return {
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    summary: 's',
    status: 'NEW',
    reporterEmail: 'r@x.io',
  };
}
