# Typezilla Rebuild — Implementation Plan

**Status:** Draft for review
**Size:** Large (new subsystem, design choices, many tasks)

## Goal

Rebuild Bugzilla — server, REST API, and web UI — as a modern TypeScript application, with feature parity for core bug tracking and test-first development throughout.

## Assumptions

These scope decisions were made to keep the first deliverable achievable. Flag any that are wrong before implementation starts.

1. **Clean-slate redesign, not a drop-in replacement.** No Bugzilla 5 schema compatibility or data migration in v1. A data importer is a post-v1 milestone. (If drop-in compatibility is required, Milestone 1 changes significantly.)
2. **MySQL only.** Bugzilla supports MySQL/MariaDB/PostgreSQL/SQLite; the rebuild standardizes on MySQL 8.x (InnoDB, `utf8mb4`).
3. **Core feature set** = Bugzilla's bug-tracking heart: products/components/versions, bugs, comments, attachments, flags, group-based permissions, search, workflow, email notifications, REST API, and both admin and end-user web UI.
4. **Deferred to post-v1** (out of scope): custom fields, voting, whining/scheduled reports, impersonation, LDAP/RADIUS auth, localization (English only), charts/reporting beyond basic lists, XML import/export, `mod_perl`-style performance tuning.
5. **Self-hosted monolith**, deployed with Docker. No multi-tenancy.

## Scope

**In (v1):**

- User accounts: registration, login (cookie sessions), API keys, user preferences
- Groups and the Bugzilla permission model: group inheritance, product group controls (entry, canconfirm, editbugs), private comments (insider group)
- Product taxonomy: classifications, products, components, versions, milestones, target milestones
- Bug lifecycle: create, view, edit; workflow states and resolutions; duplicate handling; dependency (blocks/depends-on) trees
- Comments, attachments, flag types and flags
- Search: quicksearch, structured advanced search (boolean charts), saved searches, bug lists with column selection, CSV export
- Email notifications: bugmail on changes, user watching, per-user notification preferences
- REST API: JSON, paginated, documented with OpenAPI, Bugzilla-style error envelope
- Web UI: authentication, bug entry, bug view, bug lists/search, admin screens for products/components/users/groups
- Audit trail: every bug field change recorded (who, when, old value, new value)

**Out (v1):** everything in Assumption 4.

## Design

### Repository layout

```
typezilla/
├── apps/
│   ├── server/        # Fastify REST API + domain logic
│   └── web/           # Next.js App Router UI (talks to server API)
├── packages/
│   └── shared/        # Zod schemas, TypeScript types, workflow + permission constants
├── docker-compose.yml # mysql, server, web, mailpit
└── docs/plans/
```

Managed as a pnpm workspace monorepo.

### Technology choices

| Concern    | Choice                                                                                                 | Rejected alternatives                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Runtime    | Node.js 22 LTS + Fastify, modular services                                                             | NestJS (DI ceremony outweighs benefit at this domain size); Express (too little structure) |
| Database   | MySQL 8.x (InnoDB, `utf8mb4`) + Prisma ORM + migrations                                                | Drizzle (migrations less mature at planning time); TypeORM (weaker type safety)            |
| Validation | Zod, shared between server and web forms                                                               | —                                                                                          |
| Auth       | Cookie sessions (bcrypt password hashing) + API keys (hashed at rest)                                  | JWT (revocation story worse for long-lived sessions)                                       |
| Search     | MySQL FULLTEXT indexes (`MATCH … AGAINST` on summary/comments) + query-builder AST for advanced search | Elasticsearch/OpenSearch (extra infrastructure for v1)                                     |
| Email      | nodemailer, pluggable transport (fake transport in dev/test)                                           | —                                                                                          |
| Web UI     | Next.js App Router                                                                                     | SPA (loses SSR forms); HTMX (smaller ecosystem)                                            |

### Core domain model (Prisma entities)

- `User`, `ProfileActivity`
- `Group`, `GroupMembership` (direct and regex-derived)
- `Classification`, `Product`, `Component`, `ComponentCc`, `Version`, `Milestone`
- `Bug` (status, resolution, severity, priority, hardware/OS fields, QA/contact assignees), `BugComment` (with `isPrivate`), `BugActivity` (audit log), `BugDependency` (blocks/depends on), `DuplicateMap`
- `Attachment`, `FlagType`, `Flag` (requestable, settable, multiplicable)
- `SavedSearch`, `UserSettings`, `WatchUser`, `EmailPreference`

### Permission engine

The heart of Bugzilla and the highest-risk component. Modeled as **pure functions over a permission matrix** (user groups + product group controls → effective rights), fully table-tested:

- Product-level controls: `entry`, `canconfirm`, `editbugs` group requirements; member/other visibility modes (`NA` / `Open` / `Delegated` / `Mandatory`).
- Comment privacy: private comments visible only to the insider group.
- Group inheritance: direct membership, group→group grants, and user-email regex membership.

### Workflow

Bugzilla's state machine, encoded as data and validated as pure functions:

- Statuses: `UNCONFIRMED`, `CONFIRMED`, `IN_PROGRESS`, `RESOLVED`, `VERIFIED`, `REOPENED`, `CLOSED`
- Resolutions: `FIXED`, `INVALID`, `WONTFIX`, `DUPLICATE`, `WORKSFORME`, `MOVED`
- Rules: resolution required iff status is `RESOLVED`/`VERIFIED`/`CLOSED`; duplicate link required iff `DUPLICATE`; reopen resets resolution.

## Test strategy

| Level          | Tool                                                | Scope                                                                                                       |
| -------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Unit           | Vitest                                              | Workflow transitions, permission matrix, search grammar AST, time/date handling, email preference filtering |
| Property-based | fast-check                                          | Permission matrix combinations; query AST round-trips                                                       |
| Integration    | Vitest + real MySQL (per-test transaction rollback) | API endpoints, repositories, migrations                                                                     |
| E2E            | Playwright                                          | Critical journeys: register → file bug → comment → resolve; admin creates product; search                   |
| Contract       | OpenAPI schema diff                                 | API surface changes are explicit                                                                            |

Commands: `pnpm test` (unit), `pnpm test:integration`, `pnpm test:e2e`, `pnpm dev` (docker-compose up). CI (GitHub Actions) runs lint, typecheck, unit, integration (MySQL service container), and e2e on every PR.

TDD rule at milestone level: every task starts with a failing test; each milestone ends with the full suite green and a demo-able increment.

## Milestones and tasks

Tasks are phrased _Test: <behavior> → Implement: <change>_. Early milestones are fully decomposed; later tasks are coarser and expanded by the `planner` agent at milestone entry. Each milestone ends green.

### M0 — Foundation

1. Test: CI workflow runs `pnpm test` on a clean checkout → Implement: monorepo scaffolding, pnpm workspaces, Vitest config, one smoke test
2. Test: docker-compose boots MySQL and server reaches `/health` → Implement: Fastify app shell, health endpoint, Dockerfiles
3. Test: Prisma migration applies to empty database → Implement: Prisma setup, initial migration baseline

### M1 — Core data model

1. Test: seed script creates classification/product/component/version → Implement: Prisma entities for product taxonomy + seed
2. Test: bug create validates required product/component/version → Implement: `Bug` entity + creation validation
3. Test: comment thread ordering is stable and paginated → Implement: `BugComment` entity + repository
4. Test: every field change writes a `BugActivity` row (who/when/old/new) → Implement: audit interceptor in the bug repository

### M2 — Identity and sessions

1. Test: register with valid email creates inactive-then-activated user → Implement: registration endpoint + activation token
2. Test: login with correct password sets signed session cookie; wrong password rejected with generic error → Implement: bcrypt + session store
3. Test: API key authenticates REST calls; stored hashed; revocable → Implement: API key issuance and middleware
4. Test: group membership grants and revocations audit to `ProfileActivity` → Implement: group management endpoints

### M3 — Permission engine (gate milestone)

1. Test: permission matrix cases (member/other control × group membership → see/enter/edit outcomes) → Implement: pure permission functions in `packages/shared`
2. Test: property-based — no combination of group controls lets an unauthorized user see a restricted bug → Implement: matrix invariants
3. Test: bug list and bug view filter by product visibility per requesting user → Implement: visibility filters in queries
4. Test: private comments hidden from non-insiders, present for insiders → Implement: comment privacy
5. Test: `editbugs` requirement enforced on bug edit per product → Implement: edit guards

### M4 — Bug lifecycle

1. Test: valid status transitions accepted; invalid ones rejected with the allowed set → Implement: workflow state machine (data-driven)
2. Test: resolution required iff resolved family; duplicate link required iff `DUPLICATE` → Implement: resolution rules
3. Test: reopen clears resolution and notifies → Implement: reopen path
4. Test: dependency graph rejects cycles; blocks/depends-on render both directions → Implement: `BugDependency` + graph queries
5. Test: comment with `is_private` respects M3 rules on edit → Implement: comment editing
6. Test: full journey e2e — file, comment, resolve as duplicate, reopen → Implement: journey wiring (Playwright)

### M5 — Attachments and flags

1. Test: attachment upload (multipart) stores content, serves back with correct type; obsolete marking works → Implement: attachments
2. Test: flag set/clear/requested transitions per flag type permissions (requestee must be grantee of request group) → Implement: flags
3. Test: flag type admin: multiplicable, requestable, product targeting → Implement: flag type CRUD

### M6 — Search and lists

1. Test: quicksearch parses tokens to summary/comment/product constraints → Implement: quicksearch parser
2. Test: boolean chart queries (AND of OR groups, any/all/none fields) translate to correct SQL → Implement: query AST → Prisma translation
3. Test: saved searches run identically after save; shareable → Implement: saved searches
4. Test: bug list column customization and CSV export round-trip → Implement: list rendering + export

### M7 — Notifications

1. Test: bug change emits correct bugmail to reporter/assignee/cc/watchers with correct diff block → Implement: bugmail composer + dispatch
2. Test: email preferences (per-event opt-out, own-bug suppression) filter recipients → Implement: preference filtering
3. Test: watching a user receives their bugmail → Implement: watch list

### M8 — REST API hardening

1. Test: all list endpoints paginate; `?limit/offset` validated → Implement: pagination middleware
2. Test: every error returns Bugzilla-style envelope `{ error: true, code, message }` with documented codes → Implement: error handler
3. Test: OpenAPI schema matches actual routes (schema diff test) → Implement: schema generation from Zod
4. Test: rate limiting returns 429 after threshold per key/IP → Implement: rate limiter

### M9 — Web UI

1. Test (e2e): login, file bug, view bug, comment → Implement: auth pages, bug entry form (shared Zod validation), bug view
2. Test (e2e): search with filters, navigate list, save search → Implement: search UI + lists
3. Test (e2e): admin creates product with group controls; permission effect visible to non-admin → Implement: admin screens

## Risks

| Risk                                                          | Mitigation                                                                                                                           |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Permission model fidelity (the classic rebuild failure point) | Pure functions, table-driven tests, property-based invariants, dedicated `reviewer` pass on M3 before any dependent milestone starts |
| Advanced search complexity (boolean charts)                   | Staged: structured filters first, grammar second; AST round-trip property tests                                                      |
| Schema churn in early milestones                              | Every migration is a TDD task; integration tests run against migrated schema, never `db push`                                        |
| UI scope creep (Bugzilla has hundreds of screens)             | API-first; UI is the last milestone, scoped to named screens only; new screens require a plan revision                               |
| Session/auth split across web and server                      | Web talks to the API exclusively through a typed client with shared Zod schemas — no duplicate auth logic                            |
| Orchestration cost over a long project                        | One milestone at a time via `/implement`; milestone gate = suite green + demo + reviewer pass                                        |

## Open questions

1. Is data migration from an existing Bugzilla instance needed for v1? (Currently: no, post-v1 importer.)
2. Deployment target: single Docker host, Kubernetes, or both?
3. Must existing Bugzilla REST clients work unmodified against the new API? (Currently: error envelope compatible, endpoints modeled on Bugzilla's `/rest/` shape, but no compatibility guarantee.)

## Next step

Approve the plan (or correct the assumptions), then run `/implement Milestone 0-1: foundation and core data model`.
