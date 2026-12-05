# Tooling and CI Parity Gates

## Goal

Add CI-checked lint/format gates and run the deterministic Bugzilla contract and importer-fidelity suites in CI, while keeping the external `python-bugzilla` client suite as an explicit manual gate.

## Scope

### In

- Biome as the single formatter and linter, configured at the repository root.
- Root scripts: `format`, `format:check`, `lint`, and `lint:fix`.
- One mechanical formatting pass over tracked source, excluding generated/vendored files.
- A fast CI `quality` job running `format:check` and `lint`.
- Tooling tests under `test/tooling/`, included in the normal unit-test command.
- Exclude `test/contract/clients/realClients.contract.test-int.ts` from default contract runs because it requires `python-bugzilla` and the `bugzilla` CLI; add an explicit opt-in script.
- CI steps running `test:contract` and `test:fidelity`.
- README / contract-README / STATUS updates describing the new gates.

### Out

- Migrating to ESLint or reproducing `eslint-config-airbnb`. The repo already uses `biome-ignore-all` in generated Prisma files, and Biome covers formatting and linting in one dependency.
- Making every lint warning an error. Noisy rules start as warnings and can be ratcheted later.
- Adding a CI job for the real Python client suite. It needs a pinned external toolchain and should be a follow-up.
- Formatting `apps/server/src/generated/`, `graphify-out/`, `node_modules/`, `.next/`, `dist/`, `coverage/`, `pnpm-lock.yaml`, or `apps/web/next-env.d.ts`.
- Changing GitHub branch protection. Record that repository administrators must mark the new checks required; this plan only adds the CI jobs.

## Design

### Formatter/linter: Biome

Use one root devDependency, `@biomejs/biome` (2.x), and one `biome.json`:

- 2-space indentation, LF endings, semicolons, single quotes, trailing commas, always-parenthesized arrow parameters.
- `lineWidth` is selected in Task 1 by measuring 80 against 100 with scratch Biome configurations before the final config-shape assertion is written. Choose the width that produces the smaller mechanical diff and record the decision in the commit.
- Explicit `vcs.enabled: true` and `vcs.clientKind: "git"`, plus `vcs.useIgnoreFile: true`, so `.gitignore` is honored.
- Explicit excludes for generated Prisma output, `graphify-out/`, `pnpm-lock.yaml`, `.next/`, `dist/`, `coverage/`, and `next-env.d.ts`.
- `linter.rules.recommended: true`. Keep `noExplicitAny` and `noNonNullAssertion` as warnings initially; allow `noConsole`; turn off import organizing to avoid unrelated churn.
- Test-file overrides may relax `noExplicitAny`.

Scripts in root `package.json`:

```json
"format": "biome format --write .",
"format:check": "biome format .",
"lint": "biome lint .",
"lint:fix": "biome lint --write ."
```

Install dependencies with `corepack pnpm add -Dw @biomejs/biome@^2 yaml` so both `package.json` and `pnpm-lock.yaml` change in the first task. `yaml` is used by the tooling tests to parse the CI workflow.

Apply formatting once as a separate mechanical change so review and `git blame` can distinguish it from behavior changes. Do not combine it with lint fixes. If a lint fix is not behavior-preserving, split it into its own red-green task rather than hiding it in the tooling change.

### CI quality job

Add a `quality` job to `.github/workflows/ci.yml`. It needs no MySQL or Prisma generation:

```yaml
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: corepack enable
      - run: corepack pnpm install --frozen-lockfile
      - run: corepack pnpm format:check
      - run: corepack pnpm lint
```

### Contract/fidelity split

`apps/server/vitest.config.integration.ts` currently adds every `test/contract/**/*.test-int.ts` when `TYPEZILLA_PARITY_SPECS=1`. That includes `realClients.contract.test-int.ts`, which shells out to `python-bugzilla` and `bugzilla`; the root `test:contract` script would therefore fail on a clean CI runner.

Change the config to preserve Vitest's default excludes and exclude only the real-client file unless `TYPEZILLA_REAL_CLIENTS=1`:

```ts
import { configDefaults, defineConfig } from 'vitest/config';
// ...
exclude: [
  ...configDefaults.exclude,
  ...(process.env.TYPEZILLA_REAL_CLIENTS === '1'
    ? []
    : ['test/contract/clients/realClients.contract.test-int.ts']),
],
```

Root scripts:

```json
"test:contract": "TYPEZILLA_PARITY_SPECS=1 corepack pnpm --filter @typezilla/server exec vitest run --config vitest.config.integration.ts test/contract",
"test:contract:clients": "TYPEZILLA_PARITY_SPECS=1 TYPEZILLA_REAL_CLIENTS=1 corepack pnpm --filter @typezilla/server exec vitest run --config vitest.config.integration.ts test/contract/clients/realClients.contract.test-int.ts",
"test:fidelity": "TYPEZILLA_PARITY_SPECS=1 corepack pnpm --filter @typezilla/server exec vitest run --config vitest.config.integration.ts test/fidelity"
```

`test:contract` keeps its public name but becomes offline-safe through the config change. The real-client suite gets an explicit opt-in script.

Append to the existing CI `test` job, after `test:integration`, so the job reuses its MySQL libraries, install, and Prisma generation:

```yaml
      - run: corepack pnpm test:contract
      - run: corepack pnpm test:fidelity
```

This boots the in-memory MySQL once per suite. Accept the extra boot time for clear, independently diagnosable CI steps; a combined `test:parity` invocation is a possible later optimization.

## Test strategy

Framework: Vitest, using the existing root `vitest.config.ts`. Add `test/tooling/**/*.test.ts` to its `include` list. This is explicit harness setup required before the first red run; otherwise the tooling tests are not discovered.

New tests:

1. `test/tooling/biome.test.ts`
   - `biome.json` exists and encodes the agreed style (2 spaces, single quotes, semicolons, chosen line width, generated/lockfile excludes, `vcs.enabled`, `vcs.clientKind`, `vcs.useIgnoreFile`).
   - `biome format --stdin-file-path=fixture.ts` converts a double-quoted/4-space input to the configured style. This tests the real binary without writing fixture files.
   - `biome format .` exits 0 on the repository.
   - `biome lint .` exits 0 on the repository (warnings allowed).
2. `test/tooling/scripts.test.ts`
   - `package.json` exposes `format`, `format:check`, `lint`, `lint:fix`, `test:contract`, `test:contract:clients`, and `test:fidelity`.
   - `format` contains `--write`; `format:check` does not.
   - `test:contract` retains the integration config and `test/contract` filter; `test:contract:clients` sets `TYPEZILLA_REAL_CLIENTS=1`.
3. `test/tooling/ci-gates.test.ts`
   - Parsed `ci.yml` has a `quality` job with checkout, Node 22, corepack enable, frozen-lockfile install, then `format:check` and `lint` in that order.
   - Parsed `ci.yml` `test` job runs `test:contract` and `test:fidelity` after install, Prisma generation, and `test:integration`.
4. `test/tooling/contract-selection.test.ts`
   - `vitest list --filesOnly` on the default `test/contract` selection lists the three offline contract files and excludes `realClients.contract.test-int.ts`.
   - With `TYPEZILLA_REAL_CLIENTS=1` and the explicit real-client filename filter, `vitest list --filesOnly` includes `realClients.contract.test-int.ts`.
   - The resolved integration config retains Vitest's default excludes.

Give repository-wide Biome subprocess tests an explicit timeout (for example 30 seconds). Use the `yaml` package for workflow parsing rather than regex matching.

Run focused tests with:

```sh
corepack pnpm exec vitest run test/tooling
```

Full verification at the end:

```sh
corepack pnpm format:check
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm test:integration
corepack pnpm test:contract
corepack pnpm test:fidelity
corepack pnpm e2e
```

`test:contract:clients` remains a manual gate requiring the Python toolchain documented in `apps/server/test/contract/README.md`.

## Tasks

Each task is one red-green cycle. Keep the suite green after each task. Write each test before the implementation it specifies, and run it to see it fail for the expected reason.

1. **Harness + install:** add `test/tooling/**/*.test.ts` to `vitest.config.ts` (the test harness) and run `corepack pnpm add -Dw @biomejs/biome@^2 yaml`. Measure 80 vs 100 line width with scratch configurations, then write the Biome config-shape and stdin-format assertions using the selected width. Watch the config-shape test fail because `biome.json` is absent and the stdin-format test fail until the final config exists. Add `biome.json` and the four root scripts, committing the resulting `package.json` + `pnpm-lock.yaml` changes. Focused test goes green.
2. **Scripts:** write `scripts.test.ts` assertions for the four Biome scripts and the contract scripts. The Biome-script assertions may already pass from Task 1 setup; the contract-script assertions must fail before implementation. Implement the contract-script changes. Focused test goes green.
3. **Formatting:** write the repository-format assertion in `biome.test.ts`; watch it fail. Run `corepack pnpm format`, inspect the diff for accidental generated-file changes, then run `corepack pnpm test` to catch source-reading tests. Keep this as a separate mechanical change.
4. **Linting:** write the repository-lint assertion in `biome.test.ts`; watch it fail. Tune rule severity and fix or narrowly suppress actual errors until `biome lint .` exits 0. Any behavior-changing lint fix gets its own regression test; run the full unit suite after the lint pass.
5. **Quality CI:** write the `ci-gates.test.ts` quality-job assertions, including prerequisites and ordering; watch them fail. Add the `quality` job and make the parsed-YAML tests green.
6. **Contract split:** write the default-exclusion and explicit-opt-in assertions in `contract-selection.test.ts`; watch them fail. Update `apps/server/vitest.config.integration.ts` and the contract scripts together, and update `apps/server/test/contract/README.md` in the same task so the documented manual command never silently runs zero tests.
7. **CI parity gates:** write the `ci-gates.test.ts` contract/fidelity assertions, including ordering after install/Prisma/integration; watch them fail. Append `test:contract` and `test:fidelity` to the CI `test` job.
8. **Docs/verification:** update README's test/CI sections and the STATUS gap note; document that repository administrators must mark `quality`, contract, and fidelity checks required in branch protection; document the manual `test:contract:clients` prerequisites and command; run the full verification chain above; run `graphify update .` after the code/config changes.

## Risks

- **Large formatting diff.** Measure 80 vs 100 columns first, exclude generated/lock files, and land formatting separately from lint fixes. Run the full suite afterward because some tests read source files.
- **Biome rule mismatch with existing code.** Start noisy rules as warnings; only errors fail CI. Do not suppress whole directories to make the gate green.
- **Longer CI wall time.** Contract and fidelity each boot `mysql-memory-server`. Reusing the existing `test` job avoids duplicate setup; a single combined parity invocation can be introduced later if boot overhead matters.
- **MySQL binary download flakiness.** This risk already exists for integration tests; no new dependency is introduced. Keep the existing apt library step.
- **Unit tests now depend on the Biome binary.** `pnpm install` is already required before `pnpm test`; CI installs before testing. The tooling tests should fail clearly if the binary is missing.
- **Real-client coverage remains manual.** The split prevents false CI failures but does not add Python-client coverage. Track a pinned, non-blocking follow-up job rather than silently dropping it.
- **Formatting changes graph line references.** Run `graphify update .` after the formatting pass, per `AGENTS.md`.