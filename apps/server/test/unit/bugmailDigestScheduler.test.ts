import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/db', () => ({ prisma: {} }));

import { startBugDigestScheduler } from '../../src/notifications/bugmail';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('startBugDigestScheduler', () => {
  it('is a hard off under NODE_ENV=test even when DIGEST_ENABLED=1', () => {
    const spy = vi.spyOn(globalThis, 'setInterval');
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('DIGEST_ENABLED', '1');

    startBugDigestScheduler();

    expect(spy).not.toHaveBeenCalled();
  });

  it('has no import side effects: importing the module starts no timers', async () => {
    const spy = vi.spyOn(globalThis, 'setInterval');
    vi.resetModules();
    vi.doMock('../../src/db', () => ({ prisma: {} }));

    const mod = await import('../../src/notifications/bugmail');

    expect(typeof mod.startBugDigestScheduler).toBe('function');
    expect(spy).not.toHaveBeenCalled();
  });

  it('starts an unref\'d interval when explicitly enabled', () => {
    const unref = vi.fn();
    const spy = vi
      .spyOn(globalThis, 'setInterval')
      .mockReturnValue({ unref } as unknown as NodeJS.Timeout);
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('DIGEST_ENABLED', '1');

    startBugDigestScheduler();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(unref).toHaveBeenCalled();
  });
});
