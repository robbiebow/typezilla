# typezilla

A TypeScript reimplementation of Bugzilla — a bug-tracking system built as a pnpm monorepo with a Fastify API server, a Next.js web UI, and a shared validation and permissions library.

## Repository structure

```
apps/
  server/   Fastify REST API, Prisma ORM, MySQL
  web/      Next.js 16 frontend
packages/
  shared/   Zod schemas, workflow state machine, permission functions
```

## Prerequisites

- Node.js 22+
- corepack (`corepack enable`)
- pnpm 12 (managed by corepack)

## Quick start

Run the install script — it checks prerequisites, creates `.env` files, installs
dependencies, runs migrations, and seeds the database:

```sh
bash install.sh
```

The script asks whether to use Docker Compose (recommended) or a manually
managed MySQL instance, then prints the exact commands to start the server and
web UI.

## Manual setup

If you prefer step-by-step control:

```sh
corepack pnpm install
cp .env.example .env                    # set DATABASE_URL
cp apps/web/.env.example apps/web/.env  # set API_URL and AUTH_SECRET
```

Default `DATABASE_URL` for local development:

```
mysql://bugzilla:bugzilla@localhost:3306/bugzilla
```

Run the database and server with Docker Compose (optional, for local dev parity):

```sh
docker compose up
```

Or start the server directly (requires a running MySQL instance):

```sh
corepack pnpm --filter @bugzilla/server exec prisma migrate deploy
corepack pnpm --filter @bugzilla/server seed
corepack pnpm --filter @bugzilla/server exec tsx src/server.ts
```

Start the web app:

```sh
corepack pnpm --filter @bugzilla/web dev
```

## Running tests

Unit tests (no database required):

```sh
corepack pnpm test
```

Integration tests (start a temporary MySQL instance automatically via `mysql-memory-server`):

```sh
corepack pnpm test:integration
```

End-to-end tests (starts both apps against a temporary database):

```sh
corepack pnpm e2e
```

## Key features

| Feature | Notes |
|---|---|
| Bug lifecycle | Data-driven status/resolution state machine with `validateTransition` and `validateResolution` pure functions |
| Permission engine | `canSeeProduct`, `canEnterBug`, `canConfirmBug`, `canEditBug`, `canSeeComment` — pure functions in `packages/shared`, property-tested with fast-check |
| Authentication | bcrypt passwords, signed session cookies, SHA-256-hashed API keys, single-use activation tokens |
| Search | Quicksearch token parser and boolean chart query builder (AND of OR groups) compiled to Prisma `where` clauses |
| Saved searches | Persist and re-run boolean chart queries; shareable across users |
| Attachments | Stored as bytes in MySQL; metadata-only list endpoint; obsolete marking |
| Flags | Requestable and non-requestable flag types with multiplicable option |
| Notifications | nodemailer-based bugmail with per-event preferences, own-change suppression, and user watches |
| REST API | Bugzilla-style error envelope `{ error, code, message }`, pagination, rate limiting, OpenAPI spec via `@fastify/swagger` |

## Architecture decisions

- **MySQL only.** All database interactions go through Prisma with named migrations. `db push` is never used.
- **Shared Zod schemas.** `packages/shared` owns all validation schemas and pure business logic. The server and web client import from the same source, eliminating duplication.
- **No direct database access from the web app.** `apps/web` calls the REST API exclusively.
- **Test isolation.** Integration tests boot MySQL via `mysql-memory-server` and truncate all tables between tests — no test depends on Docker.

## CI

GitHub Actions runs unit tests (`pnpm test`) and integration tests (`pnpm test:integration`) on every push and pull request. See [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
