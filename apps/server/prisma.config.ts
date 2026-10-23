import { defineConfig } from 'prisma/config';

// Prisma 7: connection URL for Migrate lives here, not in schema.prisma.
// Read straight from process.env (set by test helper, or by the dev environment).
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
