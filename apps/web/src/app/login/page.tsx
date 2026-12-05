import { loginAction } from '../../lib/actions';
import { getT } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const error = await firstParam(searchParams, 'error');
  const activated = await firstParam(searchParams, 'activated');
  const mfaActivated = (await firstParam(searchParams, 'mfa')) === 'activated';
  return (
    <>
      <h1>{t('login.title')}</h1>
      {activated && <p>{t('login.activated')}</p>}
      {mfaActivated && <p>{t('login.mfaActivated')}</p>}
      <ErrorAlert message={error} />
      <form action={loginAction} className="stack">
        <label>
          {t('login.email')} <input name="email" type="email" required />
        </label>
        <label>
          {t('login.password')} <input name="password" type="password" required />
        </label>
        <button type="submit">{t('login.submit')}</button>
      </form>
    </>
  );
}
