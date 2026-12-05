import { readFileSync } from 'node:fs';
import { createConnection, type Connection, type ConnectionOptions } from 'mysql2/promise';
import type { SourceCharset } from '../options';
import type { SchemaInfo } from './reader';
import { decodeText } from '../transform/charset';
import {
  isCfName,
  OPTIONAL_SOURCE_COLUMNS,
  OPTIONAL_SOURCE_TABLES,
  SELECT_ALTERNATES,
  SOURCE_COLUMNS,
  SOURCE_KEYS,
} from './columns';

const DEFAULT_BATCH = 500;
const q = (id: string) => `\`${id}\``;

export class MysqlSourceReader {
  private conn: Connection | undefined;
  private schemaCache?: SchemaInfo;

  constructor(
    private readonly config: ConnectionOptions,
    private readonly opts: { charset: SourceCharset; paramsFile?: string },
  ) {}

  get connection(): Connection {
    if (!this.conn) throw new Error('MysqlSourceReader is not open');
    return this.conn;
  }

  async open(): Promise<void> {
    // utf8mb4: the driver decodes. Legacy modes: read raw bytes (binary connection charset) and decode each
    // text value with decodeText per mode in readTable.
    // timezone: 'Z': DATETIME/DATE literals in the dump carry no timezone; read their literal value as UTC
    // so the same dump imports identically on every host (mysql2's default parses them in host-local time).
    const charset = this.opts.charset === 'utf8mb4' ? 'UTF8MB4' : 'BINARY';
    this.conn = await createConnection({ ...this.config, charset, timezone: 'Z' });
    await this.conn.query('SET SESSION TRANSACTION READ ONLY');
    await this.conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT');
  }

  /** Cached schema (inspectSchema result); readTable uses it to adapt its SELECT list. */
  private async schemaInfo(): Promise<SchemaInfo> {
    if (!this.schemaCache) this.schemaCache = await this.inspectSchema();
    return this.schemaCache;
  }

  /**
   * Effective SELECT columns for a table: SOURCE_COLUMNS adjusted to the source's shape.
   * Bugzilla 5.2 moved bugs.alias into bugs_aliases (read separately) and renamed
   * fielddefs.mandatory to is_mandatory; optional columns (attachments.ispatch) are
   * selected only when present. Preflight gates genuinely missing columns.
   */
  private async selectColumns(table: string): Promise<string[]> {
    const base = SOURCE_COLUMNS[table]!;
    const alternates = SELECT_ALTERNATES[table];
    const optional = OPTIONAL_SOURCE_COLUMNS[table];
    if (!alternates && !optional) return [...base];
    const present = new Set(
      (await this.schemaInfo()).columns.filter((c) => c.table === table).map((c) => c.column),
    );
    const out: string[] = [];
    for (const column of base) {
      if (present.has(column)) {
        out.push(column);
        continue;
      }
      const replacement = alternates?.[column];
      if (replacement != null && present.has(replacement)) out.push(replacement);
    }
    // A column listed in both the base and the optional set is selected once.
    for (const extra of optional ?? [])
      if (present.has(extra) && !out.includes(extra)) out.push(extra);
    return out;
  }

  async *readTable(
    table: string,
    opts: { batchSize?: number } = {},
  ): AsyncGenerator<Record<string, unknown>> {
    if (!Object.hasOwn(SOURCE_COLUMNS, table)) throw new Error(`Unknown source table: ${table}`);
    // Optional tables (bugs_aliases, customfields) read as empty when absent, so legacy 5.0-era
    // sources that keep bugs.alias / fielddefs.mandatory import without the 5.2 shapes.
    if (OPTIONAL_SOURCE_TABLES.has(table) && !(await this.tableExists(table))) return;
    const columns = await this.selectColumns(table);
    const keys = SOURCE_KEYS[table]!;
    const limit = opts.batchSize ?? DEFAULT_BATCH;
    const keyList = keys.map(q).join(', ');
    const select = `SELECT ${columns.map(q).join(', ')} FROM ${q(table)}`;
    // NULL-safe keyset predicate (MySQL sorts NULL first): row > last lexicographically, expanded
    // as OR over key prefixes; a NULL last key matches any non-NULL value, nothing is > a non-NULL one.
    const afterClause = (tail: unknown[]): { sql: string; params: unknown[] } => {
      const terms: string[] = [];
      const params: unknown[] = [];
      keys.forEach((k, i) => {
        const eq = keys.slice(0, i).map((e, j) => {
          if (tail[j] === null) return `${q(e)} IS NULL`;
          params.push(tail[j]);
          return `${q(e)} = ?`;
        });
        if (tail[i] === null) eq.push(`${q(k)} IS NOT NULL`);
        else {
          params.push(tail[i]);
          eq.push(`${q(k)} > ?`);
        }
        terms.push(`(${eq.join(' AND ')})`);
      });
      return { sql: `WHERE ${terms.join(' OR ')}`, params };
    };
    let last: unknown[] | undefined;
    for (;;) {
      const cursor = last ? afterClause(last) : { sql: '', params: [] };
      const sql = `${select} ${cursor.sql} ORDER BY ${keyList} LIMIT ${Math.trunc(limit)}`;
      const [rows] = await this.connection.query(sql, cursor.params);
      const page = rows as Record<string, unknown>[];
      for (const row of page) yield table === 'attach_data' ? row : this.decodeRow(row);
      if (page.length < limit) return;
      const tail = page[page.length - 1]!;
      last = keys.map((k) => tail[k]);
    }
  }

  /** Decodes text values (strings, or raw Buffers in legacy modes) and strips NULs. Never used for blobs. */
  private decodeRow(row: Record<string, unknown>): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row))
      out[k] = typeof v === 'string' || Buffer.isBuffer(v) ? decodeText(v, this.opts.charset) : v;
    return out;
  }

  async fetchBlob(attachId: number): Promise<Buffer | null> {
    const [rows] = await this.connection.query(
      'SELECT `thedata` FROM `attach_data` WHERE `id` = ?',
      [attachId],
    );
    const row = (rows as { thedata: Buffer }[])[0];
    return row ? Buffer.from(row.thedata) : null;
  }

  /** Bugzilla 5.2 keeps parameters in `data/params` (JSON), not in the database: read from --params-file. */
  async readParameters(): Promise<Record<string, unknown> | undefined> {
    if (!this.opts.paramsFile) return undefined;
    return JSON.parse(readFileSync(this.opts.paramsFile, 'utf8')) as Record<string, unknown>;
  }

  /** M3 custom fields: whether a source table exists (the `customfields` table is optional). */
  private async tableExists(table: string): Promise<boolean> {
    const [rows] = await this.connection.query(
      'SELECT 1 AS x FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',
      [table],
    );
    return (rows as unknown[]).length > 0;
  }

  /** Whether the source has the table at all. Optional tables read as empty when
   * absent — callers that must distinguish "absent" from "empty" (e.g. email_setting
   * matrix materialization) check this first. */
  async hasTable(table: string): Promise<boolean> {
    return this.tableExists(table);
  }

  /** bugs rows with the `cf_*` value columns included (readTable only selects SOURCE_COLUMNS). */
  async readBugCustomValues(): Promise<Record<string, unknown>[]> {
    const [cols] = await this.connection.query(
      "SELECT COLUMN_NAME AS c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bugs' AND COLUMN_NAME LIKE 'cf\\_%' ORDER BY COLUMN_NAME",
    );
    // Only well-formed cf_* names are interpolated into the SELECT list (injection surface).
    const cf = (cols as { c: string }[]).map((r) => r.c).filter(isCfName);
    if (cf.length === 0) return [];
    const select = ['bug_id', ...cf].map(q).join(', ');
    const [rows] = await this.connection.query(
      `SELECT ${select} FROM ${q('bugs')} ORDER BY ${q('bug_id')}`,
    );
    return (rows as Record<string, unknown>[]).map((row) => this.decodeRow(row));
  }

  /** The `<field>` select value table (id, value, sortkey). Empty when the table is absent. */
  async readValueTable(field: string): Promise<{ id: number; value: string; sortkey: number }[]> {
    if (!isCfName(field) || !(await this.tableExists(field))) return [];
    const [rows] = await this.connection.query(
      `SELECT ${q('id')}, ${q('value')}, ${q('sortkey')} FROM ${q(field)} ORDER BY ${q('id')}`,
    );
    return (rows as Record<string, unknown>[]).map((row) => {
      const r = this.decodeRow(row);
      return { id: Number(r.id), value: String(r.value), sortkey: Number(r.sortkey ?? 0) };
    });
  }

  /** The `bugs_<field>` multi-select map table (bug_id, value_id). Null when the table is absent. */
  async readValueMap(field: string): Promise<{ bug_id: number; value_id: number }[] | null> {
    const table = `bugs_${field}`;
    if (!isCfName(field) || !(await this.tableExists(table))) return null;
    const [rows] = await this.connection.query(
      `SELECT ${q('bug_id')}, ${q('value_id')} FROM ${q(table)} ORDER BY ${q('bug_id')}, ${q('value_id')}`,
    );
    return (rows as Record<string, unknown>[]).map((row) => ({
      bug_id: Number(row.bug_id),
      value_id: Number(row.value_id),
    }));
  }

  async inspectSchema(): Promise<SchemaInfo> {
    const tables = Object.keys(SOURCE_COLUMNS);
    const [cols] = await this.connection.query(
      `SELECT TABLE_NAME AS t, COLUMN_NAME AS c, CHARACTER_SET_NAME AS cs FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN (?)`,
      [tables],
    );
    const [packet] = await this.connection.query('SELECT @@max_allowed_packet AS p');
    return {
      columns: (cols as { t: unknown; c: unknown; cs: unknown }[]).map((r) => ({
        table: String(r.t),
        column: String(r.c),
        charset: r.cs === null ? null : String(r.cs),
      })),
      maxAllowedPacket: Number((packet as { p: number | string }[])[0]!.p),
    };
  }

  async countNonNull(table: string, column: string): Promise<number> {
    if (!Object.hasOwn(SOURCE_COLUMNS, table)) throw new Error(`Unknown source table: ${table}`);
    if (!SOURCE_COLUMNS[table]!.includes(column) && !isCfName(column))
      throw new Error(`Unknown source column: ${table}.${column}`);
    const [rows] = await this.connection.query(`SELECT COUNT(${q(column)}) AS n FROM ${q(table)}`);
    return Number((rows as { n: number | string }[])[0]!.n);
  }

  async close(): Promise<void> {
    const conn = this.conn;
    this.conn = undefined;
    await conn?.end();
  }
}
