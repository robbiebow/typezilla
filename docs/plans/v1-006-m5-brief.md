# M5 Implementation Brief — Attachments and Flags

Read alongside `001-typezilla-rebuild.md` (M5 section) and prior briefs for conventions.

## Scope

**In (M5):**

### Attachments

- `Attachment` Prisma model: `id`, `bugId`, `authorEmail`, `filename`, `mimeType`, `size Int`, `content Bytes`, `isObsolete Boolean @default(false)`, `createdAt`
- Migration: `attachment`
- `attachmentRepository.ts`:
  - `createAttachment(bugId, authorEmail, file: { filename, mimeType, content: Buffer })` — validates bugId exists, stores content as bytes, returns id
  - `getAttachment(id)` — returns full row including `content`
  - `listAttachments(bugId)` — returns all attachments for bug, **without** `content` field (metadata only)
  - `markObsolete(id, userId)` — only the attachment's author or an admin (editbugs group member) may obsolete; throws `ForbiddenError` otherwise

### Flags

- `FlagType` Prisma model: `id`, `name`, `description`, `isActive Boolean @default(true)`, `isRequestable Boolean @default(false)`, `isMultiplicable Boolean @default(false)`, `targetBugs Boolean @default(true)`, `targetAttachments Boolean @default(true)`
- `Flag` Prisma model: `id`, `flagTypeId`, `bugId`, `attachmentId Int?` (nullable — bug-level flag if null), `status` (enum `FlagStatus = '?' | '+' | '-'`), `setterEmail`, `requesteeEmail String?`, `createdAt`, `updatedAt`
  - Unique constraint: `@@unique([bugId, attachmentId, flagTypeId])` when `isMultiplicable` is false (enforced in repository, not DB — DB has the row, repo rejects duplicates)
- Migration: `flag_type_flag`
- `flagRepository.ts`:
  - `createFlagType(data)` — admin only (editbugs; throw `ForbiddenError` if denied); validates name unique
  - `setFlag(bugId, attachmentId?, flagTypeId, status, setterEmail, requesteeEmail?)`:
    - If `status = '?'`: only allowed when `flagType.isRequestable = true`; `requesteeEmail` required
    - If non-requestable type: `requesteeEmail` must be absent
    - If `!flagType.isMultiplicable`: upserts (one flag per type per bug/attachment)
    - Records a `BugActivity` row for the flag change (field `flag:<flagTypeName>`, oldValue previous status or null, newValue new status)
  - `clearFlag(flagId, actorEmail)` — removes flag, records `BugActivity`
  - `listFlags(bugId)` — returns flags with their type names

**Out (M5):** attachment patches/diffs, flag type product/component targeting, attachment serving via HTTP (M8).

## New migrations (named, never db push)

`attachment` → `flag_type_flag`

## Conventions

- Follow M0-M1 patterns: `*.test-int.ts`, `truncateAll` auto-discovers new tables
- Commands: `corepack pnpm test` and `corepack pnpm test:integration` from repo root
- `FlagStatus` type/enum exported from `packages/shared`; flag status values are validated with Zod in `packages/shared/src/schemas/flag.ts`
- `content` field on `Attachment` is `Bytes` in Prisma — use `Buffer` in TypeScript; never include it in `listAttachments` return
