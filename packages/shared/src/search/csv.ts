function cell(value: unknown): string {
  if (value === null || value === undefined) return '';
  // OWASP CSV-injection: values starting with `=`, `+`, `-`, `@`, tab or CR are
  // prefixed with `'` so spreadsheet apps treat them as text (false positives accepted).
  const s = String(value);
  const escaped = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\r\n]/.test(escaped) ? `"${escaped.replace(/"/g, '""')}"` : escaped;
}

/** Serializes rows to RFC 4180 CSV (CRLF separated, no trailing newline). */
export function bugsToCSV(bugs: Record<string, unknown>[], columns: string[]): string {
  const rows = [columns.map(cell), ...bugs.map((b) => columns.map((c) => cell(b[c])))];
  return rows.map((r) => r.join(',')).join('\r\n');
}
