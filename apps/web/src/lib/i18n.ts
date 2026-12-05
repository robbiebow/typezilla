import { headers } from 'next/headers';
import {
  t as translate,
  SUPPORTED_LOCALES,
  type Locale,
  type TranslateParams,
} from '@typezilla/shared';
import { mergeFeatureCatalogs, type FeatureCatalog } from '../i18n';
import buglistCatalog from '../i18n/buglist.json';
import reportsCatalog from '../i18n/reports.json';
import { currentUser } from './api';

/** Static imports keep filesystem discovery out of the Next.js server bundle. */
const featureCatalogs = mergeFeatureCatalogs([
  buglistCatalog as FeatureCatalog,
  reportsCatalog as FeatureCatalog,
]);

/** A key's feature-catalog string for the locale, with per-key `en` fallback. */
function featureString(key: string, locale: Locale): string | undefined {
  return (featureCatalogs[locale] ?? {})[key] ?? (featureCatalogs.en ?? {})[key];
}

/** A translator bound to a single locale: `t(key, params?)`. */
export type Translate = (key: string, params?: TranslateParams) => string;

/**
 * Resolves the locale for a request.
 *
 * Resolution order:
 *   1. the stored `User.locale` when it is a supported locale,
 *   2. otherwise the best match from the `Accept-Language` header,
 *   3. otherwise `'en'`.
 */
export function resolveLocale({
  user,
  acceptLanguage,
}: {
  user?: { locale?: unknown } | null;
  acceptLanguage?: string | null;
}): Locale {
  const stored = user?.locale;
  if (typeof stored === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(stored)) {
    return stored as Locale;
  }
  return fromAcceptLanguage(acceptLanguage);
}

/**
 * Picks the supported locale with the highest q-weight from an
 * `Accept-Language` header, matching regional variants (e.g. `en-GB`) to
 * their primary language. Falls back to `'en'`.
 */
function fromAcceptLanguage(header: string | null | undefined): Locale {
  if (!header) return 'en';
  const entries = header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const qParam = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
      return { tag: tag.trim().toLowerCase(), q: Number.isFinite(q) ? q : 0 };
    })
    .filter((entry) => entry.tag.length > 0 && entry.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of entries) {
    const primary = tag.split('-')[0];
    if ((SUPPORTED_LOCALES as readonly string[]).includes(primary)) return primary as Locale;
  }
  return 'en';
}

/**
 * Server helper: resolves the request locale — the session `User.locale`, then
 * the request's `Accept-Language` header, then `'en'`.
 */
export async function getLocale(): Promise<Locale> {
  const user: { locale?: unknown } | null = await currentUser();
  const acceptLanguage = (await headers()).get('accept-language');
  return resolveLocale({ user, acceptLanguage });
}

/**
 * Server helper: returns a translator bound to the request locale resolved by
 * `getLocale()`.
 */
export async function getT(): Promise<Translate> {
  const locale = await getLocale();
  return (key: string, params?: TranslateParams) => {
    const feature = featureString(key, locale);
    if (feature !== undefined) {
      return feature.replace(/\{(\w+)\}/g, (match, name: string) =>
        params && name in params ? String(params[name]) : match,
      );
    }
    return translate(key, params, locale);
  };
}
