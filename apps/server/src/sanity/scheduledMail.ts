import { getTransport } from '../notifications/transport';
import { runSanityChecks } from './checker';

/** Mails the sanity check report to `recipientEmail`; sends nothing when the checks pass. */
export async function sendScheduledSanityCheckMail(recipientEmail: string): Promise<void> {
  const problems = await runSanityChecks();
  if (problems.length === 0) return;
  const text = problems
    .map((p) => {
      const ids = p.bugIds?.length ? ` (bugs: ${p.bugIds.join(', ')})` : '';
      return `${p.check}: ${p.message}${ids}`;
    })
    .join('\n');
  await getTransport().sendMail({ to: recipientEmail, subject: 'Sanity check report', text });
}
