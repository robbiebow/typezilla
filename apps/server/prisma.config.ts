import { defineConfig } from 'prisma/config';
import { getDatabaseUrl } from './src/config';

// Prisma 7: connection URL for Migrate lives here, not in schema.prisma.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: getDatabaseUrl() },
});
