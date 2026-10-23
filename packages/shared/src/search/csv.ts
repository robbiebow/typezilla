function cell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const s = String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Serializes rows to RFC 4180 CSV (CRLF separated, no trailing newline). */
export function bugsToCSV(bugs: Record<string, unknown>[], columns: string[]): string {
  const rows = [columns.map(cell), ...bugs.map((b) => columns.map((c) => cell(b[c])))];
  return rows.map((r) => r.join(',')).join('\r\n');
}
