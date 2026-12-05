import { beforeEach, describe, expect, it, vi } from 'vitest';

// Extension-registry hook tests (Task 18, RED only).
//
// Seams under test (per scout recon):
//   1. bugRepository.updateBug: onBugBeforeUpdate after validation, before mutation;
//      onBugAfterUpdate after the transaction commits, before sendBugMail.
//   2. sendBugMail: onMailBeforeSend after body composition, before transport —
//      covered in mail.locale.test.ts alongside the same db mocks used there.

vi.mock('../../src/db', () => {
  const tx = {
    bug: { findUnique: vi.fn(), update: vi.fn() },
    bugActivity: { create: vi.fn() },
  };
  return {
    prisma: {
      $transaction: async (cb: (t: typeof tx) => unknown) => cb(tx),
      __tx: tx,
    },
  };
});

vi.mock('../../src/repositories/activity', () => ({
  recordActivity: vi.fn(
    async (
      _tx: unknown,
      _bugId: number,
      _actor: string,
      field: string,
      oldValue: unknown,
      newValue: unknown,
    ) => ({
      field,
      oldValue: oldValue == null ? null : String(oldValue),
      newValue: newValue == null ? null : String(newValue),
    }),
  ),
}));

vi.mock('../../src/repositories/keywordRepository', () => ({
  setBugKeywords: vi.fn(async () => ({ before: [], after: [] })),
}));

vi.mock('../../src/repositories/customFieldRepository', () => ({
  loadDefinitions: vi.fn(async () => []),
  setBugCustomValues: vi.fn(async () => []),
}));

vi.mock('../../src/repositories/permissionRepository', () => ({
  getUserGroupIds: vi.fn(async () => []),
  getProductControls: vi.fn(async () => ({})),
  getVisibleProductIds: vi.fn(async () => []),
}));

vi.mock('../../src/notifications/bugmail', () => ({
  sendBugMail: vi.fn(async () => {}),
}));

import { updateBug } from '../../src/repositories/bugRepository';
import { prisma } from '../../src/db';
import { HookVetoError, hooks, resetHooks } from '../../src/extensions/registry';

const sendBugMail = vi.mocked((await import('../../src/notifications/bugmail')).sendBugMail);
const tx = (
  prisma as unknown as {
    __tx: { bug: { findUnique: any; update: any }; bugActivity: { create: any } };
  }
).__tx;

const baseCurrent = () => ({
  id: 5,
  summary: 'S',
  productId: 1,
  status: 'UNCONFIRMED',
  resolution: null,
  duplicateOfId: null,
  priority: 'low',
  everconfirmed: false,
  component: { defaultAssignee: 'assignee@x.io' },
  ccs: [],
});

beforeEach(() => {
  vi.clearAllMocks();
  resetHooks();
  const current = baseCurrent();
  tx.bug.findUnique.mockImplementation(async () => current);
  tx.bug.update.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
    ...current,
    ...data,
  }));
});

describe('onBugBeforeUpdate', () => {
  it('runs the hook before mutation and persists a mutated patch', async () => {
    const hook = vi.fn((ctx: { patch: Record<string, unknown> }) => {
      ctx.patch.priority = 'critical';
    });
    hooks.onBugBeforeUpdate(hook);

    await updateBug(5, { priority: 'high' }, 'actor@x.io');

    expect(hook).toHaveBeenCalledOnce();
    expect(hook).toHaveBeenCalledWith(
      expect.objectContaining({ id: 5, actorEmail: 'actor@x.io', patch: { priority: 'high' } }),
    );
    expect(tx.bug.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 5 },
        data: expect.objectContaining({ priority: 'critical' }),
      }),
    );
  });

  it('aborts the update with the HookVetoError when a hook vetoes, performing no mutation', async () => {
    hooks.onBugBeforeUpdate(() => {
      throw new HookVetoError('blocked by policy');
    });

    await expect(updateBug(5, { priority: 'high' }, 'actor@x.io')).rejects.toThrow(HookVetoError);
    await expect(updateBug(5, { priority: 'high' }, 'actor@x.io')).rejects.toThrow(
      'blocked by policy',
    );
    expect(tx.bug.update).not.toHaveBeenCalled();
  });

  it('runs hooks in registration order, so a later hook sees the earlier hook’s mutation', async () => {
    const seen: string[] = [];
    hooks.onBugBeforeUpdate((ctx: { patch: Record<string, unknown> }) => {
      ctx.patch.priority = 'critical';
      seen.push('first');
    });
    hooks.onBugBeforeUpdate((ctx: { patch: Record<string, unknown> }) => {
      seen.push(`second:${ctx.patch.priority}`);
    });

    await updateBug(5, { priority: 'high' }, 'actor@x.io');

    expect(seen).toEqual(['first', 'second:critical']);
  });

  it('stops running a hook after its unregister function is called', async () => {
    const gone = vi.fn();
    const kept = vi.fn();
    const unregister = hooks.onBugBeforeUpdate(gone);
    hooks.onBugBeforeUpdate(kept);

    unregister();
    await updateBug(5, { priority: 'high' }, 'actor@x.io');

    expect(gone).not.toHaveBeenCalled();
    expect(kept).toHaveBeenCalledOnce();
  });
});

describe('onBugAfterUpdate', () => {
  it('runs after commit with the updated bug, activity and oldBug, before sendBugMail', async () => {
    let sendBugMailCountAtHook = -1;
    let observed: Record<string, unknown> | undefined;
    hooks.onBugAfterUpdate((ctx: Record<string, unknown>) => {
      sendBugMailCountAtHook = sendBugMail.mock.calls.length;
      observed = ctx;
    });

    await updateBug(5, { priority: 'high' }, 'actor@x.io');

    expect(observed).toMatchObject({ id: 5, actorEmail: 'actor@x.io' });
    expect(observed?.bug).toMatchObject({ id: 5, priority: 'high' });
    expect(observed?.oldBug).toMatchObject({ id: 5, priority: 'low' });
    expect(observed?.activity).toEqual([{ field: 'priority', oldValue: 'low', newValue: 'high' }]);
    expect(sendBugMailCountAtHook).toBe(0);
    // sendBugMail still fires after the hook for a change with activity.
    expect(sendBugMail).toHaveBeenCalledOnce();
  });

  it('runs even when there are no changes, with no mail sent', async () => {
    const hook = vi.fn();
    hooks.onBugAfterUpdate(hook);

    await updateBug(5, {}, 'actor@x.io');

    expect(hook).toHaveBeenCalledOnce();
    expect(hook).toHaveBeenCalledWith(expect.objectContaining({ id: 5, activity: [] }));
    expect(sendBugMail).not.toHaveBeenCalled();
  });
});
