import { z } from 'zod';

/**
 * See Also URL validation, normalization and tracker classification (M3).
 *
 * A see-also URL is an absolute HTTP(S) URL without credentials, at most 255
 * characters after normalization. Recognized trackers are canonicalized so
 * equivalent bug links collapse to one stored row; unrecognized URLs are kept
 * verbatim as Generic.
 */

export type SeeAlsoTracker =
  | 'Bugzilla'
  | 'Launchpad'
  | 'Jira'
  | 'Google'
  | 'RT'
  | 'SourceForge'
  | 'Generic';

export interface NormalizedSeeAlsoUrl {
  tracker: SeeAlsoTracker;
  url: string;
}

/** Raised when a see-also URL is not acceptable; `too_long` is checked last. */
export class SeeAlsoUrlError extends Error {
  constructor(
    public readonly reason: 'invalid' | 'too_long',
    message: string,
  ) {
    super(message);
    this.name = 'SeeAlsoUrlError';
  }
}

const MAX_SEE_ALSO_URL_LENGTH = 255;

function invalid(message: string): never {
  throw new SeeAlsoUrlError('invalid', message);
}

/** Positive integer query value, or null when absent or not one. */
function positiveInt(value: string | null): number | null {
  if (value === null || !/^\d+$/.test(value) || Number(value) <= 0) return null;
  return Number(value);
}

/**
 * Classifies a parsed HTTP(S) URL and returns its canonical form. Known
 * trackers missing their required parts are `invalid`, never Generic.
 */
function classifyTracker(url: URL): NormalizedSeeAlsoUrl {
  // Bugzilla: any */show_bug.cgi URL; only the positive numeric id survives.
  if (url.pathname.endsWith('/show_bug.cgi') || url.pathname === 'show_bug.cgi') {
    const id = positiveInt(url.searchParams.get('id'));
    if (id === null) invalid('Bugzilla URL must have a positive numeric id');
    return { tracker: 'Bugzilla', url: `${url.origin}${url.pathname}?id=${id}` };
  }
  // Launchpad: /bugs/<id> or <distro>/+bug/<id> on any launchpad.net host.
  if (url.hostname === 'launchpad.net' || url.hostname.endsWith('.launchpad.net')) {
    const match =
      /^\/bugs\/([^/]+)$/.exec(url.pathname) ?? /^\/.+\/\+bug\/([^/]+)$/.exec(url.pathname);
    if (match) {
      const id = positiveInt(match[1]);
      if (id === null) invalid('Launchpad URL must have a positive numeric bug id');
      return { tracker: 'Launchpad', url: `https://launchpad.net/bugs/${id}` };
    }
  }
  // Jira: a terminal /browse/<KEY>-<id> URL; query and fragment are dropped.
  if (/^\/browse(\/|$)/.test(url.pathname)) {
    const key = /^\/browse\/([^/?#]+)$/.exec(url.pathname)?.[1];
    if (key === undefined || !/^[A-Za-z][A-Za-z0-9]*-\d+$/.test(key))
      invalid('Jira URL must be /browse/<KEY>-<id>');
    return { tracker: 'Jira', url: `${url.origin}${url.pathname}` };
  }
  // Google Code: /p/<project>/issues/detail?id=<id>, canonical scheme HTTP.
  if (
    url.hostname === 'code.google.com' &&
    /^\/p\/[^/]+\/issues\/detail$/.test(url.pathname)
  ) {
    const id = positiveInt(url.searchParams.get('id'));
    if (id === null) invalid('Google Code URL must have a positive numeric id');
    return {
      tracker: 'Google',
      url: `http://code.google.com${url.pathname}?id=${id}`,
    };
  }
  // RT: Ticket/Display.html or Public/Bug/Display.html with only the id kept.
  if (/^\/(?:Ticket|Public\/Bug)\/Display\.html$/.test(url.pathname)) {
    const id = positiveInt(url.searchParams.get('id'));
    if (id === null) invalid('RT URL must have a positive numeric id');
    return { tracker: 'RT', url: `${url.origin}${url.pathname}?id=${id}` };
  }
  // SourceForge: /tracker/ detail links keep their detail query parameters.
  if (url.hostname === 'sourceforge.net' && /^\/tracker(\/|$)/.test(url.pathname)) {
    const params = url.searchParams;
    if (
      params.get('func') !== 'detail' ||
      params.get('aid') === null ||
      params.get('group_id') === null ||
      params.get('atid') === null
    )
      invalid('SourceForge tracker URL must carry func, aid, group_id and atid');
    return { tracker: 'SourceForge', url: `${url.origin}${url.pathname}${url.search}` };
  }
  return { tracker: 'Generic', url: url.href };
}

/**
 * Trims, prepends `http://` when the scheme is missing, and normalizes the URL
 * for storage. Throws `SeeAlsoUrlError` (`invalid`, or `too_long` when the
 * normalized URL exceeds 255 characters).
 */
export function normalizeSeeAlsoUrl(input: string): NormalizedSeeAlsoUrl {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) invalid(`invalid see also URL: ${input}`);
  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
  if (!hasScheme && trimmed.startsWith('/')) invalid(`invalid see also URL: ${input}`);
  let parsed: URL;
  try {
    parsed = new URL(hasScheme ? trimmed : `http://${trimmed}`);
  } catch {
    invalid(`invalid see also URL: ${input}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')
    invalid(`see also URL must be absolute HTTP(S): ${input}`);
  if (parsed.username !== '' || parsed.password !== '')
    invalid(`see also URL must not carry credentials: ${input}`);
  if (parsed.hostname === '') invalid(`see also URL must have a host: ${input}`);
  const normalized = classifyTracker(parsed);
  if (normalized.url.length > MAX_SEE_ALSO_URL_LENGTH)
    throw new SeeAlsoUrlError('too_long', `see also URL is too long: ${normalized.url}`);
  return normalized;
}

/** Builds the local `show_bug.cgi` URL for a bug id under `urlbase`. */
export function localBugUrl(urlbase: string, bugId: number): string {
  return `${urlbase.replace(/\/+$/, '')}/show_bug.cgi?id=${bugId}`;
}

/**
 * Returns the local bug id when `url` is exactly `urlbase` + `/show_bug.cgi?id=N`
 * (positive integer `N`); null otherwise, including an empty `urlbase`.
 */
export function localBugIdFromUrl(url: string, urlbase: string): number | null {
  if (!urlbase) return null;
  let base: URL;
  let candidate: URL;
  try {
    base = new URL(urlbase);
    candidate = new URL(url);
  } catch {
    return null;
  }
  if (candidate.protocol !== base.protocol || candidate.host !== base.host) return null;
  if (candidate.pathname !== '/show_bug.cgi') return null;
  return positiveInt(candidate.searchParams.get('id'));
}

const isSeeAlsoUrl = (value: string): boolean => {
  try {
    normalizeSeeAlsoUrl(value);
    return true;
  } catch {
    return false;
  }
};

/** A string that survives `normalizeSeeAlsoUrl`. */
export const seeAlsoUrlSchema = z
  .string()
  .refine(isSeeAlsoUrl, { message: 'invalid see also URL' });

/** The full replacement set for a bug's see-also collection. */
export const seeAlsoReplacementSchema = z.array(seeAlsoUrlSchema);

/** POST/DELETE body for a single see-also URL. */
export const seeAlsoMutationBodySchema = z.object({ url: seeAlsoUrlSchema });
