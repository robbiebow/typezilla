# M9 Implementation Brief — Web UI

Read alongside `001-typezilla-rebuild.md` (M9 section) and prior briefs for conventions.

## Scope

**In (M9):**

### Next.js app setup in `apps/web/`

- Install: `next@^16.4.2`, `react@^19.3.1`, `react-dom@^19.3.1`, `@typezilla/shared` (workspace)
- `next.config.ts`, `tsconfig.json` (extends `../../tsconfig.base.json`, `moduleResolution: bundler`)
- `src/app/layout.tsx` (root layout, minimal global CSS), `src/lib/api.ts` (typed API client calling `API_URL` env var → apps/server)
- Routes:
  - `/login` — email/password form → POST `/auth/login` → redirect to `/`
  - `/register` — register form → POST `/auth/register` → show "check email" message
  - `/activate?token=...` — GET `/auth/activate` → redirect to `/login` on success
  - `/` — redirects to `/bugs`
  - `/bugs` — bug list: quicksearch input, results table (id/summary/status/priority/assignee), pagination
  - `/bugs/new` — bug create form (product select, component select, version select, summary, description) → POST `/rest/bug` → redirect to `/bugs/:id`
  - `/bugs/:id` — bug view: all fields, comments, attachments list, flags; "Add comment" form inline
  - `/admin/products` — product list + "New product" form → POST products endpoint → refresh
  - `/admin/products/:id/groups` — group controls for a product

### Playwright e2e tests (`apps/web/e2e/`)

- `playwright.config.ts`: two `webServer` entries — one starts apps/server (`tsx src/server.ts`), one starts `next dev` for apps/web. Both are started by globalSetup which also starts mysql-memory-server and runs Prisma migrations.
- `globalSetup.ts`: starts mysql-memory-server, sets `DATABASE_URL`, runs `prisma migrate deploy`, seeds via `runSeed()`, starts apps/server on port 3001, writes port to process.env for cleanup in globalTeardown.
- Test files:
  - `auth.spec.ts`: register → check "check email" shown; activate via direct URL; login → `/bugs` redirect; logout → `/login`
  - `bugLifecycle.spec.ts`: login as seeded user → `/bugs/new` → fill form → submit → land on bug view with comment 1; add comment → visible
  - `search.spec.ts`: navigate to `/bugs`, quicksearch by summary keyword → result contains seeded bug; pagination shows correct page
  - `admin.spec.ts`: login as admin-group user → create product → appears in product list; non-admin sees 403 on product create

**Out (M9):** full admin console (custom fields, flag type admin, user management, workflow config), responsive/accessible polish, theming, i18n (post-v1).

## New packages in apps/web

- `next`, `react`, `react-dom`, `@typezilla/shared` (workspace)
- `@playwright/test` (devDep)

## Environment variables for apps/web

- `API_URL` — URL of apps/server (default `http://localhost:3001`)
- `AUTH_SECRET` — secret for cookie signing (any string in dev)

## Playwright setup notes

- Install Playwright browsers: `corepack pnpm exec playwright install chromium --with-deps`
- Run e2e: `corepack pnpm --filter @typezilla/web exec playwright test` (separate from unit/integration suites)
- Unit/integration suites (`corepack pnpm test`, `corepack pnpm test:integration`) must remain unaffected by M9 changes
- The `globalSetup.ts` re-uses `apps/server/test/helpers/db.ts` `startMysqlOnce()` pattern for MySQL bootstrap

## Conventions

- Server actions: use `fetch` to `process.env.API_URL` (no direct Prisma in apps/web — clean separation)
- Zod schemas from `@typezilla/shared` validate forms client-side before submit
- Minimal styling: CSS modules, no Tailwind (keep it movable)
