export type SourceRow = Record<string, unknown>;

export interface SchemaInfo {
  columns: { table: string; column: string; charset: string | null }[];
  maxAllowedPacket: number;
}

/** What runImport and runPreflight need from a source. The caller opens and closes it. */
export interface SourceReader {
  readTable(table: string, opts?: { batchSize?: number }): AsyncIterable<SourceRow>;
  /** Optional: whether the source has the table at all. Optional tables read as an empty
   * stream when absent; callers that must distinguish "absent" from "empty" (email_setting
   * matrix materialization) check this first. */
  hasTable?(table: string): Promise<boolean>;
  fetchBlob(attachId: number): Promise<Buffer | null>;
  inspectSchema(): Promise<SchemaInfo>;
  /** Optional: number of non-null values in a column (used to report ignored cf_* fields). */
  countNonNull?(table: string, column: string): Promise<number>;
  /** Optional (M2): Bugzilla `data/params` as a name -> value record; absent when no params file was given. */
  readParameters?(): Promise<Record<string, unknown> | undefined>;
  /** Optional (M3): bugs rows with the `cf_*` value columns included, keyed by bug_id. */
  readBugCustomValues?(): Promise<SourceRow[]>;
  /** Optional (M3): the `<name>` select value table (id, value, sortkey); empty when absent. */
  readValueTable?(field: string): Promise<{ id: number; value: string; sortkey: number }[]>;
  /** Optional (M3): the `bugs_<name>` multi-select map table (bug_id, value_id); null when the table is absent. */
  readValueMap?(field: string): Promise<{ bug_id: number; value_id: number }[] | null>;
}
