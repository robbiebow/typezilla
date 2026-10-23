import net from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { startServer } from '../../src/server';

// Contract under test:
//   startServer({ port?: number, host?: string }): Promise<{ port: number; close(): Promise<void> }>
// `port` is the actual bound port (resolved when 0 is requested).

type Running = Awaited<ReturnType<typeof startServer>>;

function canConnect(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: '127.0.0.1' });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });
}

describe('startServer', () => {
  let running: Running | undefined;

  afterEach(async () => {
    await running?.close().catch(() => undefined);
    running = undefined;
  });

  it('binds an ephemeral port when given port 0', async () => {
    running = await startServer({ port: 0 });

    expect(Number.isInteger(running.port)).toBe(true);
    expect(running.port).toBeGreaterThan(0);
  });

  it('responds to GET /health over real HTTP with 200 {"status":"ok"}', async () => {
    running = await startServer({ port: 0 });

    const res = await fetch(`http://127.0.0.1:${running.port}/health`);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  it('stops accepting connections after close() resolves', async () => {
    running = await startServer({ port: 0 });
    const { port } = running;
    expect(await canConnect(port)).toBe(true);

    await running.close();
    running = undefined;

    expect(await canConnect(port)).toBe(false);
  });
});
