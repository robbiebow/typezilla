'use client';
import { useActionState } from 'react';
import { t, type Locale } from '@typezilla/shared';
import { mfaActivateAction } from '../../../lib/actions';

interface ActivateFormProps {
  token: string;
  from?: string;
  locale: Locale;
}

/** Activate form: surfaces the one-time recovery codes from the server action. */
export function ActivateForm({ token, from, locale }: ActivateFormProps) {
  const tr = (key: string) => t(key, undefined, locale);
  const [state, formAction, pending] = useActionState(
    async (_prev: { recoveryCodes: string[] } | null, form: FormData) => mfaActivateAction(form),
    null as { recoveryCodes: string[] } | null,
  );
  if (state?.recoveryCodes?.length) {
    const target = from === 'profile' ? '/profile' : '/login?mfa=activated';
    return (
      <div className="stack">
        <h2>{tr('login.mfaRecoveryCodesTitle')}</h2>
        <p>{tr('login.mfaRecoveryCodesPrompt')}</p>
        <ul>
          {state.recoveryCodes.map((code) => (
            <li key={code}>
              <code>{code}</code>
            </li>
          ))}
        </ul>
        <p>{tr('login.mfaRecoveryCodesOnce')}</p>
        <a href={target}>{tr('login.mfaContinue')}</a>
      </div>
    );
  }
  return (
    <form action={formAction} className="stack">
      <input type="hidden" name="mfaToken" value={token} />
      <input type="hidden" name="from" value={from ?? ''} />
      <label>
        {tr('login.mfaCode')} <input name="code" inputMode="numeric" pattern="[0-9]*" required />
      </label>
      <button type="submit" disabled={pending}>
        {tr('login.mfaActivate')}
      </button>
    </form>
  );
}
