import { realpathSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { AddressInfo } from 'node:net';

// Load env files before importing app.ts: db.ts reads DATABASE_URL at import time.
// Reads the server .env first, then the repo-root .env; existing process env wins.
for (const envPath of [
  path.resolve(import.meta.dirname, '../.env'),
  path.resolve(import.meta.dirname, '../../../.env'),
]) {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // File absent is fine; process env or the other file may provide the values.
  }
}

// Fail closed before the app loads: in production the form-token HMAC secret
// must come from BUG_TOKEN_SECRET (the deterministic fallback is test/dev only).
const { assertTokenSecretConfigured } = await import('./bugTokens');
assertTokenSecretConfigured();

// Must load after the env files above: db.ts (transitively) reads DATABASE_URL at import time.
const { buildApp } = await import('./app');

export interface StartOptions {
  port?: number;
  host?: string;
}

export async function startServer(
  opts: StartOptions = {},
): Promise<{ port: number; close(): Promise<void> }> {
  const app = buildApp();
  // Imported here (after the env files are loaded) and lazily, so startup never
  // forces the Prisma-backed module at import time.
  const { flushMailQueue } = await import('./notifications/transport');
  await app.listen({ port: opts.port ?? 3000, host: opts.host ?? '127.0.0.1' });
  const { port } = app.server.address() as AddressInfo;
  // Decision 13 (M4): the whine scheduler starts only here, never from buildApp().
  const { startWhineScheduler } = await import('./whine/scheduler');
  startWhineScheduler();
  // Retention scheduler: imported lazily (keeps Prisma out of import time), started once here.
  const { startRetentionScheduler } = await import('./notifications/mailQueueRetention');
  startRetentionScheduler();
  // Digest flush scheduler (M5): same pattern — lazy import, explicit start,
  // hard off under NODE_ENV=test.
  const { startBugDigestScheduler } = await import('./notifications/bugmail');
  startBugDigestScheduler();
  // Queued mail is durable (MailQueueEntry): drain what earlier instances left behind,
  // fire-and-forget so a startup failure never kills the process.
  void flushMailQueue().catch((err) => console.error('mail queue flush failed:', err));
  return {
    port,
    close: async () => {
      // Awaiting the final drains, but contained: a failed flush must not
      // prevent the process from shutting down.
      const { flushBugDigests } = await import('./notifications/bugmail');
      await flushBugDigests().catch((err) => console.error('bug digest flush failed:', err));
      await flushMailQueue().catch((err) => console.error('mail queue flush failed:', err));
      await app.close();
    },
  };
}

function isRunDirectly(): boolean {
  const entry = process.argv[1];
  return entry !== undefined && import.meta.url === pathToFileURL(realpathSync(entry)).href;
}

if (isRunDirectly()) {
  const { port } = await startServer({
    port: Number(process.env.PORT ?? 3000),
    host: process.env.HOST,
  });
  console.log(`Server listening on port ${port}`);
}
