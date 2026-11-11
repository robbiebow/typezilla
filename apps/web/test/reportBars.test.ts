/**
 * M4 Wave B task 9. Contract for the builder (`apps/web/src/lib/reportBars.ts`, following
 * the exportCsv.ts lib-helper convention — the page-level render of `/reports` is a
 * server component using next/headers, so the tested unit is the pure helper):
 *
 * `barWidth(count: number, max: number): string` — the CSS `width` percentage for a
 * report bar row, where `max` is the largest group count:
 * - `Math.round(100 * count / max)` percent, clamped to [0, 100], rendered as `"<n>%"`.
 * - `count <= 0` or `max <= 0` (all counts zero) → `"0%"` — never NaN or Infinity.
 */
import { describe, expect, it } from 'vitest';
import { barWidth } from '../src/lib/reportBars';

describe('barWidth', () => {
  it('returns the count as a percent of the max', () => {
    expect(barWidth(5, 10)).toBe('50%');
  });

  it('returns 100% when the count is the max', () => {
    expect(barWidth(10, 10)).toBe('100%');
  });

  it('rounds to the nearest whole percent', () => {
    expect(barWidth(1, 3)).toBe('33%');
    expect(barWidth(2, 3)).toBe('67%');
  });

  it('returns 0% for a zero count', () => {
    expect(barWidth(0, 10)).toBe('0%');
  });

  it('returns 0% when the max is zero (no rows)', () => {
    expect(barWidth(0, 0)).toBe('0%');
  });

  it('clamps counts above the max to 100%', () => {
    expect(barWidth(12, 10)).toBe('100%');
  });
});
