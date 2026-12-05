import { afterEach, describe, expect, it, vi } from 'vitest';

const { apiAuthed } = vi.hoisted(() => ({
  apiAuthed: vi.fn(async () => ({ ok: true, status: 201, body: { id: 77 } })),
}));
vi.mock('../src/lib/api', () => ({
  apiAuthed,
  applicableCustomFields: async () => [],
  errorMessage: () => 'api error',
  currentUser: async () => ({ email: 'creator@example.com' }),
  api: vi.fn(),
  SESSION_COOKIE: 'sid',
}));
vi.mock('next/navigation', () => ({
  redirect: vi.fn(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vi.mock('../src/lib/i18n', () => ({ getLocale: async () => 'en' }));

import { redirect } from 'next/navigation';
import { createSavedSearchAction } from '../src/lib/actions';

function form(entries: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(entries)) fd.append(key, value);
  return fd;
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('createSavedSearchAction', () => {
  it('redirects to the saved-searches page with a normal error when the query is malformed', async () => {
    await expect(
      createSavedSearchAction(form({ name: 'Broken', q: 'summary:"unterminated' })),
    ).rejects.toThrow('NEXT_REDIRECT');

    expect(apiAuthed).not.toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledWith('/saved-searches?error=error.invalidSavedSearch');
  });

  it('submits a valid quicksearch as a chart', async () => {
    await expect(createSavedSearchAction(form({ name: 'My search', q: 'crash' }))).rejects.toThrow(
      'NEXT_REDIRECT',
    );

    expect(apiAuthed).toHaveBeenCalledWith(
      '/rest/saved-search',
      expect.objectContaining({ method: 'POST' }),
    );
    const body = (apiAuthed.mock.calls[0]![1] as { json: { chart: unknown[][] } }).json;
    expect(body.chart).toEqual([[{ field: 'summary', operator: 'contains', value: 'crash' }]]);
    expect(redirect).toHaveBeenCalledWith('/saved-searches');
  });
});
