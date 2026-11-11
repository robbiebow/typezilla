/**
 * CSS bar widths for the /reports table (M4 Wave B): a bar row's `width` as a
 * percentage of the largest group count.
 */
export function barWidth(count: number, max: number): string {
  if (count <= 0 || max <= 0) return '0%';
  return `${Math.min(100, Math.round((100 * count) / max))}%`;
}
