import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { AddressInfo } from 'node:net';
import { buildApp } from './app';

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
