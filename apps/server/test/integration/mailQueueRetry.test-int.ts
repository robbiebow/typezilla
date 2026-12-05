import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('nodemailer', async (importOriginal) => {
  const actual = await importOriginal<typeof import('nodemailer')>();
  const createTransport = vi.fn(actual.createTransport);
  return { ...actual, createTransport, default: { ...actual.default, createTransport } };
});

import nodemailer from 'nodemailer';
import { prisma } from '../../src/db';
import { clearSentMails, flushMailQueue, getSentMails } from '../../src/notifications/transport';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';

const set = setSystemParameter;
const PARAMS = ['mail_delivery_method'] as const;
const MAIL = { to: 'queue-retry@x.io', subject: 'Queued mail', text: 'Retry me' };

beforeEach(async () => {
  clearSentMails();
  await prisma.mailQueueEntry.deleteMany();
  await set('mail_delivery_method', 'SMTP');
  vi.mocked(nodemailer.createTransport).mockReturnValue({
    sendMail: vi.fn().mockRejectedValue(new Error('SMTP unavailable')),
    close: vi.fn(),
  } as unknown as ReturnType<typeof nodemailer.createTransport>);
});

afterEach(async () => {
  vi.mocked(nodemailer.createTransport).mockClear();
  await prisma.systemParameter.deleteMany({ where: { name: { in: [...PARAMS] } } });
});

describe('DB-backed mail queue retry and abandonment', () => {
  it('increments attempts without delivering or capturing mail when SMTP fails', async () => {
    const queued = await prisma.mailQueueEntry.create({ data: { mail: MAIL } });

    await flushMailQueue();

    const row = await prisma.mailQueueEntry.findUniqueOrThrow({ where: { id: queued.id } });
    expect(row.attempts).toBe(1);
    expect(row.deliveredAt).toBeNull();
    expect(getSentMails()).toEqual([]);
  });

  it('does not retry a failed row while its claim is fresh', async () => {
    const queued = await prisma.mailQueueEntry.create({ data: { mail: MAIL } });
    await flushMailQueue();

    await flushMailQueue();

    const row = await prisma.mailQueueEntry.findUniqueOrThrow({ where: { id: queued.id } });
    expect(row.attempts).toBe(1);
  });

  it('retries a failed row whose claim is older than ten minutes', async () => {
    const queued = await prisma.mailQueueEntry.create({ data: { mail: MAIL } });
    await flushMailQueue();
    await prisma.mailQueueEntry.update({
      where: { id: queued.id },
      data: { claimedAt: new Date(0) },
    });

    await flushMailQueue();

    const row = await prisma.mailQueueEntry.findUniqueOrThrow({ where: { id: queued.id } });
    expect(row.attempts).toBe(2);
  });

  it('abandons a stale claimed row on its tenth failed attempt and never retries it', async () => {
    const queued = await prisma.mailQueueEntry.create({
      data: {
        mail: MAIL,
        attempts: 9,
        claimToken: 'stale-claim',
        claimedAt: new Date(0),
      },
    });

    await flushMailQueue();

    const abandoned = await prisma.mailQueueEntry.findUniqueOrThrow({ where: { id: queued.id } });
    expect(abandoned.attempts).toBe(10);
    expect(abandoned.abandonedAt).not.toBeNull();
    const attemptsAfterAbandonment = vi.mocked(nodemailer.createTransport).mock.results.length;

    await flushMailQueue();

    const row = await prisma.mailQueueEntry.findUniqueOrThrow({ where: { id: queued.id } });
    expect(row.attempts).toBe(10);
    expect(vi.mocked(nodemailer.createTransport).mock.results).toHaveLength(
      attemptsAfterAbandonment,
    );
  });
});
