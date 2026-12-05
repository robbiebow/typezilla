/**
 * Retention scheduler lifecycle (pv3 M3 follow-up): the enable switch, the interval
 * wiring, and import safety.
 *
 * Contract (apps/server/src/notifications/mailQueueRetention.ts), mirroring the whine
 * scheduler (decision 13):
 *   retentionEnabled(): boolean — RETENTION_ENABLED='1' on in every non-test
 *     environment, '0' off everywhere, unset on only when NODE_ENV === 'production',
 *     and NODE_ENV === 'test' is a hard off switch.
 *   startRetentionScheduler(): one unref'd interval running `runRetention(new Date())`,
 *     with a contained (logged) tick rejection. Never starts on import.
 *
 * The tick is asserted through its *dependencies* (the parameter read and the two
 * prunes), not by mocking this module: a module-level self-mock cannot intercept the
 * calls the original module's own closure makes.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const load = () => import(/* @vite-ignore */ '../../src/notifications/mailQueueRetention');

const deleteMany = vi.hoisted(() => vi.fn());
const digestDeleteMany = vi.hoisted(() => vi.fn());
const updateMany = vi.hoisted(() => vi.fn());
const getSystemParameterValues = vi.hoisted(() => vi.fn());

vi.mock('../../src/repositories/systemParameterRepository', () => ({ getSystemParameterValues }));
vi.mock('../../src/db', () => ({
  prisma: {
    mailQueueEntry: { deleteMany },
    pendingDigestEntry: { deleteMany: digestDeleteMany },
    whineNagState: { updateMany },
  },
}));

const ENV_KEYS = ['NODE_ENV', 'RETENTION_ENABLED', 'RETENTION_INTERVAL_MS'] as const;
const saved: Record<string, string | undefined> = {};

/** Lets the scheduler's fire-and-forget tick settle. */
const flushTick = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  vi.resetModules();
  for (const k of ENV_KEYS) saved[k] = process.env[k];
  deleteMany.mockReset();
  digestDeleteMany.mockReset();
  updateMany.mockReset();
  getSystemParameterValues.mockReset();
  deleteMany.mockResolvedValue({ count: 0 });
  digestDeleteMany.mockResolvedValue({ count: 0 });
  updateMany.mockResolvedValue({ count: 0 });
  // Registry defaults: both retention windows are seven days.
  getSystemParameterValues.mockResolvedValue({
    mail_queue_retention_days: '7',
    whine_nag_retention_days: '7',
  });
});

afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  vi.restoreAllMocks();
});

describe('retentionEnabled', () => {
  it('honors the explicit override and production-only default, with test always disabled', async () => {
    const { retentionEnabled } = await load();
    const cases = [
      { nodeEnv: 'test', enabled: '1', expected: false },
      { nodeEnv: 'production', enabled: '1', expected: true },
      { nodeEnv: 'development', enabled: '1', expected: true },
      { nodeEnv: 'production', enabled: '0', expected: false },
      { nodeEnv: 'development', enabled: '0', expected: false },
      { nodeEnv: 'production', enabled: undefined, expected: true },
      { nodeEnv: 'development', enabled: undefined, expected: false },
      { nodeEnv: 'test', enabled: undefined, expected: false },
    ];

    for (const { nodeEnv, enabled, expected } of cases) {
      process.env.NODE_ENV = nodeEnv;
      if (enabled === undefined) delete process.env.RETENTION_ENABLED;
      else process.env.RETENTION_ENABLED = enabled;

      expect(retentionEnabled(), `NODE_ENV=${nodeEnv}, RETENTION_ENABLED=${enabled}`).toBe(
        expected,
      );
    }
  });
});

describe('startRetentionScheduler', () => {
  /** Starts the scheduler with a captured tick and an `unref` spy. */
  async function startCapturing(intervalMs: string | undefined) {
    process.env.NODE_ENV = 'production';
    process.env.RETENTION_ENABLED = '1';
    if (intervalMs === undefined) delete process.env.RETENTION_INTERVAL_MS;
    else process.env.RETENTION_INTERVAL_MS = intervalMs;

    let tick: (() => void) | undefined;
    const unref = vi.fn();
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval').mockImplementation(((
      callback: () => void,
    ) => {
      tick = callback;
      return { unref } as unknown as NodeJS.Timeout;
    }) as typeof setInterval);

    const { startRetentionScheduler } = await load();
    startRetentionScheduler();

    return { setIntervalSpy, unref, runTick: () => tick?.() };
  }

  it('creates one unrefed interval using RETENTION_INTERVAL_MS and prunes with the current time', async () => {
    const { setIntervalSpy, unref, runTick } = await startCapturing('1234');

    expect(setIntervalSpy).toHaveBeenCalledTimes(1);
    expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1234);
    expect(unref).toHaveBeenCalledTimes(1);
    // Nothing runs until the first tick.
    expect(deleteMany).not.toHaveBeenCalled();

    runTick();
    await flushTick();

    expect(getSystemParameterValues).toHaveBeenCalledTimes(1);
    expect(deleteMany).toHaveBeenCalledWith({
      where: {
        OR: [{ deliveredAt: { lt: expect.any(Date) } }, { abandonedAt: { lt: expect.any(Date) } }],
      },
    });
    expect(digestDeleteMany).toHaveBeenCalledTimes(1);
    expect(digestDeleteMany).toHaveBeenCalledWith({
      where: { deliveredAt: { lt: expect.any(Date) } },
    });
    expect(updateMany).toHaveBeenCalledTimes(1);
  });

  it('defaults the interval to one hour and contains a rejected tick', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    deleteMany.mockRejectedValueOnce(new Error('prune failed'));
    const { setIntervalSpy, unref, runTick } = await startCapturing(undefined);

    runTick();
    await flushTick();

    expect(setIntervalSpy).toHaveBeenCalledTimes(1);
    expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 3_600_000);
    expect(unref).toHaveBeenCalledTimes(1);
    expect(consoleError).toHaveBeenCalledWith('retention tick failed:', expect.any(Error));
  });
});

describe('mailQueueRetention module import', () => {
  it('exports the scheduler without starting a timer or running retention', async () => {
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');

    const scheduler = await load();

    expect(scheduler.startRetentionScheduler).toBeTypeOf('function');
    expect(setIntervalSpy).not.toHaveBeenCalled();
    expect(getSystemParameterValues).not.toHaveBeenCalled();
    expect(deleteMany).not.toHaveBeenCalled();
  });
});
