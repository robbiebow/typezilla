import { cache } from 'react';
import { t } from '@typezilla/shared';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import type { CustomFieldDef } from './customFields';

export const API_URL = process.env.API_URL ?? 'http://localhost:3001';
export const SESSION_COOKIE = 'sid';

export interface ApiResult<T = any> {
  status: number;
  ok: boolean;
  body: T;
  headers: Headers;
}

export interface Page<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

/** Cookie header carrying the caller's session, or empty when logged out. */
export async function sessionHeaders(): Promise<Record<string, string>> {
  const sid = (await cookies()).get(SESSION_COOKIE)?.value;
  return sid ? { cookie: `${SESSION_COOKIE}=${encodeURIComponent(sid)}` } : {};
}

/** Calls apps/server, forwarding the session cookie. Never throws on HTTP errors. */
export async function api<T = any>(
  path: string,
  init: { method?: string; json?: unknown } = {},
): Promise<ApiResult<T>> {
  const headers = await sessionHeaders();
  if (init.json !== undefined) headers['content-type'] = 'application/json';
  const res = await fetch(`${API_URL}${path}`, {
    method: init.method ?? 'GET',
    headers,
    body: init.json === undefined ? undefined : JSON.stringify(init.json),
    cache: 'no-store',
  });
  const text = await res.text();
  let body: any = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, ok: res.ok, body, headers: res.headers };
}

/** Like `api`, but sends the user to /login on 401. */
export async function apiAuthed<T = any>(
  path: string,
  init: Parameters<typeof api>[1] = {},
): Promise<ApiResult<T>> {
  const res = await api<T>(path, init);
  if (res.status === 401) redirect('/login');
  return res;
}

export interface CurrentUser {
  id: number;
  email: string;
  /** Stored `User.locale`; consumed by `resolveLocale` once persisted server-side. */
  locale?: unknown;
  /** Acting admin's email while this session impersonates a user; absent otherwise. */
  impersonatedBy?: string;
  /** True when the account belongs to the server's `admin` group. */
  isAdmin?: boolean;
}

export const currentUser = cache(async (): Promise<CurrentUser | null> => {
  const res = await api<CurrentUser>('/auth/me');
  return res.ok ? res.body : null;
});

/** Active custom-field definitions that apply to the product (for bug forms). */
export async function applicableCustomFields(productId: number): Promise<CustomFieldDef[]> {
  const res = await api<Page<CustomFieldDef>>(
    `/rest/field/custom/applicable?productId=${productId}`,
  );
  return res.ok ? res.body.data : [];
}

/**
 * Display message for a failed API response. Raw server messages pass through
 * untranslated; the built-in cases resolve through catalog keys.
 */
export function errorMessage(res: ApiResult, locale: string = 'en'): string {
  if (res.status === 403) return t('error.forbidden', undefined, locale);
  return res.body?.message ?? t('error.requestFailed', { status: res.status }, locale);
}

/** Parses a numeric route segment, rendering the 404 page when it is not one. */
export function numericIdOrNotFound(id: string): number {
  if (!/^\d+$/.test(id)) notFound();
  return Number(id);
}
