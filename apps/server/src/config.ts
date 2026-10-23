/**
 * Connection URL for MySQL, in the form `mysql://USER:PASSWORD@HOST:PORT/DATABASE`.
 * Read on every call so test helpers can set `process.env.DATABASE_URL` before first use.
 * Returns an empty string when unset; the driver reports the error on connect.
 */
export function getDatabaseUrl(): string {
  return process.env.DATABASE_URL ?? '';
}
