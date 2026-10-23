import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { getDatabaseUrl } from './config';
import { PrismaClient } from './generated/prisma/client';

// Prisma 7 requires a driver adapter; the URL is read at import time.
const adapter = new PrismaMariaDb(getDatabaseUrl());

export const prisma = new PrismaClient({ adapter });
