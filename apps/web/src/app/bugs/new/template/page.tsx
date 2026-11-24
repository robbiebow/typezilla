import { Fragment } from 'react';
import Link from 'next/link';
import { getT } from '../../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../../lib/search';
import { TEMPLATE_FIELDS } from '../../../../lib/bugTemplate';

/**
 * A bookmarkable bug template: the captured new-bug form state, shown as a
 * summary with a link back to the prefilled form. Nothing is created here.
 */
export default async function TemplatePage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const params: Record<string, string> = {};
  for (const key of TEMPLATE_FIELDS) {
    const value = await firstParam(searchParams, key);
    if (value !== undefined && value !== '') params[key] = value;
  }
  const query = new URLSearchParams(params).toString();
  return (
    <>
      <h1>{t('bugs.template.heading')}</h1>
      <dl>
        {Object.entries(params).map(([key, value]) => (
          <Fragment key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </dl>
      <Link href={`/bugs/new?${query}`}>{t('bugs.template.open')}</Link>
    </>
  );
}
