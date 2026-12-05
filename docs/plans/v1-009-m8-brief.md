# M8 Implementation Brief — REST API Hardening

Read alongside `001-typezilla-rebuild.md` (M8 section) and prior briefs for conventions.

## Scope

**In (M8):**

### Error envelope (Bugzilla-compatible)

All error responses: `{ error: true, code: number, message: string }`. HTTP status matches code range (4xx client, 5xx server). Fastify `setErrorHandler` already exists — standardise every error class to a numeric code:

- `400` ValidationError → code 400
- `401` Unauthenticated → code 401
- `403` ForbiddenError → code 403
- `404` NotFoundError → code 404
- `409` WorkflowError → code 409 / ConflictError → code 409
- `500` default → code 500

### Pagination middleware (all list endpoints)

Every endpoint returning a list must accept and validate `?limit` (default 50, max 250) and `?offset` (default 0, min 0) via a shared Zod `paginationSchema` in `packages/shared`. Return envelope: `{ data: T[], total: number, limit: number, offset: number }`.

### REST routes (new file `apps/server/src/routes/` per resource)

Wire the repositories behind HTTP. Prioritised subset for M8:

- `GET /rest/bug` — list bugs (quicksearch, chart, columns, pagination) — uses `listBugs`
- `GET /rest/bug/:id` — get bug — uses `getBug`
- `POST /rest/bug` — create bug — uses `createBug`; auth required (session or API key)
- `PUT /rest/bug/:id` — update bug (field changes + transitions) — auth required
- `GET /rest/bug/:id/comment` — list comments (pagination)
- `POST /rest/bug/:id/comment` — add comment — auth required
- `GET /rest/bug/:id/attachment` — list attachment metadata (no content)
- `POST /rest/bug/:id/attachment` — upload attachment — auth required; `multipart/form-data`; install `@fastify/multipart`
- `GET /rest/attachment/:id` — download attachment (returns Buffer with Content-Type header)
- `GET /rest/bug/:id/flag` — list flags
- `POST /rest/bug/:id/flag` — set flag — auth required
- `DELETE /rest/bug/:id/flag/:flagId` — clear flag — auth required

### Rate limiting

Install `@fastify/rate-limit`. Limits: 200 req/min per IP (unauthenticated), 600 req/min per user (authenticated). Tests: 429 response with `Retry-After` header after threshold.

### OpenAPI schema

Install `@fastify/swagger` + `@fastify/swagger-ui`. Every route has a Zod-derived JSON Schema via `fastify-type-provider-zod`. A snapshot test asserts the generated spec doesn't change unexpectedly.

**Out (M8):** full REST parity for every resource (search, groups, users, flags-by-product, attachments-as-patch, dependency endpoints) — tracked for later. Admin routes — M9. WebSocket/streaming — out of v1 scope.

## New packages in apps/server

- `@fastify/multipart` (file uploads)
- `@fastify/rate-limit`
- `@fastify/swagger` + `@fastify/swagger-ui`
- `fastify-type-provider-zod`

## Test strategy

- Unit: error envelope shape for each error class (already partially in `errors.test.ts`)
- Integration: `apps/server/test/integration/restApi.test-int.ts` — Fastify inject tests for each new route, assert status/body/envelope shape; auth required routes return 401 without credentials; rate limit returns 429 after threshold (lower limit in test env via env var `RATE_LIMIT_MAX`)
- Snapshot: `apps/server/test/integration/openapi.test-int.ts` — builds the app, fetches `/documentation/json`, snapshots with `toMatchSnapshot()`

## Conventions

- `corepack pnpm test` + `corepack pnpm test:integration` from repo root
- Rate limit threshold configurable via `RATE_LIMIT_MAX` env var (default 200; tests use 5)
- `AUTH_COOKIE_SECURE=false` in test env (already set from M2)
