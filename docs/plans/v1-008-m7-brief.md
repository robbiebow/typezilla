# M7 Implementation Brief — Notifications

Read alongside `001-typezilla-rebuild.md` (M7 section) and prior briefs for conventions.

## Scope

**In (M7):**

### New Prisma models (two migrations: `email_preference`, `watch_user`)

- `EmailPreference`: `userId`, `event` (enum string: `COMMENT | FIELD_CHANGE | ATTACHMENT | FLAG`), `enabled Boolean @default(true)` — composite PK `@@id([userId, event])`; FK to User
- `WatchUser`: `watcherId`, `watchedId` — composite PK; both FK to User; no self-watch constraint enforced in DB (enforced in repo)

### Notification service (`apps/server/src/notifications/`)

- `transport.ts`: exports `getTransport()` returning a nodemailer `Transporter`; in test env (`NODE_ENV=test`) returns an in-memory captured transport (store sent messages in a module-level array, export `getSentMails()` and `clearSentMails()`); in prod returns a real SMTP transport via `SMTP_HOST/PORT/USER/PASS` env vars
- `bugmail.ts`: `sendBugMail(bugId, actorEmail, changes: BugActivity[], eventType: NotificationEvent)`:
  1. Loads bug (summary, reporter, assignee, CC list) + product name
  2. Resolves recipients: reporter + assignee + any CC users (from a `BugCc` model if exists — see below) + users watching the actor
  3. Filters: remove `actorEmail` (own-change suppression); remove users with `EmailPreference { event: eventType, enabled: false }`
  4. Composes subject: `[Bug N] <summary> (changed)` for field changes, `[Bug N] <summary> (comment)` for comments
  5. Composes body: Bugzilla-style diff block — `FieldName: <oldValue> → <newValue>` per BugActivity row; appends new comment text for COMMENT events
  6. Sends via `getTransport().sendMail` — one message per recipient
- Integrate `sendBugMail` call into `bugRepository.updateBug` (after successful transaction) and `commentRepository.addComment` (new function — add a comment to an existing bug, separate from the creation-time description comment)

### `BugCc` model (new, migration `bug_cc`)

- `bugId`, `email` — composite PK; FK to Bug
- `addCc(bugId, email)`, `removeCc(bugId, email)`, `listCc(bugId)` in `apps/server/src/repositories/bugCcRepository.ts`

### WatchUser repository (`apps/server/src/repositories/watchUserRepository.ts`)

- `addWatch(watcherId, watchedId)` — rejects self-watch (`WatchError`)
- `removeWatch(watcherId, watchedId)`
- `getWatchers(userId)` — returns emails of users watching this userId

### EmailPreference repository (`apps/server/src/repositories/emailPreferenceRepository.ts`)

- `setPreference(userId, event, enabled)`
- `getPreferences(userId)` — returns `Record<NotificationEvent, boolean>` (defaults true if no row)

**Out (M7):** whining/scheduled reports (post-v1), notification digest batching, HTML email templates, SMTP config UI.

## New packages in apps/server

- `nodemailer` + `@types/nodemailer`

## Notification events

```ts
export type NotificationEvent = 'COMMENT' | 'FIELD_CHANGE' | 'ATTACHMENT' | 'FLAG';
```
Exported from `packages/shared`.

## Test strategy

- Unit: `apps/server/test/unit/bugmail.test.ts` — mock `getTransport` + Prisma, assert correct recipients list (including watchers), own-change suppression, preference filtering, subject/body shape
- Integration: `apps/server/test/integration/notifications.test-int.ts` — real DB, captured in-memory transport; seed users+bug+cc+watches+prefs; call `updateBug` and `addComment`, assert `getSentMails()` correct recipient list and content
- Integration: `apps/server/test/integration/watchUser.test-int.ts` and `emailPreference.test-int.ts` — repository CRUD

## Conventions

- `corepack pnpm test` + `corepack pnpm test:integration` from repo root
- Captured transport must be reset in `beforeEach` via `clearSentMails()`; tests must never depend on mail order across tests
