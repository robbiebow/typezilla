# M6 Implementation Brief — Search and Bug Lists

Read alongside `001-typezilla-rebuild.md` (M6 section) and prior briefs for conventions.

## Scope

**In (M6):**

### Quicksearch parser (`packages/shared/src/search/quicksearch.ts`)

- Pure function `parseQuickSearch(input: string): SearchClause[]`
- Tokens: `summary:foo`, `assignee:bar@x.com`, `product:Foo`, `component:Bar`, `status:RESOLVED`, `severity:critical`, `priority:P1`, bare words → summary match
- Returns an array of `{ field: string; value: string }` structs (AND-combined)
- Unit tested with golden cases from the Bugzilla quicksearch syntax

### Boolean chart query builder (`packages/shared/src/search/booleanChart.ts`)

- Types: `BooleanChartGroup` (OR of conditions), `BooleanChart` (AND of groups), `Condition { field, operator, value }`
- `Operator` enum: `contains | equals | notEquals | startsWith | isEmpty | isNotEmpty`
- Pure function `compileChart(chart: BooleanChart): { where: Prisma.BugWhereInput }` — translates the AST to a Prisma `where` clause; no DB access
- Unit tested with golden fixtures asserting the exact Prisma `where` shape

### Bug list query (`apps/server/src/repositories/bugRepository.ts`)

- `listBugs(userId, query: BugListQuery)`:
  - `query` fields: `quickSearch?: string`, `chart?: BooleanChart`, `columns?: string[]`, `limit?: number`, `offset?: number`
  - Applies `getVisibleProductIds` permission filter
  - Applies quicksearch via `parseQuickSearch` → `compileChart`-equivalent WHERE
  - Applies boolean chart if provided
  - Returns `{ bugs: BugRow[], total: number }` where `BugRow` contains only the requested `columns` (default: id, summary, status, priority, assignee, product)
  - Paginated with `limit` (default 50, max 250) and `offset`

### Saved searches (`apps/server/src/repositories/savedSearchRepository.ts`)

- `SavedSearch` Prisma model: `id`, `userId`, `name`, `chart Json` (stores `BooleanChart`), `isShared Boolean @default(false)`, `createdAt`
- Migration: `saved_search`
- `createSavedSearch(userId, name, chart, isShared?)`
- `getSavedSearch(id, requestingUserId)` — returns own or shared searches only; throws `NotFoundError` for private others'
- `runSavedSearch(id, requestingUserId, pagination?)` — loads search, runs via `listBugs`

### CSV export

- Pure function `bugsToCSV(bugs: BugRow[], columns: string[]): string` in `packages/shared/src/search/csv.ts`
- Proper RFC 4180 CSV: quote fields containing commas/newlines/quotes; escape internal quotes by doubling

**Out (M6):** full-text search ranking, OpenSearch/Elasticsearch, report charts (M10), column persistence per user (M9 UI).

## New migration: `saved_search`

## New shared exports (re-export from index)

- `parseQuickSearch`, `BooleanChart`, `BooleanChartGroup`, `Condition`, `Operator`, `compileChart`, `bugsToCSV`

## Test strategy

- Unit: `packages/shared/test/search/` — quicksearch golden cases, boolean chart compiler golden fixtures (assert exact Prisma `where` shape), CSV round-trip + RFC 4180 escaping
- Integration: `apps/server/test/integration/bugSearch.test-int.ts` — seed a product+bugs with known fields, run `listBugs` with quicksearch + chart + pagination, verify result set; run `runSavedSearch` round-trip; verify permission filter excludes invisible products
- Property-based (fast-check, already installed in packages/shared): `compileChart` always produces an object with a `where` key; `bugsToCSV` round-trips through a CSV parser

## Conventions

- Follow M0-M1 patterns; `corepack pnpm test` + `corepack pnpm test:integration` from repo root
- Pure functions in `packages/shared` may import `@prisma/client` types only for the `Prisma.BugWhereInput` type annotation — no runtime import of the Prisma client
