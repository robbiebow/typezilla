import { defineConfig } from 'vitest/config';

export default defineConfig({
  // apps/web's tsconfig sets `jsx: "preserve"` for Next.js; vitest needs the
  // automatic runtime to transform its .tsx components (no other workspace
  // package contains JSX).
  oxc: { jsx: { runtime: 'automatic' } },
  test: {
    include: [
      'packages/shared/test/**/*.test.ts',
      'apps/server/test/unit/**/*.test.ts',
      'apps/web/test/**/*.test.ts',
      'test/tooling/**/*.test.ts',
    ],
  },
});
