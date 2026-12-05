import { stopImpersonatingAction } from '../lib/actions';

/**
 * The "acting as" banner shown while an admin impersonates another user. The
 * translated message and button label are passed in by the root layout (which
 * owns the translator); the stop form posts the server action.
 */
export function ImpersonationBanner({
  message,
  stopLabel,
}: {
  message: string;
  stopLabel: string;
}) {
  return (
    <div role="status" className="impersonation-banner">
      {message}{' '}
      <form action={stopImpersonatingAction}>
        <button type="submit">{stopLabel}</button>
      </form>
    </div>
  );
}
