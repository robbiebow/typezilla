# API contract harness (Bugzilla 5.2 parity)

Replays recorded Bugzilla 5.2 REST request/response pairs against Typezilla and
diffs the responses, ignoring volatile values. This is the specification for
REST parity (later milestones extend it to every 5.2 resource, XML-RPC and
JSON-RPC — see `docs/plans/pv3-019-parallel-plan.md`, M0 task 2 and wave 28).

## Layout

| Path | Purpose |
|---|---|
| `harness.ts` | Fixture types, volatile-value normalization, `/rest` → `/rest/v1` path mapping, fixture loading |
| `recorder.ts` | Records fixtures from the pinned live 5.2 reference (Docker, network) |
| `replay.contract.test-int.ts` | Offline replay runner: seeds, replays, compares (no Docker, no network) |
| `fixtures/rest/*.json` | Committed fixtures, one file per scenario |

## Fixtures

Each fixture file is `{ name, seed, provenance, cases }`:

- `seed` names an entry in the replay's seed registry (deterministic ids: the
  integration setup truncates all tables before each test, so the first user,
  product, component, version, bug and comment each get id 1).
- `provenance` is `recorded` (produced by `recorder.ts` against the live
  reference) or `authored` (hand-written from the 5.2 source at
  `/tmp/bugzilla-5.2`, commit 276673a — recording unverified).
- Each case records the request exactly as sent to Bugzilla (`path` starts with
  `/rest`, Bugzilla's base) plus the expected response. `mode: "exact"`
  deep-equals normalized bodies; `mode: "subset"` only requires the recorded
  fields (additive Typezilla fields stay green).

Volatile values (timestamps, tokens, ISO date strings) are replaced with
`<volatile>` on both sides before comparison, so replays are deterministic.

Paths are recorded Bugzilla-style (`/rest/bug/1`). Typezilla mounts its
compatibility layer at `/rest/v1` (documented deviation), so the replay maps
`/rest/...` → `/rest/v1/...` before injecting.

## Running the replay (offline, deterministic)

From the repository root:

```sh
corepack pnpm vitest run --config apps/server/vitest.config.integration.ts \
  apps/server/test/contract/replay.contract.test-int.ts
```

Fixtures for endpoints Typezilla already implements must pass. Fixtures for
missing 5.2 endpoints must fail (currently `rest/version` and
`rest/timezone`: Bugzilla serves `GET /rest/version` → `{"version": ...}` and
`GET /rest/timezone` → `{"timezone": "+0000"}`, both login-exempt; Typezilla
answers 404).

## Recording fixtures from the live 5.2 reference

The reference container is needed only while recording; CI only replays.

```sh
# 1. Build and boot the pinned reference (source at /tmp/bugzilla-5.2, commit 276673a).
#    Reset with `down -v` first so auto-increment ids line up with the replay seeds.
docker compose -f docker-compose.bz52.yml down -v
docker compose -f docker-compose.bz52.yml up -d --build

# 2. Wait for checksetup/startup to finish (first boot installs the DB schema):
curl -fsS http://localhost:8090/rest/version | grep 5.2

# 3. Record (writes fixtures/rest/*.json with provenance "recorded").
corepack pnpm tsx apps/server/test/contract/recorder.ts --base-url http://localhost:8090

# 4. Re-run the replay to confirm recorded fixtures still pass, then review the
#    diff before committing.
corepack pnpm vitest run --config apps/server/vitest.config.integration.ts \
  apps/server/test/contract/replay.contract.test-int.ts
```

The recorder mirrors the replay seeds (user `contract@x.io`, product
`Pcontract` / component `General` / version `vcontract`, bugs
`first contract bug` / `second contract bug`, comment `contract comment`) so
recorded and authored fixtures are interchangeable. If the reference cannot be
launched, keep the `authored` fixtures — they are grounded in the 5.2 source —
and leave `provenance` as `authored`; never mark a fixture `recorded` without a
live reference run.
