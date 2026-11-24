/**
 * Unit tests for the see-also bug-detail server actions (apps/web/src/lib/actions.ts).
 *
 * `addSeeAlsoAction` must round-trip the entered URL through the single-URL REST
 * route and redirect on success so the page re-renders (surfacing reciprocal
 * local rows). A refused request (invalid URL, disabled feature, no edit
 * permission) must RETURN the display message instead of redirecting, so the
 * add form keeps the entered value. `removeSeeAlsoAction` sends the stored
 * (normalized) URL back as the DELETE body and bounces back with the error on
 * failure, like the other bug-detail actions.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

const { apiAuthed } = vi.hoisted(() => ({
  apiAuthed: vi.fn(async (_url: string, _init?: unknown) => ({ ok: true, status: 201, body: {} })),
}));
vi.mock('../src/lib/api', () => ({
  apiAuthed,
  applicableCustomFields: async () => [],
  // Mirrors lib/api.ts: 403 resolves through the catalog, anything else shows
  // the server's message.
  errorMessage: (res: { ok: boolean; status: number; body?: { message?: string } | null }) =>
    res.ok ? '' : res.status === 403 ? 'Forbidden' : (res.body?.message ?? `Request failed (${res.status})`),
  currentUser: async () => ({ email: 'user@example.com' }),
  api: vi.fn(),
  SESSION_COOKIE: 'sid',
}));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('../src/lib/i18n', () => ({ getLocale: async () => 'en' }));

import { redirect } from 'next/navigation';
import { addSeeAlsoAction, removeSeeAlsoAction } from '../src/lib/actions';

function form(url: string) {
  const fd = new FormData();
  fd.append('url', url);
  return fd;
}

function sent(): [string, { method?: string; json?: Record<string, unknown> }] {
  expect(apiAuthed).toHaveBeenCalledTimes(1);
  return apiAuthed.mock.calls[0] as [string, { method?: string; json?: Record<string, unknown> }];
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('addSeeAlsoAction', () => {
  it('posts the trimmed URL and redirects to the bug detail on success', async () => {
    await addSeeAlsoAction(7, form('  https://example.com/issue/1  '));

    const [url, init] = sent();
    expect(url).toBe('/rest/bug/7/see_also');
    expect(init.method).toBe('POST');
    expect(init.json).toEqual({ url: 'https://example.com/issue/1' });
    expect(redirect).toHaveBeenCalledWith('/bugs/7');
  });

  it('returns the forbidden message without redirecting on 403', async () => {
    apiAuthed.mockResolvedValueOnce({ ok: false, status: 403, body: null });

    const result = await addSeeAlsoAction(7, form('https://example.com/issue/1'));

    expect(result).toEqual({ error: 'Forbidden' });
    expect(redirect).not.toHaveBeenCalled();
  });

  it('returns the server message without redirecting when the feature is disabled', async () => {
    apiAuthed.mockResolvedValueOnce({ ok: false, status: 400, body: { message: 'see also is disabled' } });

    const result = await addSeeAlsoAction(7, form('https://example.com/issue/1'));

    expect(result).toEqual({ error: 'see also is disabled' });
    expect(redirect).not.toHaveBeenCalled();
  });

  it('returns a required-URL message without calling the API on an empty field', async () => {
    const result = await addSeeAlsoAction(7, form('   '));

    expect(result).toEqual({ error: 'Enter a see also URL' });
    expect(apiAuthed).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('rejects an invalid URL with the shared validator message without calling the API', async () => {
    const result = await addSeeAlsoAction(7, form('ftp://example.com/1'));

    expect(result).toEqual({ error: 'see also URL must be absolute HTTP(S): ftp://example.com/1' });
    expect(apiAuthed).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe('removeSeeAlsoAction', () => {
  it('deletes the stored URL and redirects to the bug detail', async () => {
    await removeSeeAlsoAction(7, 'https://example.com/issue/1');

    const [url, init] = sent();
    expect(url).toBe('/rest/bug/7/see_also');
    expect(init.method).toBe('DELETE');
    expect(init.json).toEqual({ url: 'https://example.com/issue/1' });
    expect(redirect).toHaveBeenCalledWith('/bugs/7');
  });

  it('bounces back with the error message when the removal is refused', async () => {
    apiAuthed.mockResolvedValueOnce({ ok: false, status: 403, body: null });

    await removeSeeAlsoAction(7, 'https://example.com/issue/1');

    expect(redirect).toHaveBeenCalledWith(`/bugs/7?error=${encodeURIComponent('Forbidden')}`);
  });
});
