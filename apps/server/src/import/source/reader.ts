export type SourceRow = Record<string, unknown>;

export interface SchemaInfo {
  columns: { table: string; column: string; charset: string | null }[];
  maxAllowedPacket: number;
}

/** What runImport and runPreflight need from a source. The caller opens and closes it. */
export interface SourceReader {
  readTable(table: string, opts?: { batchSize?: number }): AsyncIterable<SourceRow>;
  fetchBlob(attachId: number): Promise<Buffer | null>;
  inspectSchema(): Promise<SchemaInfo>;
  /** Optional: number of non-null values in a column (used to report ignored cf_* fields). */
  countNonNull?(table: string, column: string): Promise<number>;
}
