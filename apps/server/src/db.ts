import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from './generated/prisma/client';

// Prisma 7 requires a driver adapter; DATABASE_URL is read at import time.
const adapter = new PrismaMariaDb(process.env.DATABASE_URL ?? '');

export const prisma = new PrismaClient({ adapter });
