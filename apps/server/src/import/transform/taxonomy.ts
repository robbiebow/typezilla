export interface ClassificationRow {
  id: number;
  name: string;
  /** Bugzilla 5.2 columns; absent on older sources. */
  description?: string | null;
  sortkey?: number;
}

export function mapClassification(row: ClassificationRow): {
  name: string;
  description: string | null;
  sortkey: number;
} {
  return { name: row.name, description: row.description ?? null, sortkey: row.sortkey ?? 0 };
}
