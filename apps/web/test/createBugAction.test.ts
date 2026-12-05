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
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('../src/lib/i18n', () => ({ getLocale: async () => 'en' }));

import { redirect } from 'next/navigation';
import { createBugAction } from '../src/lib/actions';

function form(entries: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(entries)) fd.append(key, value);
  return fd;
}

const base = {
  productId: '1',
  componentId: '10',
  versionId: '100',
  summary: 'Guided bug',
  description: '',
  alias: '',
  keywords: '',
};

afterEach(() => {
  vi.clearAllMocks();
});

describe('createBugAction guided entry', () => {
  it('submits the guided format and its section values in one create request', async () => {
    await createBugAction(
      form({
        ...base,
        format: 'guided',
        stepsToReproduce: 'Press Save',
        actualResults: 'Nothing happens',
        expectedResults: 'The bug saves',
        additionalInformation: 'Linux',
        hardware: 'PC',
        os: 'Linux',
        commentIsPrivate: 'on',
        cc: 'one@example.com, two@example.com',
        dependsOn: '3 4',
        blocks: '5',
      }),
    );

    expect(apiAuthed).toHaveBeenCalledWith('/rest/bug', {
      method: 'POST',
      json: expect.objectContaining({
        format: 'guided',
        stepsToReproduce: 'Press Save',
        actualResults: 'Nothing happens',
        expectedResults: 'The bug saves',
        additionalInformation: 'Linux',
        hardware: 'PC',
        os: 'Linux',
        commentIsPrivate: true,
        cc: ['one@example.com', 'two@example.com'],
        dependsOn: [3, 4],
        blocks: [5],
      }),
    });
  });
});

describe('createBugAction bookmarkable templates', () => {
  it('redirects maketemplate to a canonical bookmark without creating a bug or leaking tokens', async () => {
    await createBugAction(
      form({
        ...base,
        summary: 'Bookmark summary',
        description: 'Prefilled description',
        format: 'guided',
        stepsToReproduce: 'Reopen the bookmark',
        maketemplate: 'Make template',
        token: 'do-not-leak',
        updateToken: 'do-not-leak-either',
        submit: 'Create bug',
      }),
    );

    expect(apiAuthed).not.toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledTimes(1);
    const target = vi.mocked(redirect).mock.calls[0][0] as string;
    expect(target).toMatch(/^\/bugs\/new\/template\?/);
    const query = target.slice(target.indexOf('?') + 1);
    const params = new URLSearchParams(query);
    expect(params.get('summary')).toBe('Bookmark summary');
    expect(params.get('description')).toBe('Prefilled description');
    expect(params.get('format')).toBe('guided');
    expect(params.get('stepsToReproduce')).toBe('Reopen the bookmark');
    expect(params.has('token')).toBe(false);
    expect(params.has('updateToken')).toBe(false);
    expect(params.has('maketemplate')).toBe(false);
    expect(params.has('submit')).toBe(false);
  });
});
