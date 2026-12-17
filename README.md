# Typezilla

A TypeScript reimplementation of Bugzilla 5.2, built as a testbed for [pi-tdd-agents](https://github.com/robbiebow/pi-tdd-agents), my test-driven agent harness. Most of the code was written by agents running on open-weight models served by Neuralwatt (DeepSeek 4.1, GLM 5.3, Qwen 3.8 and Inkling 2 Mini), working inside a red-green TDD loop with milestone gates and a separate reviewer agent.

Bugzilla was chosen because it is large, old and precisely specified, so "does it behave like Bugzilla?" has a checkable answer.

![Bug list](docs/screenshots/ux-bugs-after.png)

## What the experiment produced

- **About 5,000 automated tests, all gated in CI:** about 2,400 unit tests, about 2,600 integration tests against a real MySQL, and 96 Playwright end-to-end tests.
- **Parity checked against the real thing:** a contract suite replays recorded Bugzilla 5.2 REST request/response pairs, and a fidelity suite imports a Bugzilla-shaped database and compares every entity and field.
- **A 294-row parity matrix** covering Bugzilla's CGI pages, parameters, schema and WebService methods, each row closed with evidence ([matrix](docs/parity/bugzilla-5.2-matrix.md)).
- **An importer** for real Bugzilla 5.0/5.2 databases and XML exports.
- **A security review** of every permission path ([audit](docs/security-audit.md)).

## How it was built

Work ran in milestones (M0 to M8). Each milestone had a written brief in [`docs/plans/`](docs/plans/), tests written red-first, and a gate where a reviewer agent checked the work before sign-off. Gates did catch real problems, for example a test that mocked a response the server never sends and so could never fail. [`docs/STATUS.md`](docs/STATUS.md) is the running log, and [`docs/plans/ops-015-harness-and-hygiene.md`](docs/plans/ops-015-harness-and-hygiene.md) covers the cost and reliability tuning of the harness itself.

`graphify-out/` is a committed code knowledge graph that the agents query instead of grepping the source (see [`AGENTS.md`](AGENTS.md)). It is rebuilt on every change, so large diffs to it are expected.

## Documentation

- [User guide](docs/user/index.md), also served by the app at `/docs`
- [Reference](docs/reference.md): importer, features, security model, custom fields, CSV/reports/whining and parity status

## Repository structure

A pnpm monorepo with a Fastify API server, a Next.js web UI, and a shared validation and permissions library.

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
corepack pnpm --filter @typezilla/server exec prisma generate
```

Default `DATABASE_URL` for local development:

```
mysql://bugzilla:bugzilla@localhost:3307/bugzilla
```

Run the database and server with Docker Compose (optional, for local dev parity):

```sh
docker compose up
```

Or start the server directly (requires a running MySQL instance):

```sh
corepack pnpm --filter @typezilla/server exec prisma migrate deploy
corepack pnpm --filter @typezilla/server seed
corepack pnpm --filter @typezilla/server exec tsx src/server.ts
```

Start the web app:

```sh
corepack pnpm --filter @typezilla/web dev
```

### Local services and host ports

| Service      | Address               |
| ------------ | --------------------- |
| Web UI       | http://localhost:3100 |
| API          | http://localhost:3000 |
| MySQL        | localhost:3307        |
| Mailpit UI   | http://localhost:8026 |
| Mailpit SMTP | localhost:1026        |

MySQL is published on 3307 and Mailpit on 1026/8026 rather than the upstream
defaults (3306, 1025 and 8025) because those host ports are commonly claimed by
another local stack (for example the Foundation project's MySQL and MailHog).
Docker would otherwise fail to bind them while leaving the container running
and unreachable.

## Running tests

From a fresh clone, generate the Prisma client once first (`install.sh` does this for you). Typecheck and most unit tests fail without it:

```sh
corepack pnpm --filter @typezilla/server exec prisma generate
```

Format and lint (Biome, no database required; `format:check` is the CI gate):

```sh
corepack pnpm format:check
corepack pnpm lint
```

Unit tests (no database required):

```sh
corepack pnpm test
```

Typecheck (all three packages, no emit):

```sh
corepack pnpm typecheck
```

Integration tests (start a temporary MySQL instance automatically via `mysql-memory-server`):

```sh
corepack pnpm test:integration
```

End-to-end tests (starts both apps against a temporary database):

```sh
corepack pnpm e2e
```

Parity harnesses (integration config, MySQL via `mysql-memory-server`):

- `test:contract` replays recorded Bugzilla 5.2 REST request/response pairs
  against Typezilla and diffs the responses (volatile values normalized) — see
  `apps/server/test/contract/README.md`.
- `test:fidelity` imports a Bugzilla 5.2-shaped dump into a scratch database and
  compares every entity and field against the imported Typezilla database — see
  `apps/server/test/fidelity/README.md`.

```sh
corepack pnpm test:contract
corepack pnpm test:fidelity
```

Both are offline CI gates (the `test` job runs them after `test:integration`).
The real-client suite (`test/contract/clients/realClients.contract.test-int.ts`)
is excluded from the default `test:contract` run because it requires
`python-bugzilla` and the `bugzilla` CLI. To run it manually, install the
prerequisites (`pipx install python-bugzilla`, and point
`TYPEZILLA_CLIENT_PYTHON` at the venv's `bin/python`; optionally
`TYPEZILLA_BUGZILLA_CLI`) and run:

```sh
corepack pnpm test:contract:clients
```

See `apps/server/test/contract/README.md` for details.

Performance benchmark (temporary MySQL, seeds 100k bugs; not part of the gate):

```sh
corepack pnpm test:perf
```

The measured baseline and the M8 long-format fix are in
[`docs/perf-baseline.md`](docs/perf-baseline.md).

## CI

GitHub Actions runs on every push and pull request:

- `quality` — `format:check` and `lint` (Biome), no database required.
- `test` — typecheck, unit tests, integration tests, then offline contract and
  fidelity parity gates (`test:contract`, `test:fidelity`).
- `security` — Trivy secret/misconfig scan.
- `e2e` — Playwright end-to-end tests.

See [`.github/workflows/ci.yml`](.github/workflows/ci.yml). The real Python client
suite is intentionally **not** in CI (it needs `python-bugzilla` and the
`bugzilla` CLI); it remains a manual gate via `test:contract:clients`.

Repository administrators must mark the `quality` and `test` jobs as required
checks in branch protection; the `test` job includes the contract/fidelity
gates. Adding the jobs alone does not enforce merges.
