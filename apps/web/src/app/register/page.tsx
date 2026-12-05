import { registerAction } from '../../lib/actions';
import { getLocale, getT } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

export default async function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  if (await firstParam(searchParams, 'sent')) {
    return (
      <>
        <h1>{t('register.title')}</h1>
        <p>{t('register.checkEmail')}</p>
      </>
    );
  }
  return (
    <>
      <h1>{t('register.title')}</h1>
      <ErrorAlert message={error} />
      <form action={registerAction} className="stack">
        <label>
          {t('register.email')} <input name="email" type="email" required />
        </label>
        <label>
          {t('register.password')} <input name="password" type="password" required minLength={8} />
        </label>
        <button type="submit">{t('register.submit')}</button>
      </form>
    </>
  );
}
