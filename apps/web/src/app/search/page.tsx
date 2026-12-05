import Link from 'next/link';
import { getLocale, getT } from '../../lib/i18n';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { firstParam, type SearchParams } from '../../lib/search';
import { exportCsvHref } from '../../lib/exportCsv';
import { CHART_FIELDS, OPERATORS } from '@typezilla/shared';
import { AdvancedSearchForm } from './AdvancedSearchForm';

interface BugRow {
  id: number;
  summary: string;
}

interface MetaResponse {
  fields: { name: string; label: string; operators: string[] }[];
  historyFields: { name: string; label: string }[];
  savedSearches: { id: number; name: string; chart: unknown }[];
}

/** A test-side JSON chart on the `chart` param, or legacy `chart=<field>` form params. */
function isChartJson(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed);
  } catch {
    return false;
  }
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();

  const chartParam = await firstParam(searchParams, 'chart');
  const operatorParam = (await firstParam(searchParams, 'operator')) ?? 'equals';
  const valueParam = (await firstParam(searchParams, 'value')) ?? '';
  const quicksearch = (await firstParam(searchParams, 'quicksearch')) ?? '';
  const savedSearchId = (await firstParam(searchParams, 'savedSearchId')) ?? '';

  // Advanced-search metadata: the form's fields and saved-search choices.
  const metaRes = await apiAuthed<MetaResponse>('/rest/search/meta');
  const meta = metaRes.ok ? metaRes.body : null;

  // Results for the current search.
  let results: Page<BugRow> | null = null;
  let resultError: string | null = null;
  if (chartParam && !quicksearch && !savedSearchId) {
    if (isChartJson(chartParam)) {
      // Advanced form submission (chart JSON).
      const res = await apiAuthed<Page<BugRow>>(
        `/rest/bug?columns=id,summary&chart=${encodeURIComponent(chartParam)}`,
      );
      if (res.ok) {
        results = res.body;
      } else {
        resultError = errorMessage(res, locale);
      }
    } else {
      // Legacy `chart=<field>` form (direct deep links).
      const chart = JSON.stringify([
        [{ field: chartParam, operator: operatorParam, value: valueParam }],
      ]);
      const res = await apiAuthed<Page<BugRow>>(
        `/rest/bug?columns=id,summary&chart=${encodeURIComponent(chart)}`,
      );
      if (res.ok) {
        results = res.body;
      } else {
        resultError = errorMessage(res, locale);
      }
    }
  }
  if (quicksearch && !chartParam && !savedSearchId) {
    const res = await apiAuthed<Page<BugRow>>(
      `/rest/bug?columns=id,summary&quicksearch=${encodeURIComponent(quicksearch)}`,
    );
    if (res.ok) results = res.body;
    else resultError = errorMessage(res, locale);
  }
  if (savedSearchId && !chartParam) {
    const saved = await apiAuthed<{ id: number; name: string; chart: unknown }>(
      `/rest/saved-search/${encodeURIComponent(savedSearchId)}`,
    );
    if (saved.ok && saved.body?.chart) {
      const res = await apiAuthed<Page<BugRow>>(
        `/rest/bug?columns=id,summary&chart=${encodeURIComponent(JSON.stringify(saved.body.chart))}`,
      );
      if (res.ok) results = res.body;
      else resultError = errorMessage(res, locale);
    } else {
      resultError = errorMessage(saved, locale);
    }
  }

  const csvHref = exportCsvHref(
    savedSearchId
      ? { savedSearchId: Number(savedSearchId) }
      : quicksearch
        ? { quicksearch }
        : chartParam && isChartJson(chartParam)
          ? { chart: chartParam }
          : {
              chart: JSON.stringify([
                [{ field: chartParam ?? 'summary', operator: operatorParam, value: valueParam }],
              ]),
            },
  );

  return (
    <>
      <h1>{t('search.advanced.heading')}</h1>
      <p>
        <Link href="/search/specific">{t('search.advanced.specificBugSearch')}</Link>
      </p>
      <AdvancedSearchForm
        fields={CHART_FIELDS}
        operators={OPERATORS}
        historyFields={meta?.historyFields ?? []}
        savedSearches={meta?.savedSearches ?? []}
        labels={{
          heading: t('search.advanced.heading'),
          quickSearch: t('search.advanced.quickSearch'),
          addOrCondition: t('search.advanced.addOrCondition'),
          addAndGroup: t('search.advanced.addAndGroup'),
          history: t('search.advanced.history'),
          historyNote: t('search.advanced.historyNote'),
          savedSearch: t('search.advanced.savedSearch'),
          none: t('reports.none'),
          field: t('search.advanced.field', { n: '{n}' }),
          operator: t('search.advanced.operator', { n: '{n}' }),
          value: t('search.advanced.value', { n: '{n}' }),
          search: t('search.advanced.search'),
        }}
      />
      {resultError ? <p className="error">{resultError}</p> : null}
      {results ? (
        <>
          <a href={csvHref}>{t('search.exportCsv')}</a>
          <h2>{t('search.advanced.heading')}</h2>
          {results.total === 0 ? (
            <p>{t('search.noBugs')}</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>{t('search.colId')}</th>
                  <th>{t('search.colSummary')}</th>
                </tr>
              </thead>
              <tbody>
                {results.data.map((bug) => (
                  <tr key={bug.id}>
                    <td>
                      <Link href={`/bugs/${bug.id}`}>{bug.id}</Link>
                    </td>
                    <td>{bug.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : null}
    </>
  );
}
