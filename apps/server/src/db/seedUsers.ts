import bcrypt from 'bcrypt';
import { prisma } from '../db';

export const SEED_PASSWORD = 'password123';

/** Test/e2e only. Idempotently creates user@example.com, admin@example.com and the `admin` group. */
export async function runSeedUsers(): Promise<void> {
  const rounds = Number(process.env.BCRYPT_ROUNDS) || 10;
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, rounds);
  const upsertUser = (email: string) =>
    prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, passwordHash, isActive: true },
    });
  const user = await upsertUser('user@example.com');
  void user;
  const admin = await upsertUser('admin@example.com');
  const group = await prisma.group.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin' },
  });
  await prisma.groupMember.upsert({
    where: { userId_groupId: { userId: admin.id, groupId: group.id } },
    update: {},
    create: { userId: admin.id, groupId: group.id },
  });
}
