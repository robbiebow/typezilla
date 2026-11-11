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

const { buildApp } = await import('./app');

export interface StartOptions {
  port?: number;
  host?: string;
}

export async function startServer(
  opts: StartOptions = {},
): Promise<{ port: number; close(): Promise<void> }> {
  const app = buildApp();
  await app.listen({ port: opts.port ?? 3000, host: opts.host ?? '127.0.0.1' });
  const { port } = app.server.address() as AddressInfo;
  // Decision 13 (M4): the whine scheduler starts only here, never from buildApp().
  const { startWhineScheduler } = await import('./whine/scheduler');
  startWhineScheduler();
  return { port, close: () => app.close() };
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
