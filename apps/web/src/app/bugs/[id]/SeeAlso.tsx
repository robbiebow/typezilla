'use client';
import { useState } from 'react';
import { t, type Locale } from '@typezilla/shared';
import { normalizeSeeAlsoUrl } from '@typezilla/shared/seeAlso';
import { addSeeAlsoAction, removeSeeAlsoAction } from '../../../lib/actions';

/**
 * Tracker classification for the list. Stored URLs are normalized at write
 * time, but imported rows are kept verbatim and may not re-normalize; those
 * list as Generic instead of failing the page render.
 */
function trackerOf(url: string): string {
  try {
    return normalizeSeeAlsoUrl(url).tracker;
  } catch {
    return 'Generic';
  }
}

/**
 * Anchor href for a stored link, or null when the value is not a safe
 * HTTP(S) URL (imported rows may carry javascript:/data: payloads). The
 * stored text itself is never rewritten.
 */
function safeHref(url: string): string | null {
  try {
    normalizeSeeAlsoUrl(url);
    return url;
  } catch {
    return null;
  }
}

/**
 * See Also section on the bug detail (M3). The list and `enabled` flag are
 * server-rendered; after each successful write the action redirects, so the
 * fresh render surfaces reciprocal local rows. Add failures return the error
 * message to this component instead of redirecting, so the entered URL stays
 * in the form.
 */
export function SeeAlso({
  bugId,
  links,
  enabled,
  locale,
}: {
  bugId: number;
  links: string[];
  enabled: boolean;
  locale: Locale;
}) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async (form: FormData) => {
    const result = await addSeeAlsoAction(bugId, form);
    if (result?.error) setError(result.error);
  };

  return (
    <>
      {links.length > 0 ? (
        <ul>
          {links.map((link) => {
            const href = safeHref(link);
            return (
              <li key={link}>
                {href !== null ? <a href={href}>{link}</a> : link}{' '}
                {t('bug.seeAlsoTracker', { tracker: trackerOf(link) }, locale)}
                {enabled && (
                  <form
                    style={{ display: 'inline' }}
                    action={removeSeeAlsoAction.bind(null, bugId, link)}
                  >
                    <button type="submit">{t('bug.remove', undefined, locale)}</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p>{t('bug.seeAlsoEmpty', undefined, locale)}</p>
      )}
      {enabled ? (
        <form className="stack" action={submit}>
          <label>
            {t('bug.seeAlsoUrl', undefined, locale)}{' '}
            <input
              name="url"
              type="text"
              required
              value={url}
              onChange={(event) => setUrl(event.target.value)}
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit">{t('bug.addSeeAlso', undefined, locale)}</button>
        </form>
      ) : (
        <p>{t('bug.seeAlsoDisabled', undefined, locale)}</p>
      )}
    </>
  );
}
