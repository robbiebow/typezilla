import { afterEach, describe, expect, it, vi } from 'vitest';

const { api } = vi.hoisted(() => ({
  api: vi.fn(),
}));
vi.mock('../src/lib/api', () => ({
  api,
  apiAuthed: vi.fn(),
  applicableCustomFields: async () => [],
  errorMessage: () => 'api error',
  currentUser: async () => ({ email: 'user@example.com' }),
  SESSION_COOKIE: 'sid',
}));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('../src/lib/i18n', () => ({ getLocale: async () => 'en' }));

import { redirect } from 'next/navigation';
import { mfaActivateAction } from '../src/lib/actions';

function form(entries: Record<string, string>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(entries)) fd.append(key, value);
  return fd;
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('mfaActivateAction', () => {
  it('returns the generated recovery codes for one-time display instead of redirecting away', async () => {
    const recoveryCodes = ['alpha-bravo-charlie', 'delta-echo-foxtrot'];
    api.mockResolvedValueOnce({
      ok: true,
      status: 200,
      body: { recoveryCodes },
    });

    const result = await mfaActivateAction(form({ code: '123456', from: 'profile', mfaToken: '' }));

    expect(result).toEqual({ recoveryCodes });
    expect(redirect).not.toHaveBeenCalled();
  });

  it('posts exactly the activation code and MFA token', async () => {
    api.mockResolvedValueOnce({
      ok: true,
      status: 200,
      body: { recoveryCodes: [] },
    });

    await mfaActivateAction(form({ code: '123456', from: 'profile', mfaToken: 'token-123' }));

    expect(api).toHaveBeenCalledWith('/auth/mfa/activate', {
      method: 'POST',
      json: { code: '123456', mfaToken: 'token-123' },
    });
  });

  it('does not return recovery codes and redirects with the activation context on failure', async () => {
    api.mockResolvedValueOnce({
      ok: false,
      status: 400,
      body: { recoveryCodes: ['must-not-be-returned'] },
    });

    vi.mocked(redirect).mockImplementationOnce(() => {
      throw new Error('NEXT_REDIRECT');
    });

    await expect(
      mfaActivateAction(form({ code: '123456', from: 'profile', mfaToken: 'token-123' })),
    ).rejects.toThrow('NEXT_REDIRECT');

    expect(redirect).toHaveBeenCalledWith(
      '/login/mfa?token=token-123&from=profile&error=login.mfaInvalid',
    );
  });
});
