/**
 * Rendering safety for the MFA activate form: when the server action returns
 * one-time recovery codes, they render exactly once with a continue link;
 * otherwise the activate form renders.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const { useActionStateMock } = vi.hoisted(() => ({
  useActionStateMock: vi.fn(),
}));
vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  return { ...actual, useActionState: useActionStateMock };
});
vi.mock('../src/lib/actions', () => ({ mfaActivateAction: vi.fn() }));

import { ActivateForm } from '../src/app/login/mfa/ActivateForm';

describe('ActivateForm', () => {
  it('renders the recovery codes exactly once and a continue link when state is non-empty', () => {
    useActionStateMock.mockReturnValue([
      { recoveryCodes: ['alpha-bravo', 'delta-echo'] },
      vi.fn(),
      false,
    ]);
    const html = renderToStaticMarkup(
      createElement(ActivateForm, { token: 'tok', from: 'profile', locale: 'en' }),
    );
    expect(html.match(/alpha-bravo/g)).toHaveLength(1);
    expect(html.match(/delta-echo/g)).toHaveLength(1);
    expect(html).toContain('These codes will not be shown again.');
    expect(html).toContain('href="/profile"');
    expect(html).not.toContain('<form');
  });

  it('links to the login activation confirmation by default after showing recovery codes', () => {
    useActionStateMock.mockReturnValue([
      { recoveryCodes: ['alpha-bravo', 'delta-echo'] },
      vi.fn(),
      false,
    ]);

    const html = renderToStaticMarkup(createElement(ActivateForm, { token: 'tok', locale: 'en' }));

    expect(html).toContain('href="/login?mfa=activated"');
  });

  it('renders the activate form when there is no state yet', () => {
    useActionStateMock.mockReturnValue([null, vi.fn(), false]);
    const html = renderToStaticMarkup(
      createElement(ActivateForm, { token: 'tok', from: '', locale: 'en' }),
    );
    expect(html).toContain('<form');
    expect(html).toContain('name="mfaToken" value="tok"');
  });
});
