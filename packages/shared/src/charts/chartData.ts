/**
 * M4 new-chart logic (Bugzilla 5.2 Bugzilla::Chart + collectstats.pl).
 *
 * Dates are ISO UTC calendar days. A line sums its constituent series by day;
 * a day on which none of its series has a sample is null. Date bounds are
 * inclusive. Collection follows (days_since_epoch + series_id) % frequency = 0;
 * frequency zero is paused.
 */
export type ChartPoint = { date: string; value: number };

export interface ChartInput {
  series: { id: number; name: string; points: ChartPoint[] }[];
  lines: { label: string; seriesIds: number[] }[];
  dateFrom?: string;
  dateTo?: string;
}

export interface ChartOutput {
  dates: string[];
  lines: { label: string; values: (number | null)[] }[];
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Days since the Unix epoch for an ISO UTC calendar day. */
export function epochDay(date: string): number {
  return Math.floor(
    Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))) /
      86_400_000,
  );
}

/** Collection cadence: a series is due when (epoch days + series id) % frequency === 0. */
export function isCollectionDue(seriesId: number, frequency: number, date: string): boolean {
  if (!ISO_DATE.test(date) || frequency <= 0) return false;
  return (epochDay(date) + seriesId) % frequency === 0;
}

export function buildChartData(input: ChartInput): ChartOutput {
  const { series, lines, dateFrom, dateTo } = input;
  const dates = new Set<string>();
  for (const s of series) {
    for (const p of s.points) {
      if (!ISO_DATE.test(p.date)) continue;
      if (dateFrom && p.date < dateFrom) continue;
      if (dateTo && p.date > dateTo) continue;
      dates.add(p.date);
    }
  }
  const sorted = [...dates].sort();
  const values = new Map<number, Map<string, number>>();
  for (const s of series) {
    const byDate = new Map<string, number>();
    for (const p of s.points) byDate.set(p.date, (byDate.get(p.date) ?? 0) + p.value);
    values.set(s.id, byDate);
  }
  return {
    dates: sorted,
    lines: lines.map((line) => ({
      label: line.label,
      values: sorted.map((date) => {
        let total = 0;
        let any = false;
        for (const id of line.seriesIds) {
          const v = values.get(id)?.get(date);
          if (v === undefined) continue;
          total += v;
          any = true;
        }
        return any ? total : null;
      }),
    })),
  };
}
