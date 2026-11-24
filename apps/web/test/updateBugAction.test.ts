/**
 * Unit tests for `updateBugAction`'s PUT payload (apps/web/src/lib/actions.ts).
 *
 * The product/component/version triple must travel only when the rendered
 * values change: an unrelated edit (e.g. a reopen) must not send it, so the
 * server does not re-run the three tuple-consistency queries on every save.
 * A changed move must still send all three values.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

const { apiAuthed } = vi.hoisted(() => ({
  apiAuthed: vi.fn(async (_url: string, _init?: unknown) => ({ ok: true })),
}));
vi.mock('../src/lib/api', () => ({
  apiAuthed,
  applicableCustomFields: async () => [],
  errorMessage: (res: { ok: boolean }) => (res.ok ? '' : 'api error'),
  currentUser: async () => ({ email: 'user@example.com' }),
  api: vi.fn(),
  SESSION_COOKIE: 'sid',
}));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('../src/lib/i18n', () => ({ getLocale: async () => 'en' }));

import { updateBugAction, type EditBugSnapshot } from '../src/lib/actions';

const bug: EditBugSnapshot = {
  id: 42,
  productId: 1,
  componentId: 10,
  versionId: 100,
  status: 'CONFIRMED',
  resolution: null,
  duplicateOfId: null,
};

function form(entries: Record<string, string | number>) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(entries)) fd.append(key, String(value));
  return fd;
}

function sentJson(): Record<string, unknown> {
  expect(apiAuthed).toHaveBeenCalledTimes(1);
  const [url, init] = apiAuthed.mock.calls[0] as [string, { json?: Record<string, unknown> }];
  expect(url).toBe('/rest/bug/42');
  return init?.json ?? {};
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('updateBugAction taxonomy payload', () => {
  it('sends the full changed triple when the product moves', async () => {
    const fd = form({
      productId: 2,
      componentId: 20,
      versionId: 200,
      assigneeEmail: '',
      qaContactEmail: '',
      whiteboard: '',
      status: 'CONFIRMED',
      resolution: '',
      duplicateOfId: '',
    });

    await updateBugAction(bug, fd);

    expect(sentJson()).toMatchObject({ productId: 2, componentId: 20, versionId: 200 });
  });

  it('omits the triple on an unrelated status edit', async () => {
    const fd = form({
      productId: 1,
      componentId: 10,
      versionId: 100,
      assigneeEmail: '',
      qaContactEmail: '',
      whiteboard: '',
      status: 'REOPENED',
      resolution: '',
      duplicateOfId: '',
    });

    await updateBugAction(bug, fd);

    const json = sentJson();
    expect(json).not.toHaveProperty('productId');
    expect(json).not.toHaveProperty('componentId');
    expect(json).not.toHaveProperty('versionId');
    expect(json.status).toBe('REOPENED');
  });

  it('sends only the changed component within the same product', async () => {
    const fd = form({
      productId: 1,
      componentId: 11,
      versionId: 100,
      assigneeEmail: '',
      qaContactEmail: '',
      whiteboard: '',
      status: 'CONFIRMED',
      resolution: '',
      duplicateOfId: '',
    });

    await updateBugAction(bug, fd);

    const json = sentJson();
    expect(json).not.toHaveProperty('productId');
    expect(json.componentId).toBe(11);
    expect(json).not.toHaveProperty('versionId');
  });
});
