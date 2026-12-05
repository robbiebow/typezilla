import { getT } from '../lib/i18n';

/**
 * Renders a server-provided message. The message is passed through the
 * translator so server error codes localize; unknown strings fall back to
 * themselves.
 */
export async function ErrorAlert({ message }: { message: string | undefined }) {
  const t = await getT();
  return message ? (
    <p className="error" role="alert">
      {t(message)}
    </p>
  ) : null;
}
