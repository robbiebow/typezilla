# Importer fidelity harness (M0 task 3)

`fidelity.test-int.ts` replays `bz52-full.sql` into a scratch Bugzilla-shaped
source database on the integration suite's shared MySQL server, runs the importer
against it, and compares every entity and field between the source dump and the
imported Typezilla database. No Docker and no network are needed for the replay
itself.

## Current state: reference-generated dump

`bz52-full.sql` is a **reference-generated dump**: `seed-bz52.pl` seeded the
all-feature dataset into a Bugzilla 5.2 (commit `276673a`) instance built from the
pinned `docker-compose.bz52.yml` reference, and `mariadb-dump` produced this file.

Provenance is verified by a **content fingerprint** — the test asserts that rows
only `seed-bz52.pl` seeds are present in the replayed source database (the
`cf_fidelity_select` legal-value row, the `cf_fidelity_*` custom-field definitions
with their seeded descriptions, the `bug_cf_fidelity_multi` value table, and the
`bz_schema` version row). The `PROVENANCE` comment in the dump header is
documentation only; the old test that regex-matched that comment was
self-fulfilling and has been replaced.

The five core entity fidelity tests and the provenance fingerprint pass. Four
5.2 feature-area tests stay red until the remaining importer features land (watch
row mapping, the `UserSetting` table, `bug_user_last_visit` import, and the
target-table/Bug-column presence summary); they fail with explicit
`DROPPED ENTITY`/`DROPPED FIELDS` reasons naming the missing target tables and
columns.

## Regenerating the reference dump

Once a reference Bugzilla 5.2 instance (commit `276673a`) can be installed:

1. run `checksetup.pl` and complete the installation;
2. execute `seed-bz52.pl` against it (it seeds the all-feature dataset this
   harness compares: time tracking, see-also, comment tags, whine schedules,
   watches, email/profile settings, series, last visits, shared saved searches);
3. dump it with `mysqldump` and replace `bz52-full.sql` wholesale, adding the
   header line
   `-- PROVENANCE: reference-generated bugzilla-5.2 commit 276673a seed-bz52.pl`
   within the first 40 lines.

The content-fingerprint provenance test then passes against the regenerated dump
and the fidelity comparisons run against the new reference data.

## Running

```sh
corepack pnpm vitest run --config apps/server/vitest.config.integration.ts \
  apps/server/test/fidelity/fidelity.test-int.ts
```

Expected today: the five core entity fidelity tests and the content-fingerprint
provenance test pass (they validate the harness and the dump provenance); four
5.2 feature-area tests fail for the explicit missing-importer-feature reasons
above.
