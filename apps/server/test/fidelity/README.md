# Importer fidelity harness (M0 task 3)

`fidelity.test-int.ts` replays `bz52-full.sql` into a scratch Bugzilla-shaped
source database on the integration suite's shared MySQL server, runs the importer
against it, and compares every entity and field between the source dump and the
imported Typezilla database. No Docker and no network are needed for the replay
itself.

## Current state: MINIMAL DEV FIXTURE (intentionally red)

`bz52-full.sql` is a hand-written, clearly labelled **minimal dev fixture**, not a
reference-generated dump. A reference Bugzilla 5.2 instance could not be produced
in this environment:

- the reference source (Bugzilla 5.2, commit `276673a`) requires Perl modules that
  are missing here (DBD::mysql, Template, DateTime, DBIx::Connector, Moo,
  Email::Sender, Email::MIME, List::MoreUtils, JSON::XS, ...), and
- there is no network access to install them, so `checksetup.pl` aborts.

Consequently `seed-bz52.pl` has never been executed against a reference instance,
no `mysqldump` of one exists, and the provenance assertion stays red until one
does. The 5.2 feature-area parity tests are likewise red until the M1–M7 importer
tasks land; they fail with explicit `DROPPED ENTITY`/`DROPPED FIELDS` reasons
naming the missing target tables and columns.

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

The provenance test then turns green and the fidelity comparisons run against
real reference data.

## Running

```sh
corepack pnpm vitest run --config apps/server/vitest.config.integration.ts \
  apps/server/test/fidelity/fidelity.test-int.ts
```

Expected today: the five core entity fidelity tests pass (they validate the
harness); the provenance test and the 5.2 feature-area parity tests fail for the
explicit missing-behavior reasons above.
