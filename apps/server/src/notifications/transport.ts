import nodemailer, { type SendMailOptions, type Transporter } from 'nodemailer';

export type MailTransport = Pick<Transporter, 'sendMail'>;

const sentMails: SendMailOptions[] = [];

export const getSentMails = () => sentMails;
export const clearSentMails = () => {
  sentMails.length = 0;
};

function createCapturingTransport(): MailTransport {
  return {
    sendMail: (async (mail: SendMailOptions) => {
      sentMails.push(mail);
      return { messageId: String(sentMails.length) };
    }) as Transporter['sendMail'],
  };
}

function createSmtpTransport(): MailTransport {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

/** In test env, returns a transport that records messages; otherwise an SMTP transport. */
export function getTransport(): MailTransport {
  return process.env.NODE_ENV === 'test' ? createCapturingTransport() : createSmtpTransport();
}
