import * as http from 'node:http';
import * as https from 'node:https';
import { cacheGet, cacheSet } from './memcached';
import type { InfraParams } from './params';

const RELEASE_URL = 'http://updates.bugzilla.org/bugzilla-update.xml';
const CHECK_INTERVAL_MS = 60 * 60 * 1000;
const CACHE_TTL_SECONDS = 24 * 60 * 60;
const MAX_BYTES = 1024 * 1024;
const lastAttempt = new Map<string, number>();

/** GETs `url` (through `proxyUrl` when set); null on any failure. Plain-HTTP proxies and targets only when proxied. */
function fetchText(url: string, proxyUrl: string): Promise<string | null> {
  return new Promise((resolve) => {
    let request: http.ClientRequest;
    try {
      const target = new URL(url);
      if (proxyUrl) {
        const proxy = new URL(proxyUrl);
        if (proxy.protocol !== 'http:' || target.protocol !== 'http:') return resolve(null);
        request = http.request({
          host: proxy.hostname,
          port: proxy.port || 80,
          path: url,
          headers: { host: target.host },
        });
      } else {
        request = (target.protocol === 'https:' ? https : http).request(target);
      }
    } catch {
      return resolve(null);
    }
    request.setTimeout(3000, () => request.destroy());
    request.on('error', () => resolve(null));
    request.on('response', (response) => {
      const chunks: Buffer[] = [];
      let size = 0;
      response.on('data', (chunk: Buffer) => {
        size += chunk.length;
        if (size > MAX_BYTES) response.destroy();
        else chunks.push(chunk);
      });
      response.on('error', () => resolve(null));
      response.on('close', () =>
        resolve(
          response.statusCode === 200 && size <= MAX_BYTES
            ? Buffer.concat(chunks).toString('utf8')
            : null,
        ),
      );
    });
    request.end();
  });
}

/**
 * Release check behind `upgrade_notification`: consults memcached (when configured),
 * otherwise fetches the update feed through `proxy_url` and caches it. At most one
 * attempt per hour per proxy/cache configuration; never throws.
 */
export async function runReleaseCheck(params: InfraParams): Promise<void> {
  if (params.upgrade_notification === 'disabled') return;
  const configKey = [params.proxy_url, params.memcached_servers, params.memcached_namespace].join(
    '|',
  );
  const now = Date.now();
  if (now - (lastAttempt.get(configKey) ?? 0) < CHECK_INTERVAL_MS) return;
  lastAttempt.set(configKey, now);
  try {
    const cache = { servers: params.memcached_servers, namespace: params.memcached_namespace };
    if (cache.servers && (await cacheGet(cache, 'release-check')) !== null) return;
    const body = await fetchText(RELEASE_URL, params.proxy_url);
    if (body !== null && cache.servers)
      await cacheSet(cache, 'release-check', body, CACHE_TTL_SECONDS);
  } catch {
    // Best effort: the release check must never affect request handling.
  }
}
