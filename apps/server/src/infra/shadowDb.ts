import { AsyncLocalStorage } from 'node:async_hooks';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { getDatabaseUrl } from '../config';
import { PrismaClient } from '../generated/prisma/client';

export interface ShadowConfig {
  host: string;
  port: string;
  socket: string;
  database: string;
}

const storage = new AsyncLocalStorage<PrismaClient>();
const clients = new Map<string, PrismaClient>();

/** Models read from the shadow database; everything else (users, sessions, params...) stays on primary. */
const SHADOW_MODELS = new Set([
  'bug',
  'product',
  'component',
  'version',
  'classification',
  'productGroupControl',
  '$transaction',
]);

/** The shadow client for `config`, or null when no shadow database is named. Credentials come from DATABASE_URL. */
export function shadowClientFor(config: ShadowConfig): PrismaClient | null {
  if (!config.database) return null;
  const key = JSON.stringify(config);
  let client = clients.get(key);
  if (!client) {
    const primary = new URL(getDatabaseUrl());
    const port = Number(config.port || primary.port || 3306);
    client = new PrismaClient({
      adapter: new PrismaMariaDb({
        user: decodeURIComponent(primary.username),
        password: decodeURIComponent(primary.password),
        database: config.database,
        ...(config.socket
          ? { socketPath: config.socket }
          : { host: config.host || primary.hostname, port }),
        connectionLimit: 2,
        connectTimeout: 2000,
        acquireTimeout: 4000,
      }),
    });
    clients.set(key, client);
  }
  return client;
}

/** Runs `done` (the rest of the request) with shadow read routing enabled. */
export function runWithShadow(client: PrismaClient, done: () => void): void {
  storage.run(client, done);
}

/** Disconnects and forgets every shadow client (app shutdown). */
export async function closeShadowClients(): Promise<void> {
  const open = [...clients.values()];
  clients.clear();
  await Promise.all(open.map((client) => client.$disconnect()));
}

/** Wraps the primary client so shadow-model reads inside `runWithShadow` hit the shadow client. */
export function withShadowRouting<T extends object>(primary: T): T {
  return new Proxy(primary, {
    get(target, prop) {
      const shadow = storage.getStore();
      const owner = shadow && typeof prop === 'string' && SHADOW_MODELS.has(prop) ? shadow : target;
      const value = Reflect.get(owner, prop, owner);
      return typeof value === 'function' ? value.bind(owner) : value;
    },
  });
}
