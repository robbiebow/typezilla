import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { getDatabaseUrl } from './config';
import { PrismaClient } from './generated/prisma/client';

// Prisma 7 requires a driver adapter; the URL is read at import time.
const adapter = new PrismaMariaDb(getDatabaseUrl());

// Prisma 7 returns Bytes columns as Uint8Array; expose them as Buffer.
export const prisma = new PrismaClient({ adapter }).$extends({
  result: {
    attachment: {
      content: {
        needs: { content: true },
        compute: ({ content }) => Buffer.from(content),
      },
    },
  },
});
