import nodemailer, { type SendMailOptions, type Transporter } from 'nodemailer';
import { getSystemParameter } from '../repositories/systemParameterRepository';

export type MailTransport = Pick<Transporter, 'sendMail'>;

const sentMails: SendMailOptions[] = [];
const queue: { mail: SendMailOptions; envTransport?: Transporter }[] = [];
const QUEUE_FLUSH_MS = 60_000;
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
  const log = (...args: unknown[]) => console.log('[smtp]', ...args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))));
  return { level: () => undefined, trace: () => undefined, debug: log, info: log, warn: log, error: log, fatal: log };
}

function createEnvTransport(): Transporter {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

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
  } catch (err) {
    // A mail server outage must not fail the change that triggered the mail.
    console.error('SMTP delivery failed:', err instanceof Error ? err.message : err);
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

/** Delivers every queued message (use_mailer_queue); runs on a timer and on demand. */
export async function flushMailQueue(): Promise<void> {
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = undefined;
  for (const { mail, envTransport } of queue.splice(0)) await deliver(mail, envTransport);
}

async function send(mail: SendMailOptions, envTransport?: Transporter): Promise<{ messageId: string }> {
  if (isOn(await readParam('use_mailer_queue'))) {
    queue.push({ mail, envTransport });
    flushTimer ??= setTimeout(() => void flushMailQueue().catch(() => undefined), QUEUE_FLUSH_MS);
    flushTimer.unref();
  } else {
    await deliver(mail, envTransport);
  }
  return { messageId: String(sentMails.length) };
}

/** Transport whose delivery behavior is read from the MTA parameters on every send. */
export function getTransport(): MailTransport {
  const envTransport = process.env.NODE_ENV === 'test' ? undefined : createEnvTransport();
  return { sendMail: ((mail: SendMailOptions) => send(mail, envTransport)) as Transporter['sendMail'] };
}
