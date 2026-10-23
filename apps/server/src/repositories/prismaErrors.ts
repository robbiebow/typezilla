/** Prisma error code (e.g. `P2002` unique violation, `P2025` record not found), if any. */
export function prismaCode(err: unknown): string | undefined {
  return (err as { code?: string }).code;
}
