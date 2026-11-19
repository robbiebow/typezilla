import { z } from 'zod';

/**
 * Locale codes supported by the localization catalog. Single source of truth:
 * `localeSchema` (the `User.locale` Zod model) is derived from this list.
 */
export const SUPPORTED_LOCALES = ['en', 'no'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

/**
 * Zod model for `User.locale`: one of SUPPORTED_LOCALES, defaulting to `en`.
 */
export const localeSchema = z.enum(SUPPORTED_LOCALES).default('en');

export type UserLocale = z.output<typeof localeSchema>;
