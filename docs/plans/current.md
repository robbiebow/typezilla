# Typezilla current plan

Canonical checklist for pi `/todos`. Detailed milestone status and gate counts live in `docs/STATUS.md`; the full parity breakdown is in `docs/plans/pv3-019-parallel-plan.md`, with execution history in `docs/plans/pv3-019-execution.md`.

Plan:

- [x] Complete v1, post-v1, pv2, and pv3 M0–M2
- [x] Implement all pv3 M3 feature slices and the current See Also/hardening wave
- [x] Unify the three dual-declared optional time-tracking import columns
- [x] Add request-scoped correlation for concurrent compat updates by the same acting identity
- [x] Add retention cleanup for delivered/abandoned mail queue rows and whine nag state
- [x] Confirm suite stability and complete the pv3 M3 gate run (unit 1800, integration 2175, e2e 59, typecheck clean)
- [x] Sign off pv3 M3 at the milestone gate
- [x] Complete pv3 M4 — search, lists, reports, charts, request queues, user pages, and importer M4 (approved 2026-11-27: unit 2012, integration 2409, e2e 75, typecheck clean)
- [x] Complete pv3 M5 — mail parity, watching, digests, email-in, whines, and importer M5 (approved 2026-11-28: unit 2359, integration 2618, e2e 77, typecheck clean)
- [x] Complete pv3 M6 — REST, XML-RPC, JSON-RPC, authentication, and real-client contracts (approved 2026-11-29: unit 2372, integration 2652, e2e 77, contract 63, typecheck clean)
- [x] Complete the post-M6 test-suite quality pass — consolidate duplicate coverage, replace source-text/self-fulfilling assertions, relocate mis-scoped tests, and make flaky assertions deterministic (verified 2026-11-29: unit 172 files / 2197, integration 173 files / 2620, e2e 79, typecheck clean; fidelity provenance now a content fingerprint, 14 pass / 4 expected M7 red)
- [x] Speed up the integration suite — cached per-worker reset connection, batched table counts, and truncate only dirty tables (verified 2026-11-29: integration full run 1980 s → 474 s, 173 files / 2620 passing; unit 172 files / 2204, e2e 79, typecheck clean)
- [x] Complete pv3 M7 — importer and XML completeness (approved 2026-11-30: unit 2245, integration 2635, e2e 79, fidelity 18/18, typecheck clean)
- [x] Complete pv3 M8 — final checks and release gate (approved 2026-12-01: parity matrix closed 294/294 assessed, security audit + critical write-visibility fix, 100k-bug perf benchmark with long format 66.9 s → 8.8 s, docs; unit 2245, integration 2637, e2e 79, contract 63, fidelity 18, typecheck clean)
- [x] Fix the `/admin/params` demo 500 — the page read `res.body.params` instead of the documented `{ data: { params } }` envelope; pinned by `apps/web/test/adminParamsPage.test.ts` red-first (2026-12-12: unit 182 files / 2278, integration 174 files / 2639, e2e 91, typecheck clean)
- [x] Gate admin nav links on `admin` group membership — `/auth/me` reports `isAdmin`, nav registry gains `audience: 'admin'`; routes were already 403-gated server-side (same gate run)
- [x] Complete end-user documentation, milestones M1–M4 of `docs/plans/end-user-docs.md` (2026-12-22) — 56 pages under `docs/user/` (get-started, bugs, search, my, notifications, account, reports, admin, API reference) following the Google Developer Documentation Style Guide, gated by a new `docs:check` CI script: markdownlint-style rules via `.markdownlint.json` (MD013/25/40/41 + custom TZ001 sentence-case), link and UI-route checks, and docs-as-code invariants pinning the lifecycle tables to `packages/shared` workflow definitions, feature option sets to runtime constants, and API endpoints/samples to the built Fastify app's route table, zod schemas, and params registry. All four milestones passed reviewer gates (M3+M4 after two retry rounds fixing doc-vs-app mismatches). Two runtime-identical server exports support the invariants (`savedSearchVisibilityWhere` builder, exported `createWhineBody`). Plan file: `docs/plans/end-user-docs.md`; status details in `docs/STATUS.md`.
- [ ] Rendered docs site (Nextra or a Next.js route mounting `docs/user/`) — deferred by scope decision in `docs/plans/end-user-docs.md`
- [ ] Product gap, not docs: the web MFA enrollment flow discards recovery codes (documented as API-only in `docs/user/account/mfa.md`)
- [ ] Product gap, not docs: the charts page form processes only the first selected series (documented as single-series in `docs/user/reports/charts.md`)
