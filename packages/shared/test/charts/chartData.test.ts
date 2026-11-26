/**
 * M4 new-chart logic (Bugzilla 5.2 Bugzilla::Chart + collectstats.pl).
 *
 * Builder contract: packages/shared/src/charts/chartData.ts exports
 *   buildChartData(input: {
 *     series: { id: number; name: string; points: { date: string; value: number }[] }[];
 *     lines: { label: string; seriesIds: number[] }[];
 *     dateFrom?: string;
 *     dateTo?: string;
 *   }): { dates: string[]; lines: { label: string; values: (number|null)[] }[] }
 *   isCollectionDue(seriesId: number, frequency: number, date: string): boolean
 *
 * Dates are ISO UTC calendar days. A line sums its constituent series by day;
 * a day on which none of its series has a sample is null. Date bounds are
 * inclusive. Collection follows (days_since_epoch + series_id) % frequency = 0;
 * frequency zero is paused.
 */
import { describe, expect, it } from 'vitest';

type Point = { date: string; value: number };
type ChartInput = {
  series: { id: number; name: string; points: Point[] }[];
  lines: { label: string; seriesIds: number[] }[];
  dateFrom?: string;
  dateTo?: string;
};
type ChartLogic = {
  buildChartData(input: ChartInput): {
    dates: string[];
    lines: { label: string; values: (number | null)[] }[];
  };
  isCollectionDue(seriesId: number, frequency: number, date: string): boolean;
};

async function chartLogic(): Promise<ChartLogic> {
  const modulePath = '../../src/charts/chartData';
  try {
    return await import(modulePath);
  } catch {
    throw new Error('shared chart data and collection-cadence logic is not implemented');
  }
}

describe('buildChartData', () => {
  it('sums multiple series in one line by ISO date and sorts the date axis', async () => {
    const { buildChartData } = await chartLogic();
    const input: ChartInput = {
      series: [
        { id: 1, name: 'Open', points: [{ date: '2026-01-09', value: 4 }, { date: '2026-01-08', value: 2 }] },
        { id: 2, name: 'Unconfirmed', points: [{ date: '2026-01-08', value: 3 }, { date: '2026-01-09', value: 5 }] },
      ],
      lines: [{ label: 'All open', seriesIds: [1, 2] }],
    };

    expect(buildChartData(input)).toEqual({
      dates: ['2026-01-08', '2026-01-09'],
      lines: [{ label: 'All open', values: [5, 9] }],
    });
  });

  it('uses zero for a missing constituent sample but null when the whole line has no sample', async () => {
    const { buildChartData } = await chartLogic();
    const input: ChartInput = {
      series: [
        { id: 1, name: 'Open', points: [{ date: '2026-01-08', value: 2 }] },
        { id: 2, name: 'Other', points: [{ date: '2026-01-09', value: 7 }] },
      ],
      lines: [{ label: 'Combined', seriesIds: [1, 2] }],
    };

    expect(buildChartData(input)).toEqual({
      dates: ['2026-01-08', '2026-01-09'],
      lines: [{ label: 'Combined', values: [2, 7] }],
    });
    expect(buildChartData({ ...input, lines: [{ label: 'Empty', seriesIds: [] }] }).lines[0].values)
      .toEqual([null, null]);
  });

  it('applies inclusive date bounds without inventing intermediate daily samples', async () => {
    const { buildChartData } = await chartLogic();
    const result = buildChartData({
      series: [{ id: 1, name: 'Open', points: [
        { date: '2026-01-07', value: 1 },
        { date: '2026-01-08', value: 2 },
        { date: '2026-01-10', value: 4 },
        { date: '2026-01-11', value: 8 },
      ] }],
      lines: [{ label: 'Open', seriesIds: [1] }],
      dateFrom: '2026-01-08',
      dateTo: '2026-01-10',
    });

    expect(result).toEqual({
      dates: ['2026-01-08', '2026-01-10'],
      lines: [{ label: 'Open', values: [2, 4] }],
    });
  });

  it('keeps summed lines independent and returns an empty chart for no series', async () => {
    const { buildChartData } = await chartLogic();
    const input: ChartInput = {
      series: [{ id: 1, name: 'One', points: [{ date: '2026-01-08', value: 2 }] }],
      lines: [
        { label: 'First', seriesIds: [1] },
        { label: 'Twice', seriesIds: [1, 1] },
      ],
    };

    expect(buildChartData(input).lines).toEqual([
      { label: 'First', values: [2] },
      { label: 'Twice', values: [4] },
    ]);
    expect(buildChartData({ series: [], lines: [] })).toEqual({ dates: [], lines: [] });
  });
});

describe('isCollectionDue', () => {
  it('uses the series id to distribute weekly collection across UTC epoch days', async () => {
    const { isCollectionDue } = await chartLogic();
    // 2026-01-08 is UTC epoch day 20461, which is divisible by seven.
    expect(isCollectionDue(0, 7, '2026-01-08')).toBe(true);
    expect(isCollectionDue(1, 7, '2026-01-08')).toBe(false);
    expect(isCollectionDue(0, 7, '2026-01-15')).toBe(true);
  });

  it('treats frequency zero as paused and frequency one as due every day', async () => {
    const { isCollectionDue } = await chartLogic();
    expect(isCollectionDue(3, 0, '2026-01-08')).toBe(false);
    expect(isCollectionDue(3, 1, '2026-01-08')).toBe(true);
  });
});
