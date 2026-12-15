import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';

async function allParams(searchParams: SearchParams, name: string): Promise<string[]> {
  const value = (await searchParams)[name];
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}
import { ErrorAlert } from '../ErrorAlert';
import { toggleSeriesSubscriptionAction } from '../../lib/actions';

/**
 * M4 charts/series (`chart.cgi`): check saved series, add them to a chart,
 * and toggle a per-user subscription. The chart renders from the
 * request-scoped `/rest/chart/data` endpoint (never from live bugs).
 */

interface Series {
  id: number;
  name: string;
  subscribed: boolean;
  isPublic: boolean;
}

interface ChartLine {
  label: string;
  values: (number | null)[];
}
interface ChartData {
  dates: string[];
  lines: ChartLine[];
}

interface SeriesChart {
  seriesId: number;
  data: ChartData;
}

export default async function ChartsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const linesParam = await allParams(searchParams, 'lines');
  const lineIds = linesParam
    .flatMap((v) => v.split(','))
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
  const requestedLabel = await firstParam(searchParams, 'label');

  const listed = await apiAuthed<Page<Series>>('/rest/series');
  const series = listed.ok ? listed.body.data : [];
  const seriesById = new Map(series.map((s) => [s.id, s]));

  const charts: SeriesChart[] = [];
  let chartError: string | null = null;
  if (lineIds.length > 0) {
    const results = await Promise.all(
      lineIds.map(async (id) => {
        const label = requestedLabel ?? seriesById.get(id)?.name ?? t('charts.title');
        const res = await apiAuthed<ChartData>(
          `/rest/chart/data?line=${id}&label=${encodeURIComponent(label)}`,
        );
        return { id, res };
      }),
    );
    for (const { id, res } of results) {
      if (res.ok) charts.push({ seriesId: id, data: res.body });
      else if (!chartError) chartError = errorMessage(res, locale);
    }
  }

  return (
    <>
      <h1>{t('charts.heading')}</h1>
      <p>
        <a href="/reports/weekly">{t('weekly.heading')}</a>
      </p>
      {series.length === 0 ? (
        <p>{t('charts.noSeries')}</p>
      ) : (
        <form method="get">
          {series.map((s) => (
            <label key={s.id}>
              <input
                type="checkbox"
                name="lines"
                value={s.id}
                defaultChecked={lineIds.includes(s.id)}
              />{' '}
              {s.name}
            </label>
          ))}
          <button type="submit">{t('charts.addToChart')}</button>
        </form>
      )}
      <ErrorAlert message={chartError ?? undefined} />
      {charts.map(({ seriesId, data }) => {
        const line = data.lines[0];
        if (!line) return null;
        const max = Math.max(1, ...line.values.map((v) => v ?? 0));
        return (
          <section key={seriesId}>
            <h2>{line.label}</h2>
            <svg role="img" aria-label={line.label} viewBox="0 0 100 40">
              {data.dates.length === 0 ? null : (
                <polyline
                  fill="none"
                  stroke="#3b6ea5"
                  strokeWidth="2"
                  points={data.dates
                    .map((date, i) => {
                      const value = line.values[i] ?? 0;
                      const x = data.dates.length === 1 ? 50 : (i / (data.dates.length - 1)) * 100;
                      const y = 38 - (value / max) * 36;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              )}
            </svg>
            {data.dates.length === 0 ? (
              <p>{t('charts.noSeries')}</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>{line.label}</th>
                    <th>{t('weekly.weekEnding')}</th>
                    <th>{t('weekly.open')}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.dates.map((date, i) => (
                    <tr key={date}>
                      <td>{line.label}</td>
                      <td>{date}</td>
                      <td>{line.values[i] ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        );
      })}
      {lineIds.length > 0 && seriesById.get(lineIds[0]) ? (
        <form action={toggleSeriesSubscriptionAction}>
          <input type="hidden" name="lines" value={lineIds.join(',')} />
          <input type="hidden" name="seriesId" value={lineIds[0]} />
          <input
            type="hidden"
            name="subscribed"
            value={seriesById.get(lineIds[0])?.subscribed ? '1' : '0'}
          />
          <button type="submit">
            {seriesById.get(lineIds[0])?.subscribed
              ? t('charts.unsubscribe')
              : t('charts.subscribe')}
          </button>
        </form>
      ) : null}
    </>
  );
}
