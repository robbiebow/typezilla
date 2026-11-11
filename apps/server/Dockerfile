### Stage 1 — builder
# Full dependency install + prisma generate so the generated client is available.
FROM node:22-slim AS builder
RUN corepack enable
WORKDIR /app
COPY . .
# Install all deps (dev included) for prisma generate
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @typezilla/server exec prisma generate

### Stage 2 — runner
FROM node:22-slim AS runner
RUN corepack enable
WORKDIR /app
# Copy workspace manifests and lockfile first (layer caching)
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/server/package.json       ./apps/server/
# Production-only install (no mysql-memory-server, vitest, etc.)
RUN pnpm install --frozen-lockfile --prod
# Copy source and the generated Prisma client from the builder
COPY packages/shared/src ./packages/shared/src
COPY apps/server/src      ./apps/server/src
COPY apps/server/prisma   ./apps/server/prisma
COPY --from=builder /app/apps/server/src/generated ./apps/server/src/generated
# Non-root for security
RUN addgroup --system bugzilla && adduser --system --ingroup bugzilla bugzilla
USER bugzilla
ENV HOST=0.0.0.0 PORT=3000 NODE_ENV=production
EXPOSE 3000
# tsx is in devDependencies; use node with --import tsx/esm instead, or keep tsx at prod.
# Simplest production-safe choice: move tsx to dependencies (see note in apps/server/package.json)
# and run with tsx which has near-zero overhead for pre-compiled TS.
CMD ["pnpm", "--filter", "@typezilla/server", "exec", "tsx", "src/server.ts"]
