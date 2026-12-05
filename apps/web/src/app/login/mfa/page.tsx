import {
  mfaActivateAction,
  mfaEnrollAction,
  mfaRecoveryAction,
  mfaVerifyAction,
} from '../../../lib/actions';
import { getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

/**
 * The two-factor login step: verifies a TOTP (or recovery) code for an
 * MFA-required login, or guides a member of an MFA-required group through
 * enrollment (`enroll=1`) and activation (`secret`).
 */
export default async function MfaLoginPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const token = (await firstParam(searchParams, 'token')) ?? '';
  const enroll = (await firstParam(searchParams, 'enroll')) === '1';
  const secret = await firstParam(searchParams, 'secret');
  const otpauthUrl = await firstParam(searchParams, 'url');
  const from = await firstParam(searchParams, 'from');
  const error = await firstParam(searchParams, 'error');
  return (
    <>
      <h1>{secret || enroll ? t('login.mfaEnrollTitle') : t('login.mfaTitle')}</h1>
      <ErrorAlert message={error} />
      {secret ? (
        <>
          <p>{t('login.mfaActivatePrompt')}</p>
          <p>
            {t('login.mfaSecret')}: <code>{secret}</code>
            {otpauthUrl && (
              <>
                {' '}
                (<a href={otpauthUrl}>{otpauthUrl}</a>)
              </>
            )}
          </p>
          <form action={mfaActivateAction} className="stack">
            <input type="hidden" name="mfaToken" value={token} />
            <input type="hidden" name="from" value={from ?? ''} />
            <label>
              {t('login.mfaCode')}{' '}
              <input name="code" inputMode="numeric" pattern="[0-9]*" required />
            </label>
            <button type="submit">{t('login.mfaActivate')}</button>
          </form>
        </>
      ) : enroll ? (
        <>
          <p>{t('login.mfaEnrollPrompt')}</p>
          <form action={mfaEnrollAction}>
            <input type="hidden" name="mfaToken" value={token} />
            <input type="hidden" name="from" value={from ?? ''} />
            <button type="submit">{t('login.mfaEnrollStart')}</button>
          </form>
        </>
      ) : (
        <>
          <p>{t('login.mfaPrompt')}</p>
          <form action={mfaVerifyAction} className="stack">
            <input type="hidden" name="mfaToken" value={token} />
            <label>
              {t('login.mfaCode')}{' '}
              <input name="code" inputMode="numeric" pattern="[0-9]*" required />
            </label>
            <button type="submit">{t('login.mfaSubmit')}</button>
          </form>
          <p>{t('login.mfaRecoveryPrompt')}</p>
          <form action={mfaRecoveryAction} className="stack">
            <input type="hidden" name="mfaToken" value={token} />
            <label>
              {t('login.mfaRecoveryCode')} <input name="code" required />
            </label>
            <button type="submit">{t('login.mfaRecoverySubmit')}</button>
          </form>
        </>
      )}
    </>
  );
}
