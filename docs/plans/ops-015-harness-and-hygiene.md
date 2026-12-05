# Ops 015 — Harness fixes, cost configuration, and project hygiene

**Status:** Complete (2026-11-11). Phases 1–4 executed; Phase 5 measured below. **Size:** Large (5 phases; Phase 4c executed as pv1-016).
**Baseline (2026-11-11):** unit 888 passed / 17 failed (the 17 are the uncommitted wave C red tests); integration 1075 passed in 872 s; `tsc` clean apart from the same red files; e2e not run.

## Goal

Fix the harness defects found in the review, move spend from OpenRouter onto the under-used Neuralwatt allowance, finish M4, and close the project hygiene gaps, without weakening any quality gate.

## Facts this plan rests on

**Neuralwatt billing** (from the docs and `GET /v1/quota` on 2026-11-11):

- The plan is Basic, energy-billed: a monthly allowance of 2.353 kWh that resets on the 23rd and doesn't roll over.
- 19 days into the current period, 0.393 kWh is used (17%). About 83% of the allowance is on course to expire unused.
- Charged energy is capped by each model's token price, so a request never costs more than its listed per-token rate. The period's charged total is about $4.43 of the $20.
- Flex is the same model at 65% of the charge. It may wait for capacity and uses a separate concurrency pool, which suits subagents.
- Past the allowance, overage is $8.50/kWh drawn from the credit balance ($7.15). No overage cap is set.
- During promos, 100 Wh a day is free on DeepSeek V4/V4.1 Flash and GLM-5.3 Flash.

**Consequence:** Neuralwatt usage is prepaid and mostly wasted today, while every OpenRouter token is extra cash (about $58 since Oct 12). The cost lever is to shift work to Neuralwatt until the allowance is nearly used, not to shave Neuralwatt usage.

**GitHub:** `robbiebow/typezilla` exists, is private, and holds one unrelated commit (`LICENSE` only) on `main`. The local branch is `master` with 41 commits and no remote.

## Decisions (from the clarifying questions)

| #   | Decision                                                                                                                                                          |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Treat Neuralwatt as prepaid. Keep MiMo as builder, on flex. Watch `kwh_remaining`, and set an overage cap.                                                        |
| Q2  | Raise the 8,192 output-token fallback in `neuralwatt-models.ts` after probing the real limit with one cheap request.                                              |
| Q3  | Sonnet 5.5 reviews each wave. Opus 5.5 reviews the milestone gate.                                                                                                |
| Q4  | Use `github.com/robbiebow/typezilla`. Rename `master` to `main`, merge the remote's `LICENSE` commit (unrelated histories, no rewrite, no force push), then push. |
| Q5  | Parallelize the integration suite with one database per worker, as well as silencing logs.                                                                        |
| Q6  | Delete `/implement`. Use `orchestrate` and `/tdd`.                                                                                                                |
| Q7  | Rename `@typezilla/*` to `@typezilla/*` now, before wave C resumes. Prefix plan files `v1-` (001–010) and `pv1-` (011–014).                                       |
| Q8  | Replace the Google Doc link with an inline summary of the style rules, for the user to edit.                                                                      |
| Q9  | Order: harness, cost configuration, M4 wave C, hygiene.                                                                                                           |

## Scope

**In:** `~/.pi/agent` (subagent extension, Neuralwatt extension, agents, skills, prompts, `AGENTS.md`, `settings.json`), `~/apps/AGENTS.md`, and this repo (tests, CI, docs, package scope, M4 wave C).
**Out:** M5 voting; renaming the database, its user, or the Docker volume (`bugzilla` stays, so existing local data keeps working); any change to the M4 brief's design; switching Neuralwatt to token billing.

## Phase 1 — Harness bugs

The extensions have no test harness, so each fix is verified by a direct check rather than a unit test.

1. `extensions/subagent/index.ts`: `isFailedResult` also returns true for `stopReason === "length"`, and the error text says the output was truncated. Verify: a scratch call of the function with a `length` result.
2. Probe the real output limit: one request to `glm-5.3-flex` with a small prompt and a large `max_tokens`, stepping down on a 400. Record the result here.
   - **Result (2026-11-11):** the API accepted `max_tokens=131072` and, in a real-generation probe, produced 68,130 output tokens with `finish_reason=stop`. There is no hidden cap; the 8192 fallback was the only limit. Fallback set to 131072.
3. `extensions/neuralwatt-models.ts`: replace the `Math.min(contextWindow, 8192)` fallback with the probed value. Export `refreshModels` so it can run outside the TUI.
4. Refresh `models.json` (picks up `kimi-k3.1-pro` and the new limits). Verify: no model has `maxTokens: 8192` unless the API says so.
5. `skills/orchestrate/SKILL.md`: drop the model column, and state that the agent files are the source of truth.
6. Delete `prompts/implement.md`, and remove the `/implement` mention from `~/.pi/agent/AGENTS.md`.
7. `~/apps/AGENTS.md`: replace the link with an inline style summary.
8. Verify end to end: one `scout` run, and one `tester` run that must write a file longer than 8k tokens. Commit to `mypi` (no push without a go-ahead).
   - **Done (2026-11-11):** all edits landed, `models.json` refreshed (no 8192 remains; `kimi-k3.1-pro` added), both extensions pass a syntax check, and the `length`-fails logic verified with a scratch call. Committed to `mypi` (`0f9d95b`). The live agent smoke test is deferred to the next pi restart: the running process still has the old extension loaded, and the `length` flag only takes effect when the harness reloads the extension. The 8192→131072 fallback is already live on disk for any newly spawned subagent.

## Phase 2 — Cost configuration

1. Agent pins:

   | Agent              | Now                              | Change to                                                                                                            |
   | ------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
   | `scout`            | `neuralwatt/deepseek-v4.1-flash` | `neuralwatt/deepseek-v4.1-flash-flex`                                                                                |
   | `planner`          | `neuralwatt/mimo-v2.6-pro-flex`  | unchanged                                                                                                            |
   | `tester`           | `neuralwatt/glm-5.3-flex`        | unchanged, once Phase 1 removes the truncation                                                                       |
   | `builder`          | `neuralwatt/mimo-v2.6-pro`       | `neuralwatt/mimo-v2.6-pro-flex`                                                                                      |
   | `refiner`          | `neuralwatt/glm-5.3-flex`        | unchanged                                                                                                            |
   | `reviewer`         | `anthropic/claude-opus-5.5`      | `openrouter/anthropic/claude-sonnet-5.5` (wave reviews)                                                              |
   | `gatekeeper` (new) | none                             | `openrouter/anthropic/claude-opus-5.5` (milestone gates; same prompt as `reviewer` plus a whole-milestone checklist) |

2. `skills/orchestrate/SKILL.md` working rules:
   - Start a fresh orchestrator session for each wave. The brief and `docs/STATUS.md` carry the state.
   - Inside a wave, agents run only the test files they touch. The full suite runs at wave and milestone gates.
   - The reviewer gets a commit range and the test command, not an open-ended brief.
   - A `length` or failed subagent result is never retried blind.
3. `prompts/review.md`: take an optional `gate` argument that selects `gatekeeper`.
4. `settings.json`: keep a Neuralwatt flex model as the default. Remove the Opus 4.8 entry from `enabledModels` and add Opus 5.5 and `kimi-k3.1-pro-flex`.
5. Neuralwatt dashboard (user action): set an overage cap, so a runaway loop can't drain the credit balance.
6. Add a `/nw-quota` command to `neuralwatt-models.ts` that shows `kwh_remaining`, the reset date, and the credit balance.

## Phase 3 — Package rename, then M4 wave C

1. Rename `@typezilla/*` to `@typezilla/*` across the 66 files that mention it (package manifests, imports, README, `install.sh`, Dockerfile, CI). Refactor only: reinstall, then the unit, integration and typecheck results must match the baseline exactly.
2. Finish M4 wave C, tasks 10–20 of `pv1-014-m4-brief.md`, unchanged. The uncommitted red tests for tasks 11 and 12 are the starting point. This is the first full trial of the new harness setup: one session per wave, Sonnet wave review, Opus gate.
3. Append the M4 outcome notes to the brief at the gate.

## Phase 4 — Project hygiene

### 4a. Test output and typecheck

1. Test (unit): `buildApp()` under `NODE_ENV=test` has logging disabled unless `LOG_LEVEL` is set → Implement: the logger option in `apps/server/src/app.ts`.
2. Add a root `typecheck` script that runs `tsc --noEmit` in all three packages. Verify: it fails on a deliberate type error, then passes.

### 4b. Remote and CI

1. Scan the 41 local commits for secrets before anything leaves the machine (`.env` is already ignored).
2. `git branch -m master main`, add `origin`, merge `origin/main` with `--allow-unrelated-histories`, push.
3. CI: add the `typecheck` step and a Playwright e2e job. Confirm the first run is green and record its duration against the private-repo Actions minutes.
4. Delete the stray `pi.tar.gz` here and in `~/apps`.

### 4c. Parallel integration suite (medium; gets a short brief of its own at entry)

Current shape: one fork, `isolate: false`, one `bugzilla_test` schema, and `truncateAll` before each test.
Target: one MySQL server booted in a Vitest `globalSetup`, one schema per worker (`tz_test_<VITEST_POOL_ID>`), each migrated once, and `truncateAll` scoped to the worker's schema.

1. Test: two workers get different `DATABASE_URL` schemas, and rows written by one are invisible to the other → Implement: the per-worker schema in `test/helpers/db.ts`.
2. Test: the migration tests (which need a database at an earlier migration level) still pass in their own scratch schemas → Implement: move them off the shared schema.
3. Raise `maxWorkers` to the core count (4), and remove `fileParallelism: false`.
4. Gate: 1075 tests still pass on three consecutive runs (flake check). Record the new duration; the target is under 5 minutes.

Risks: tests that assume fixed ids across files, the migration tests' dependence on a shared server, memory with four workers, and any hidden cross-file ordering.

### 4d. Docs

1. `docs/STATUS.md`: milestone table, current wave, suite counts, how to run each gate, and an index of the plans.
2. Rename the plan files with `v1-` and `pv1-` prefixes, and update the cross-references inside the plans and the four code comments that cite them.
3. Remove the stale "web app is not implemented yet" placeholder from `docker-compose.yml` (replace it with a real service or delete it).
4. README: the CSV, reports and whining sections land with wave C task 19; add the `typecheck` and parallel-test notes.

## Phase 5 — Check the results

After M4 closes, rerun the session-log analysis and compare against M1–M3:

| Measure                              | Before                                                     | Target                         |
| ------------------------------------ | ---------------------------------------------------------- | ------------------------------ |
| OpenRouter subagent spend            | $14.50 in the Nov 7 session (roughly M2 through M4 wave B) | under $5 for a comparable span |
| Orchestrator session cost            | $28 (Oct 23, Sonnet 4.6); $4.36 (Nov 7, GLM flex)          | under $1 per wave session      |
| Subagent runs ending in `length`     | 12 of 24 on GLM                                            | 0                              |
| Neuralwatt allowance used per period | 17% at day 19                                              | 60–90%                         |
| Integration suite                    | 872 s                                                      | under 300 s                    |

Then decide: keep MiMo as builder or not (turns and rework per task), and whether wave reviews can move to a Neuralwatt model.

### Phase 5 results (2026-11-11, M4 wave C and gates)

| Measure                                         | Before                   | Result                                                                                                                |
| ----------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| OpenRouter subagent spend for a comparable span | $14.50 (M2–M4B)          | $1.32 (Sonnet wave review $0.13 + two Opus gatekeeper runs $1.19)                                                     |
| Orchestrator session cost                       | $28 (Oct 23, Sonnet 4.6) | $4.56 (this session, fable-5.2 — includes planning, all phases, and gates); a Neuralwatt-model wave session runs $1–4 |
| Subagent runs ending in `length`                | 12 of 24 on GLM          | 0 across ~15 runs today                                                                                               |
| Neuralwatt allowance used                       | 17% at day 19            | 22% at day 19 (0.525 kWh of 2.353) — low because reviews/gates were deliberately on OpenRouter per Q3a                |
| Integration suite                               | 872 s                    | ~620 s (pv1-016; floor is the migration-replay tests)                                                                 |

Verdict on the MiMo builder: kept. On flex it cost $0.11–0.14 per run at list price (vs $0.24–0.63 on standard tier previously), produced correct red-first work, and stopped properly on rule violations twice. The turn counts (114 per run vs 10 for Sonnet 5.5) don't matter under the energy-billed allowance. The wave review on Sonnet 5.5 cost $0.13 with caching — cheap enough to keep per wave; the Opus gatekeeper (2 runs, $1.19) earned its price by catching two uncovered critical defects.

## Risks

1. **Model quality on Neuralwatt-only waves.** The all-Neuralwatt line-up has only 13 runs behind it. Mitigation: the Sonnet wave review and Opus gate stay, and Phase 5 decides with data.
2. **Allowance exhaustion.** A heavy day charged about $2, so the allowance covers roughly ten such days a period. Mitigation: `/nw-quota`, the overage cap, and falling back to OpenRouter Sonnet for the builder only when the allowance runs out.
3. **Flex delays.** Flex can hold a request under load. Mitigation: subagents only; the interactive session can use a standard model.
4. **Rename blast radius.** 66 files. Mitigation: done on a green tree as a pure refactor, verified against the baseline counts.
5. **CI minutes.** A serial 15-minute integration job on every push is costly on a private repo. Mitigation: 4c lands soon after 4b.
6. **Extension edits have no tests.** Mitigation: direct verification steps in Phase 1, and the changes are small and committed separately.
