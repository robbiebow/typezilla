export default async function globalTeardown(): Promise<void> {
  const h = (globalThis as Record<string, unknown>).__e2e as
    | { server: { close(): Promise<void> }; db: { stop(): Promise<void> } }
    | undefined;
  await h?.server.close();
  await h?.db.stop();
}
