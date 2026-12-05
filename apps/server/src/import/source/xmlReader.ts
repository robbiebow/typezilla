import { readFileSync } from 'node:fs';
import {
  DEFAULT_KEYWORD_IDS,
  parseBugzillaXmlByBug,
  type DependencyRow,
  type ParsedBug,
} from '@typezilla/shared';
import { SOURCE_COLUMNS } from './columns';
import type { SchemaInfo, SourceReader, SourceRow } from './reader';

/**
 * XML-backed SourceReader for `--from-xml` (small adapter; the M2 writers and ImportMap stay
 * untouched). `open()` parses the Bugzilla XML export via `parseBugzillaXmlByBug`
 * (@typezilla/shared); `readTable` then serves the M2 source-table rows:
 *
 *   bugs, longdescs, attachments, flags, cc, keywords, dependencies, keyworddefs
 *
 * and an empty stream for every other Bugzilla table (the XML dump carries bug data only).
 *
 * Two impedance matches live here (report of task 13):
 * - **Dependencies:** the parser yields half rows (`{ blocked: null, dependson: n }` for a
 *   `<dependson>` element), where the null side is the owning bug. The `dependencies` table rows
 *   the writers consume carry both sides, so the null side is filled with the owning bug id.
 * - **Keywords:** the parser resolves keyword names to source `keywordid`s through the
 *   deterministic `DEFAULT_KEYWORD_IDS` catalog (fixture `keyworddefs`). This reader synthesizes
 *   the matching `keyworddefs` rows so `writeTaxonomy` creates the keywords and ImportMap remaps
 *   the ids exactly as for a MySQL source.
 *
 * `inspectSchema` reports the full Bugzilla 5 schema (SOURCE_COLUMNS): the XML is a Bugzilla
 * dump, so preflight sees the expected tables and treats the ones the dump does not carry as
 * empty. `fetchBlob` returns null — XML exports carry no binary attachment payloads.
 */
export class XmlSourceReader implements SourceReader {
  #path: string;
  #bugs: ParsedBug[] = [];

  constructor(path: string) {
    this.#path = path;
  }

  async open(): Promise<void> {
    this.#bugs = parseBugzillaXmlByBug(readFileSync(this.#path, 'utf8'));
  }

  close(): Promise<void> {
    return Promise.resolve();
  }

  /** XML exports carry bug data only; user preference tables (email_setting, …) are absent. */
  async hasTable(table: string): Promise<boolean> {
    return [
      'bugs',
      'longdescs',
      'attachments',
      'flags',
      'cc',
      'keywords',
      'dependencies',
      'keyworddefs',
    ].includes(table);
  }

  async *readTable(table: string): AsyncIterable<SourceRow> {
    for (const b of this.#bugs) {
      switch (table) {
        case 'bugs':
          yield b.bug;
          break;
        case 'longdescs':
          yield* b.comments;
          break;
        case 'attachments':
          yield* b.attachments;
          break;
        case 'flags':
          yield* b.flags;
          break;
        case 'cc':
          yield* b.cc;
          break;
        case 'keywords':
          yield* b.keywords;
          break;
        case 'dependencies':
          for (const d of this.#dependencyRows(b)) yield d;
          break;
        default:
          break;
      }
    }
    if (table === 'keyworddefs') {
      const names = new Map<number, string>();
      for (const [name, id] of Object.entries(DEFAULT_KEYWORD_IDS)) names.set(id, name);
      const used = new Set<number>();
      for (const b of this.#bugs) for (const k of b.keywords) used.add(k.keywordid);
      for (const id of [...used].sort((x, y) => x - y))
        yield { id, name: names.get(id) ?? String(id) };
    }
  }

  /** Half rows -> complete `dependencies(blocked, dependson)` rows: the null side is the bug. */
  #dependencyRows(b: ParsedBug): { blocked: number; dependson: number }[] {
    return b.dependencies.map((d: DependencyRow) => ({
      blocked: d.blocked ?? b.bug.bug_id,
      dependson: d.dependson ?? b.bug.bug_id,
    }));
  }

  async fetchBlob(): Promise<Buffer | null> {
    return null;
  }

  async inspectSchema(): Promise<SchemaInfo> {
    const columns = Object.entries(SOURCE_COLUMNS).flatMap(([table, cols]) =>
      cols.map((column) => ({ table, column, charset: 'utf8' })),
    );
    return { columns, maxAllowedPacket: 256 * 1024 * 1024 };
  }
}
