/**
 * In-memory SourceReader for the M2 wave 3 tests (run, preflight, cli).
 *
 * SOURCE READER CONTRACT used by runImport / runPreflight (MysqlSourceReader must also satisfy it; the builder
 * adds `fetchBlob` and `inspectSchema` to it):
 *
 *   interface SourceReader {
 *     readTable(table: string, opts?: { batchSize?: number }): AsyncIterable<Record<string, unknown>>;
 *     fetchBlob(attachId: number): Promise<Buffer | null>;          // attach_data.thedata for one attachment
 *     inspectSchema(): Promise<{                                    // information_schema + max_allowed_packet
 *       columns: { table: string; column: string; charset: string | null }[];   // charset = CHARACTER_SET_NAME
 *       maxAllowedPacket: number;                                   // bytes
 *     }>;
 *   }
 * runImport never opens or closes the source: the caller (CLI or test) owns open()/close().
 */
import { SOURCE_COLUMNS } from '../../src/import/source/columns';

export type Row = Record<string, unknown>;
export type SchemaColumn = { table: string; column: string; charset: string | null };

export interface FakeSourceOptions {
  tables?: Record<string, Row[]>;
  blobs?: Record<number, Buffer>;
  columns?: SchemaColumn[];
  maxAllowedPacket?: number;
}

/** Every SOURCE_COLUMNS column, text-ish or not, tagged with one charset. */
export const fullColumns = (charset: string | null = 'utf8mb4'): SchemaColumn[] =>
  Object.entries(SOURCE_COLUMNS).flatMap(([table, cols]) =>
    cols.map((column) => ({ table, column, charset })),
  );

export function fakeSource(o: FakeSourceOptions = {}) {
  return {
    async *readTable(table: string): AsyncGenerator<Row> {
      for (const row of o.tables?.[table] ?? []) yield row;
    },
    async fetchBlob(id: number): Promise<Buffer | null> {
      return o.blobs?.[id] ?? null;
    },
    async inspectSchema() {
      return {
        columns: o.columns ?? fullColumns(),
        maxAllowedPacket: o.maxAllowedPacket ?? 256 * 1024 * 1024,
      };
    },
  };
}

/**
 * Failure injection (task 32): wraps a real source so that reading `table` throws when `shouldFail(row)` is true,
 * i.e. when the importer pulls the offending row from the source. All other calls pass through.
 */
export function failingSource<T extends object>(
  real: T,
  table: string,
  shouldFail: (row: Row) => boolean,
): T {
  return new Proxy(real, {
    get(target, prop, receiver) {
      if (prop === 'readTable') {
        return async function* (t: string, opts?: unknown) {
          for await (const row of (
            target as never as { readTable(t: string, o?: unknown): AsyncIterable<Row> }
          ).readTable(t, opts)) {
            if (t === table && shouldFail(row))
              throw new Error(`injected source failure in ${table}`);
            yield row;
          }
        };
      }
      const v = Reflect.get(target, prop, receiver);
      return typeof v === 'function' ? v.bind(target) : v;
    },
  });
}
