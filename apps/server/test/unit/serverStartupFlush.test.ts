import { afterEach, describe, expect, it, vi } from 'vitest';

// Contract under test: queued mail is persisted (use_mailer_queue), so the process
// lifetime must not decide whether it is delivered. `startServer` drains the queue on
// startup and again before `close()` resolves.
const flushMailQueue = vi.fn(async (): Promise<void> => undefined);
const startRetentionScheduler = vi.fn();

vi.mock('../../src/notifications/transport', () => ({
  flushMailQueue,
  getTransport: () => ({ sendMail: vi.fn(async () => ({ messageId: '0' })) }),
  getSentMails: () => [],
  clearSentMails: () => undefined,
}));

vi.mock('../../src/notifications/mailQueueRetention', () => ({
  startRetentionScheduler,
}));

import { startServer } from '../../src/server';

type Running = Awaited<ReturnType<typeof startServer>>;

describe('startServer and the persisted mail queue', () => {
  let running: Running | undefined;

  afterEach(async () => {
    await running?.close().catch(() => undefined);
    running = undefined;
    flushMailQueue.mockClear();
    startRetentionScheduler.mockClear();
  });

  it('starts mail queue retention once after the server begins listening, not at import time', async () => {
    expect(startRetentionScheduler).not.toHaveBeenCalled();

    running = await startServer({ port: 0 });

    expect(startRetentionScheduler).toHaveBeenCalledTimes(1);
  });

  it('drains persisted queued mail on startup', async () => {
    running = await startServer({ port: 0 });

    await vi.waitFor(() => expect(flushMailQueue).toHaveBeenCalled());
  });

  it('drains persisted queued mail before close() resolves', async () => {
    running = await startServer({ port: 0 });
    flushMailQueue.mockClear();

    await running.close();
    running = undefined;

    expect(flushMailQueue).toHaveBeenCalled();
  });
});
