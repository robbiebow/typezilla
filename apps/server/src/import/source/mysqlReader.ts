import { createConnection, type Connection, type ConnectionOptions } from 'mysql2/promise';
import type { SourceCharset } from '../options';
import type { SchemaInfo } from './reader';
import { decodeText } from '../transform/charset';
import { SOURCE_COLUMNS, SOURCE_KEYS } from './columns';

const DEFAULT_BATCH = 500;
const q = (id: string) => `\`${id}\``;

export class MysqlSourceReader {
  private conn: Connection | undefined;

  constructor(
    private readonly config: ConnectionOptions,
    private readonly opts: { charset: SourceCharset },
  ) {}

  get connection(): Connection {
    if (!this.conn) throw new Error('MysqlSourceReader is not open');
    return this.conn;
  }

  async open(): Promise<void> {
    // utf8mb4: the driver decodes. Legacy modes: read raw bytes (binary connection charset) and decode each
    // text value with decodeText per mode in readTable.
    const charset = this.opts.charset === 'utf8mb4' ? 'UTF8MB4' : 'BINARY';
    this.conn = await createConnection({ ...this.config, charset });
    await this.conn.query('SET SESSION TRANSACTION READ ONLY');
    await this.conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT');
  }

  async *readTable(table: string, opts: { batchSize?: number } = {}): AsyncGenerator<Record<string, unknown>> {
    if (!Object.hasOwn(SOURCE_COLUMNS, table)) throw new Error(`Unknown source table: ${table}`);
    const columns = SOURCE_COLUMNS[table]!;
    const keys = SOURCE_KEYS[table]!;
    const limit = opts.batchSize ?? DEFAULT_BATCH;
    const keyList = keys.map(q).join(', ');
    const select = `SELECT ${columns.map(q).join(', ')} FROM ${q(table)}`;
    const after = `WHERE (${keyList}) > (${keys.map(() => '?').join(', ')})`;
    let last: unknown[] | undefined;
    for (;;) {
      const sql = `${select} ${last ? after : ''} ORDER BY ${keyList} LIMIT ${Math.trunc(limit)}`;
      const [rows] = await this.connection.query(sql, last ?? []);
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
    const [rows] = await this.connection.query('SELECT `thedata` FROM `attach_data` WHERE `id` = ?', [attachId]);
    const row = (rows as { thedata: Buffer }[])[0];
    return row ? Buffer.from(row.thedata) : null;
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
        table: String(r.t), column: String(r.c), charset: r.cs === null ? null : String(r.cs),
      })),
      maxAllowedPacket: Number((packet as { p: number | string }[])[0]!.p),
    };
  }

  async countNonNull(table: string, column: string): Promise<number> {
    if (!Object.hasOwn(SOURCE_COLUMNS, table)) throw new Error(`Unknown source table: ${table}`);
    if (!SOURCE_COLUMNS[table]!.includes(column) && !/^cf_\w+$/.test(column)) throw new Error(`Unknown source column: ${table}.${column}`);
    const [rows] = await this.connection.query(`SELECT COUNT(${q(column)}) AS n FROM ${q(table)}`);
    return Number((rows as { n: number | string }[])[0]!.n);
  }

  async close(): Promise<void> {
    const conn = this.conn;
    this.conn = undefined;
    await conn?.end();
  }
}
