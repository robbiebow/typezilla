import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { prisma as PrismaClient } from '../db';
import { parseEmailMessage } from './parse';
import { processEmailMessage } from './process';

type Out = { write(s: string): unknown };

export interface EmailCliDeps {
  stdin?: Buffer;
  stdout?: Out;
  stderr?: Out;
  prisma?: typeof PrismaClient;
}

/**
 * Bugzilla email_in.pl stand-in: reads one RFC 2822 message from stdin and
 * authenticates the existing account named by its From address. Shares the
 * full processing pipeline (and Message-ID deduplication) with POST /email_in.
 */
export async function runEmailCli(argv: string[], deps: EmailCliDeps = {}): Promise<0 | 1> {
  const stdout = deps.stdout ?? process.stdout;
  const stderr = deps.stderr ?? process.stderr;
  const raw = deps.stdin ?? readFileSync(0);
  try {
    const msg = parseEmailMessage(raw);
    if (!msg.from) {
      stderr.write('missing From address\n');
      return 1;
    }
    const db = deps.prisma ?? (await import('../db')).prisma;
    const user = await db.user.findUnique({ where: { email: msg.from } });
    if (!user || !user.isActive || user.disabledText) {
      stderr.write(`no active account for ${msg.from}\n`);
      return 1;
    }
    const result = await processEmailMessage({ raw, actor: { id: user.id, email: user.email } });
    stdout.write(`bug ${result.id}${result.duplicate ? ' (duplicate)' : ''}\n`);
    return 0;
  } catch (err) {
    stderr.write(`${(err as Error).message}\n`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runEmailCli(process.argv.slice(2)).then((code) => process.exit(code));
}
