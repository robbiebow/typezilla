import Link from 'next/link';
import { getLocale, getT } from '../../../lib/i18n';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { firstParam, type SearchParams } from '../../../lib/search';

interface MetaProduct {
  id: number;
  name: string;
  components: { id: number; name: string }[];
  versions: { id: number; name: string }[];
  milestones: { id: number; name: string }[];
}

interface BugRow {
  id: number;
  summary: string;
  status: string;
  product: string;
}

interface Comment {
  id: number;
  text: string;
}

const OPEN_STATUSES = ['UNCONFIRMED', 'CONFIRMED', 'IN_PROGRESS', 'REOPENED'];
const CLOSED_STATUSES = ['RESOLVED', 'VERIFIED', 'CLOSED'];

async function commentWordsMatch(bugId: number, words: string): Promise<boolean> {
  const res = await apiAuthed<Page<Comment>>(`/rest/bug/${bugId}/comment`);
  if (!res.ok) return false;
  const lower = words.toLowerCase();
  return res.body.data.some((comment) => comment.text.toLowerCase().includes(lower));
}

/**
 * Specific bug search (`query.cgi`'s "specific bug search" mode): filter by
 * status (open/closed), product and words (summary or comment body).
 */
export default async function SpecificBugSearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getT();
  const locale = await getLocale();

  const statusFilter = (await firstParam(searchParams, 'status')) ?? '';
  const productFilter = (await firstParam(searchParams, 'product')) ?? '';
  const words = (await firstParam(searchParams, 'words')) ?? '';

  const metaRes = await apiAuthed<{ products: MetaProduct[] }>('/rest/search/meta');
  const products = metaRes.ok ? metaRes.body.products : [];

  const wordsLower = words.trim().toLowerCase();
  const statuses =
    statusFilter === 'closed' ? CLOSED_STATUSES : statusFilter === 'open' ? OPEN_STATUSES : null;

  const chartConditions: { field: string; operator: string; value: string }[][] = [];
  if (statuses) {
    chartConditions.push([
      ...statuses.map((status) => ({ field: 'status', operator: 'equals', value: status })),
    ]);
  }
  if (productFilter) {
    chartConditions.push([{ field: 'product', operator: 'equals', value: productFilter }]);
  }
  // Specific search is not an empty criterion; without any of status/product/words we render the form.
  const hasCriteria = Boolean(statuses) || Boolean(productFilter) || Boolean(wordsLower);

  let results: Page<BugRow> | null = null;
  let resultError: string | null = null;
  if (hasCriteria && (statuses || productFilter)) {
    const res = await apiAuthed<Page<BugRow>>(
      `/rest/bug?columns=id,summary,status,product&chart=${encodeURIComponent(JSON.stringify(chartConditions))}`,
    );
    if (res.ok) results = res.body;
    else resultError = errorMessage(res, locale);
  } else if (hasCriteria) {
    // Words only: the chart path cannot match comment bodies, so list then filter.
    const res = await apiAuthed<Page<BugRow>>(
      '/rest/bug?columns=id,summary,status,product&limit=50',
    );
    if (res.ok) results = res.body;
    else resultError = errorMessage(res, locale);
  }

  if (results && wordsLower) {
    const matching: BugRow[] = [];
    await Promise.all(
      results.data.map(async (bug) => {
        const inSummary = bug.summary.toLowerCase().includes(wordsLower);
        const inComment = inSummary ? false : await commentWordsMatch(bug.id, wordsLower);
        if (inSummary || inComment) matching.push(bug);
      }),
    );
    results = { ...results, data: matching, total: matching.length };
  }

  return (
    <>
      <h1>{t('search.specific.heading')}</h1>
      <p>
        <Link href="/search">{t('search.advanced.heading')}</Link>
      </p>
      <form method="get" action="/search/specific" className="stack">
        <label>
          {t('search.specific.status')}{' '}
          <select name="status" defaultValue={statusFilter || 'all'}>
            <option value="all">{t('search.specific.statusAll')}</option>
            <option value="open">{t('search.specific.statusOpen')}</option>
            <option value="closed">{t('search.specific.statusClosed')}</option>
          </select>
        </label>
        <label>
          {t('search.specific.product')}{' '}
          <select name="product" defaultValue={productFilter}>
            <option value="">{t('search.specific.allProducts')}</option>
            {products.map((product) => (
              <option key={product.id} value={product.name}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('search.specific.words')} <input name="words" defaultValue={words} />
        </label>
        <button type="submit">{t('search.specific.search')}</button>
      </form>
      {resultError ? <p className="error">{resultError}</p> : null}
      {results ? (
        <>
          {results.data.length === 0 ? (
            <p>{t('search.specific.noMatches')}</p>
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
