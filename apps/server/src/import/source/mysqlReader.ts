import { createConnection, type Connection, type ConnectionOptions } from 'mysql2/promise';
import type { SourceCharset } from '../options';
import type { SchemaInfo } from './reader';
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
    // TODO(M2 wave 2): 'latin1-utf8-bytes' must read binary and decode as UTF-8 (decodeText).
    const charset = this.opts.charset === 'utf8mb4' ? 'UTF8MB4' : 'LATIN1';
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
      for (const row of page) yield row;
      if (page.length < limit) return;
      const tail = page[page.length - 1]!;
      last = keys.map((k) => tail[k]);
    }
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
      columns: (cols as { t: string; c: string; cs: string | null }[]).map((r) => ({ table: r.t, column: r.c, charset: r.cs })),
      maxAllowedPacket: Number((packet as { p: number | string }[])[0]!.p),
    };
  }

  async countNonNull(table: string, column: string): Promise<number> {
    if (!Object.hasOwn(SOURCE_COLUMNS, table)) throw new Error(`Unknown source table: ${table}`);
    const [rows] = await this.connection.query(`SELECT COUNT(${q(column)}) AS n FROM ${q(table)}`);
    return Number((rows as { n: number | string }[])[0]!.n);
  }

  async close(): Promise<void> {
    const conn = this.conn;
    this.conn = undefined;
    await conn?.end();
  }
}
