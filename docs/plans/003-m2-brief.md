# M2 Implementation Brief — Identity and Sessions

Read alongside `001-bugzilla-ts-rebuild.md` (M2 section) and `002-m0-m1-implementation.md` (conventions).

## Scope

**In (M2):**
- `User` model: email (unique), passwordHash, isActive, createdAt
- `ActivationToken` model: token (unique), userId, expiresAt, usedAt — single-use email-confirmation tokens
- `Session` model: id (uuid/cuid), userId, createdAt, expiresAt
- `ApiKey` model: keyHash (unique), userId, name, createdAt, revokedAt — stored hashed
- `Group` model: name (unique)
- `GroupMember` model: userId + groupId (composite PK)
- Registration endpoint `POST /auth/register`: validate input, hash password (bcrypt), create inactive User + ActivationToken; return token in response (tests intercept it — no actual email in M2)
- Activation endpoint `POST /auth/activate`: validate token, mark User active, mark token used, reject expired/already-used tokens
- Login endpoint `POST /auth/login`: validate credentials, bcrypt compare, reject unknown/inactive users with a generic error, create Session, set `sid` HttpOnly cookie; return user info
- Logout endpoint `POST /auth/logout`: delete session, clear cookie
- API key endpoint `POST /auth/api-keys`: require active session, generate key, store hash, return plaintext key once
- API key revoke endpoint `DELETE /auth/api-keys/:id`: mark revokedAt
- Auth middleware: `preHandler` that resolves the current user from cookie session OR `Authorization: ApiKey <key>` header; attaches `request.user`; routes can opt in
- Group CRUD: `POST /groups`, `POST /groups/:id/members`, `DELETE /groups/:id/members/:userId` — auth-protected (session or API key required)

**Out (M2):** product group controls / permission matrix (M3), user preferences, LDAP/OAuth.

## New migrations (named, ordered, never db push)

`user_session` → `activation_token` → `api_key` → `group_member`

## New packages to install in apps/server

- `bcrypt` + `@types/bcrypt` (password hashing, 10 rounds)
- `@fastify/cookie` (cookie plugin for session cookie)

## Shared Zod schemas (packages/shared/src/schemas/auth.ts, re-exported from index)

- `registerSchema`: email (z.string().email()), password (min 8 chars)
- `loginSchema`: email, password
- `createApiKeySchema`: name (non-empty string)

## Test conventions (follow M0-M1 patterns)

- Unit tests under `apps/server/test/unit/` — use Fastify inject, no DB
- Integration tests under `apps/server/test/integration/` named `*.test-int.ts` — use `apps/server/test/helpers/db.ts` and `apps/server/test/helpers/fixtures.ts`
- Confirm each new test fails on missing behavior before builder runs
- `corepack pnpm test` (unit, from repo root) and `corepack pnpm test:integration` (from repo root)

## Security requirements (auth is a critical domain)

- bcrypt compare must always run (constant-time), even when user not found — use a dummy hash to prevent timing oracle
- Session cookie: `httpOnly: true`, `sameSite: 'strict'`, `secure: false` (dev/test; env-gated for prod)
- API keys: generate with `crypto.randomBytes(32).toString('hex')`, hash with bcrypt before storing, return plaintext only on creation
- Activation tokens: `crypto.randomBytes(32).toString('hex')`, 24-hour expiry, single-use (usedAt set on activation)
- Never return passwordHash in any response

## DATABASE_URL / db helper conventions

Same as M0-M1: `getDatabaseUrl()` from `src/config.ts`, Prisma client from `src/db.ts`.
Integration tests use `test/helpers/db.ts` `truncateAll()` in `beforeEach` — add the new tables to the truncation list.

## Implementation decisions

- API keys are hashed with SHA-256, not bcrypt: they are random 256-bit tokens, and a deterministic hash enables indexed lookup.
