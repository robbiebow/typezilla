import type { Warn } from './workflow';

/** A bug_see_also source row (Bugzilla 5.2): the URL lives in `value`. */
export interface SeeAlsoRow {
  bug_id: number;
  value: string | null;
}

/** A mapped see-also link: the source bug id and the URL, kept byte-for-byte. */
export interface MappedSeeAlso {
  bugId: number;
  url: string;
}

/**
 * Maps bug_see_also rows to BugSeeAlso inputs, preserving every non-empty URL
 * byte-for-byte in source order (the importer does not normalize URLs). Empty
 * and whitespace-only values are dropped with SEE_ALSO_EMPTY.
 */
export function mapSeeAlso(rows: SeeAlsoRow[], warn?: Warn): MappedSeeAlso[] {
  const out: MappedSeeAlso[] = [];
  for (const r of rows) {
    if (typeof r.value !== 'string' || r.value.trim() === '') {
      warn?.({
        code: 'SEE_ALSO_EMPTY',
        entity: 'seeAlso',
        sourceId: r.bug_id,
        message: `see-also for bug ${r.bug_id} is empty; not imported`,
      });
      continue;
    }
    out.push({ bugId: r.bug_id, url: r.value });
  }
  return out;
}
