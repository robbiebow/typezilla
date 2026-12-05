import { randomUUID } from 'node:crypto';
import nodemailer, { type SendMailOptions, type Transporter } from 'nodemailer';
import type { Prisma } from '../generated/prisma/client';
import { prisma } from '../db';
import { getSystemParameter } from '../repositories/systemParameterRepository';

export type MailTransport = Pick<Transporter, 'sendMail'>;

const sentMails: SendMailOptions[] = [];
const QUEUE_FLUSH_MS = 60_000;
const FLUSH_BATCH = 50;
const MAX_MAIL_ATTEMPTS = 10;
const CLAIM_STALE_MS = 10 * 60_000;
let flushTimer: NodeJS.Timeout | undefined;

export const getSentMails = () => sentMails;
export const clearSentMails = () => {
  sentMails.length = 0;
};

/** Stored value of a parameter, or null when unset or the store is unreadable. */
async function readParam(name: string): Promise<string | null> {
  try {
    return await getSystemParameter(name);
  } catch {
    return null;
  }
}

const isOn = (value: string | null) => value === '1' || value === 'true';

function smtpLogger() {
  const log = (...args: unknown[]) =>
    console.log('[smtp]', ...args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))));
  return {
    level: () => undefined,
    trace: () => undefined,
    debug: log,
    info: log,
    warn: log,
    error: log,
    fatal: log,
  };
}

function createEnvTransport(): Transporter {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

/**
 * Delivers mail over SMTP and rethrows SMTP failures. The immediate-send path logs
 * them so a mail outage never fails the triggering change; the queue path leaves
 * the row pending for retry.
 */
async function sendViaSmtp(mail: SendMailOptions, envTransport?: Transporter): Promise<void> {
  if (envTransport && (await readParam('smtpserver')) === null) {
    await envTransport.sendMail(mail);
    return;
  }
  const [server, username, password, ssl, debug] = await Promise.all([
    readParam('smtpserver'),
    readParam('smtp_username'),
    readParam('smtp_password'),
    readParam('smtp_ssl'),
    readParam('smtp_debug'),
  ]);
  const secure = isOn(ssl);
  const [host, portText] = (server ?? process.env.SMTP_HOST ?? 'localhost').split(':');
  const port = Number(portText ?? process.env.SMTP_PORT ?? (secure ? 465 : 25));
  const user = username || process.env.SMTP_USER;
  const pass = username ? (password ?? '') : process.env.SMTP_PASS;
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    ...(user ? { auth: { user, pass }, authMethod: 'LOGIN' } : {}),
    ...(isOn(debug) ? { logger: smtpLogger(), debug: true } : {}),
  });
  try {
    await transporter.sendMail(mail);
  } finally {
    transporter.close();
  }
}

async function deliver(mail: SendMailOptions, envTransport?: Transporter): Promise<void> {
  const method = (await readParam('mail_delivery_method')) ?? '';
  if (method === 'None') return;
  if (method === 'SMTP' || (method !== 'Test' && process.env.NODE_ENV !== 'test')) {
    const from = mail.from ?? (await readParam('mailfrom')) ?? 'bugzilla-daemon';
    await sendViaSmtp({ ...mail, from }, envTransport);
    return;
  }
  const from = mail.from ?? (await readParam('mailfrom'));
  sentMails.push(from ? { ...mail, from } : mail);
}

/** Rows a flush may pick up: undelivered, unabandoned, unclaimed or claimed by a dead instance. */
function claimable(cutoff: Date): Prisma.MailQueueEntryWhereInput {
  return {
    deliveredAt: null,
    abandonedAt: null,
    OR: [{ claimedAt: null }, { claimedAt: { lt: cutoff } }],
  };
}

/**
 * Delivers up to FLUSH_BATCH pending MailQueueEntry rows, including rows inserted
 * by other instances. Each row is claimed with a single atomic `updateMany`
 * guarded by the same predicate, so concurrent or overlapping flushes hand a row
 * to one sender. Delivery is at-least-once, not exactly-once: a process that
 * crashes (or hangs) between the claim and the `deliveredAt` write has its claim
 * reclaimed once CLAIM_STALE_MS old and the mail is sent again. A failed delivery
 * is contained: the row stays pending (its claim is reclaimed once CLAIM_STALE_MS
 * old) until its attempts reach MAX_MAIL_ATTEMPTS, when it is abandoned and never
 * retried.
 */
export async function flushMailQueue(): Promise<void> {
  const rows = await prisma.mailQueueEntry.findMany({
    where: claimable(new Date(Date.now() - CLAIM_STALE_MS)),
    orderBy: { id: 'asc' },
    take: FLUSH_BATCH,
  });
  if (rows.length === 0) return;
  // Built lazily per flush; the row only ever carries `mail`, never a Transporter.
  const envTransport = createEnvTransport();
  for (const row of rows) {
    const claimToken = randomUUID();
    const now = new Date();
    const claim = await prisma.mailQueueEntry.updateMany({
      where: { id: row.id, ...claimable(new Date(now.getTime() - CLAIM_STALE_MS)) },
      data: { claimToken, claimedAt: now, attempts: { increment: 1 } },
    });
    if (claim.count !== 1) continue; // Another flush claimed the row first.
    try {
      await deliver(row.mail as SendMailOptions, envTransport);
      await prisma.mailQueueEntry.updateMany({
        where: { id: row.id, claimToken },
        data: { deliveredAt: new Date() },
      });
    } catch (err) {
      // Contain the failure: the row stays pending for the next flush ...
      console.error('queued mail delivery failed:', err instanceof Error ? err.message : err);
      const failed = await prisma.mailQueueEntry.findUnique({ where: { id: row.id } });
      if (failed && failed.attempts >= MAX_MAIL_ATTEMPTS) {
        // ... except once its attempts are exhausted, when it is abandoned.
        await prisma.mailQueueEntry.updateMany({
          where: { id: row.id, claimToken },
          data: { abandonedAt: new Date() },
        });
      }
    }
  }
}

async function send(
  mail: SendMailOptions,
  envTransport?: Transporter,
): Promise<{ messageId: string }> {
  if (isOn(await readParam('use_mailer_queue'))) {
    // Persist the mail; this instance's timer or any other instance delivers it.
    await prisma.mailQueueEntry.create({ data: { mail: mail as Prisma.InputJsonValue } });
    flushTimer ??= setTimeout(() => void flushMailQueue().catch(() => undefined), QUEUE_FLUSH_MS);
    flushTimer.unref();
  } else {
    try {
      await deliver(mail, envTransport);
    } catch (err) {
      // A mail outage must not fail the change that triggered the mail.
      console.error('SMTP delivery failed:', err instanceof Error ? err.message : err);
    }
  }
  return { messageId: String(sentMails.length) };
}

/** Transport whose delivery behavior is read from the MTA parameters on every send. */
export function getTransport(): MailTransport {
  const envTransport = process.env.NODE_ENV === 'test' ? undefined : createEnvTransport();
  return {
    sendMail: ((mail: SendMailOptions) => send(mail, envTransport)) as Transporter['sendMail'],
  };
}
