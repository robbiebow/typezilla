/**
 * `attachment_base` policy (task 51, Bugzilla attachment.cgi base handling).
 *
 * Public attachment *content* (raw file, diff, interdiff) may be served from
 * the configured base host; requests addressed to the application host are
 * 302-redirected there with `%bugid%` substituted. Requests already on the
 * base host are never redirected (loop prevention), and the tool endpoints
 * (JSON, authenticated) are redirected back to `urlbase` when reached on the
 * base host.
 *
 * The base must be an http(s) URL without credentials; empty values, and
 * values equal to `urlbase` or `sslbase`, disable redirection entirely.
 */
export interface AttachmentBaseConfig {
  attachmentBase: string;
  urlbase: string;
  sslbase: string;
}

export interface AttachmentBaseRequest {
  bugId: number;
  /** Host header of the incoming request: hostname, with its port when non-default. */
  host: string;
  /** Request path including the query string, e.g. `/rest/attachment/7?raw=1`. */
  path: string;
}

const stripTrailingSlash = (value: string) => value.trim().replace(/\/+$/, '');

const DEFAULT_PORTS: Record<string, string> = { 'http:': '80', 'https:': '443' };

/** Splits a Host header value (`hostname` or `hostname:port`) into its parts. */
function splitHost(host: string): { hostname: string; port: string | null } {
  if (host.startsWith('[')) {
    const end = host.indexOf(']');
    if (end === -1) return { hostname: host, port: null };
    const rest = host.slice(end + 1);
    return rest.startsWith(':')
      ? { hostname: host.slice(0, end + 1), port: rest.slice(1) }
      : { hostname: host, port: null };
  }
  const idx = host.lastIndexOf(':');
  if (idx > 0 && /^\d+$/.test(host.slice(idx + 1))) {
    return { hostname: host.slice(0, idx), port: host.slice(idx + 1) };
  }
  return { hostname: host, port: null };
}

/**
 * True when the Host header value addresses the base URL's origin: same
 * hostname AND port, where an omitted port means the scheme's default. Port
 * must be part of the comparison, or a base on a non-default port of the
 * application's hostname would be treated as the application origin (and vice
 * versa), defeating both loop prevention and the anonymous-content policy.
 */
function sameHost(url: URL, host: string): boolean {
  const { hostname, port } = splitHost(host);
  if (hostname.toLowerCase() !== url.hostname.toLowerCase()) return false;
  const defaultPort = DEFAULT_PORTS[url.protocol] ?? '';
  const requestPort = port ?? defaultPort;
  const basePort = url.port !== '' ? url.port : defaultPort;
  return requestPort === basePort;
}

/**
 * Parses `attachment_base`; null when unset or invalid: unparseable,
 * non-HTTP(S) scheme, embedded credentials, or equal to `urlbase`/`sslbase`
 * (a base equal to the application origin would redirect into itself).
 */
export function validAttachmentBase(config: AttachmentBaseConfig): URL | null {
  const raw = config.attachmentBase.trim();
  if (raw === '') return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.username !== '' || url.password !== '') return null;
  if (url.hostname === '') return null;
  const base = stripTrailingSlash(raw);
  if (stripTrailingSlash(config.urlbase) !== '' && base === stripTrailingSlash(config.urlbase))
    return null;
  if (stripTrailingSlash(config.sslbase) !== '' && base === stripTrailingSlash(config.sslbase))
    return null;
  return url;
}

/** True when the request Host header is the configured attachment base host (hostname and port). */
export function isAttachmentBaseHost(config: AttachmentBaseConfig, host: string): boolean {
  const url = validAttachmentBase(config);
  return url !== null && sameHost(url, host);
}

/**
 * Target for a 302 redirect of a content request to the base host: the base
 * with `%bugid%` substituted, the request path and query preserved, or null
 * when redirection is disabled or the request is already on the base host
 * (same hostname and port).
 */
export function buildAttachmentBaseRedirect(
  config: AttachmentBaseConfig,
  request: AttachmentBaseRequest,
): string | null {
  const url = validAttachmentBase(config);
  if (url === null) return null;
  if (sameHost(url, request.host)) return null;
  const base = stripTrailingSlash(config.attachmentBase).replace(/%bugid%/g, String(request.bugId));
  return `${base}${request.path}`;
}

/**
 * Target for redirecting a tool (JSON) request back to the application
 * origin (`urlbase`), or null when `urlbase` is unset.
 */
export function buildAppBaseRedirect(config: AttachmentBaseConfig, path: string): string | null {
  const urlbase = stripTrailingSlash(config.urlbase);
  if (urlbase === '') return null;
  let url: URL;
  try {
    url = new URL(urlbase);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  return `${urlbase}${path}`;
}
