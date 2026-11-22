import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('nodemailer', async (importOriginal) => {
  const actual = await importOriginal<typeof import('nodemailer')>();
  const createTransport = vi.fn(actual.createTransport);
  return { ...actual, createTransport, default: { ...actual.default, createTransport } };
});

import nodemailer from 'nodemailer';
import { clearSentMails, getSentMails, getTransport } from '../../src/notifications/transport';

const ENV_KEYS = ['NODE_ENV', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS'] as const;
const saved: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const k of ENV_KEYS) saved[k] = process.env[k];
  clearSentMails();
});

afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
  vi.mocked(nodemailer.createTransport).mockClear();
});

describe('captured transport (NODE_ENV=test)', () => {
  it('records a sent message in getSentMails', async () => {
    process.env.NODE_ENV = 'test';

    await getTransport().sendMail({ to: 'a@x.io', subject: 'S', text: 'T' });

    expect(getSentMails()).toHaveLength(1);
    expect(getSentMails()[0]).toMatchObject({ to: 'a@x.io', subject: 'S', text: 'T' });
  });

  it('empties the list on clearSentMails', async () => {
    process.env.NODE_ENV = 'test';
    await getTransport().sendMail({ to: 'a@x.io', subject: 'S', text: 'T' });

    clearSentMails();

    expect(getSentMails()).toEqual([]);
  });
});

describe('SMTP transport (outside test)', () => {
  it('builds the transport from the SMTP_* env vars', () => {
    process.env.NODE_ENV = 'production';
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '2525';
    process.env.SMTP_USER = 'u';
    process.env.SMTP_PASS = 'p';

    getTransport();

    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: 'smtp.example.com',
        port: 2525,
        auth: { user: 'u', pass: 'p' },
      }),
    );
  });

  it('resolves an immediate send without capturing mail when SMTP fails', async () => {
    process.env.NODE_ENV = 'production';
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '2525';
    process.env.SMTP_USER = 'u';
    process.env.SMTP_PASS = 'p';
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: vi.fn().mockRejectedValue(new Error('SMTP unavailable')),
      close: vi.fn(),
    } as unknown as ReturnType<typeof nodemailer.createTransport>);
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      await expect(
        getTransport().sendMail({ to: 'a@x.io', subject: 'S', text: 'T' }),
      ).resolves.toBeDefined();
    } finally {
      errorLog.mockRestore();
    }

    expect(getSentMails()).toEqual([]);
  });
});
