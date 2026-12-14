# Plan: Comprehensive end-user documentation (Google Developer Documentation Style Guide)

**Status: FINAL — scope decisions confirmed by user (all recommendations accepted).**

## Goal

Provide complete, task-oriented end-user documentation for typezilla, written to the
[Google Developer Documentation Style Guide](https://developers.google.com/style) and verified by CI checks so it cannot silently drift from the product.

## Product surface to document (from code recon)

- **Web UI routes** (`apps/web/src/app`): login/register/activate, MFA, bugs (new, list, detail, dependency tree, templates), search (quick, specific), saved searches, my bugs/requests/votes, reports (weekly, duplicates), charts, whines, profile (prefs, email, watch), attachments, and an admin section (products, users, params, keywords, flag types, custom fields, classifications).
- **Bug model**: statuses/resolutions governed by `packages/shared/src/workflow` (`TRANSITIONS`, `RESOLVED_STATUSES`, `REOPEN_TARGETS`); visibility by `permissions/bugVisibility`; flags, keywords, custom fields, see-also, votes, midair collision.
- **APIs**: REST (`/rest/*`), JSON-RPC, XML-RPC, API keys (`resolveApiKeyUser`), plus Bugzilla-parity compatibility.
- **Existing docs** are developer-facing (parity specs, status, plans, audits) — no user guide exists.

## Scope decisions (confirmed)

1. **Audience tiers**: all three — web UI end users (M1–M2), admins (M3), API consumers (M4).
2. **Format**: Markdown under `docs/user/`; rendered site deferred to a future milestone.
3. **Language**: English only.
4. **Doc-test depth**: full docs-as-code invariant tests (statuses/transitions/routes must match code).

## Scope (recommended default)

**In**

- `docs/user/` guide set covering every user-facing web UI route above.
- Google style conformance for the mechanical rules (second person, present tense, active voice, sentence-case headings, imperative task headings, fenced code with language, descriptive links, glossary for domain terms).
- CI gate (`pnpm docs:check`) that lints, checks links, and validates documented routes/statuses/transitions against the codebase.
- Part 2 (admin guide) and Part 3 (API reference) as follow-on milestones.

**Out**

- Docs-site rendering/theme work (separate milestone if wanted).
- Translations beyond English.
- Editing existing developer-facing docs (parity, STATUS, plans).
- Screenshots beyond a small set from `docs/screenshots/` where already present.

## Design

Structure under `docs/user/` (Google guide: concept / task / reference split):

```
docs/user/
  index.md                 # landing: what typezilla is, choose your path
  get-started/
    overview.md            # concept: products, components, bugs
    create-account.md      # task: register, activate, first login
    first-bug.md           # tutorial: file, comment, resolve
  bugs/
    lifecycle.md           # reference: statuses, resolutions, transitions
    file.md edit.md comment.md attachments.md
    flags.md keywords.md votes.md dependencies.md clone.md
  search/
    quick.md specific.md saved.md buglists.md export.md
  notifications/
    email-prefs.md whines.md watching.md
  reports/
    weekly.md duplicates.md charts.md
  account/
    profile.md mfa.md
  glossary.md
  troubleshooting.md
```

Style enforcement splits into:

- **Mechanical rules** → automated (markdownlint config + small custom checker).
- **Judgment rules** (tone, clarity, examples) → documented convention + review via the `review` skill at each milestone.

## Test strategy

Docs are code; the suite is `docs:check` (vitest, no DB needed):

1. **markdownlint pass** — every file in `docs/user/` passes `.markdownlint.json` tuned to Google style (sentence-case H1/H2, fenced code language required, line length).
2. **Link check** — internal Markdown links resolve to existing files; links to UI pages reference routes that exist in `apps/web/src/app` (route map check against the filesystem).
3. **Invariant tests (docs-as-code)**:
   - Statuses and resolutions listed in `bugs/lifecycle.md` equal the `BugStatus`/`Resolution` unions in `packages/shared/src/workflow/index.ts`.
   - Documented transitions match `TRANSITIONS`.
   - REST endpoints mentioned in API docs (part 3) exist in the server route table.
4. **Full chain** — `pnpm format:check && pnpm lint && pnpm test && pnpm docs:check` green before each landing.

## Tasks (Milestone 1: infrastructure + get started)

Each task is one red-green cycle; invariant tests fail first against missing/stale content.

1. Test: `docs:check` script fails when `docs/user/` has a file violating markdownlint config → Implement: add `.markdownlint.json`, script in package.json, empty index.md.
2. Test: link checker fails on a broken internal link → Implement: link checker over `docs/user/**`.
3. Test: route checker fails when a doc references a UI route that doesn't exist → Implement: route-map check.
4. Test: lifecycle invariant test fails because `bugs/lifecycle.md` doesn't exist → Implement: write lifecycle.md from the shared workflow tables (statuses, resolutions, transitions, reopen rules).
5. Test: full `docs:check` green → Implement: get-started set (index, overview, create-account, first-bug) following Google style.
6. Run full verification chain; update `graphify update .`.

## Tasks (Milestone 2: bugs + search + notifications + reports + account)

7–20. Same pattern per page set: write the page, keep all checks green; new invariant tests where the page documents code-defined behavior (e.g., saved-search sharing options, flag types, whine schedule fields).

## Tasks (Milestone 3+: admin guide, API reference)

- Admin pages (products/components/groups, users, params, flag types, keywords, custom fields, classifications).
- API reference for REST + RPC. Samples are validated at the enum/format level by `test/tooling/docs/apiReference.test.ts` (chart operators, notification events, email-matrix key format, param values against the registry) and endpoints are validated against the runtime route table; full schema-shape replay of every sample against the contract fixtures is out of scope for the docs gate — the contract suite itself (`pnpm test:contract`) owns that behavior.

## Risks

| Risk                                                                 | Mitigation                                                                   |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Docs drift from product (feature work lands faster than doc updates) | Invariant tests make drift a CI failure; route checker catches removed pages |
| Google style guide is partly judgment-based                          | Automate mechanical rules; use `review` skill at each milestone gate         |
| Scope explosion (Bugzilla parity surface is large)                   | Milestone cut lines; admin/API deferred; each milestone ends green           |
| i18n mismatch (UI shows `no` strings)                                | Document en labels; note language toggle in overview                         |
| Existing screenshots may be stale                                    | Use sparingly; prefer procedural text                                        |
