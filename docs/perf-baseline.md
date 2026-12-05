# Performance baseline — 100k bugs (pv3 M8 tasks 115/117)

Measured 2026-12-01 on the project workstation using the benchmark at
`apps/server/test/perf/benchmark.test-int.ts`:

```sh
corepack pnpm --filter @typezilla/server test:perf
```

The benchmark starts a temporary MySQL (`mysql-memory-server`), seeds **100,000
bugs** (plus one comment each) through Prisma, warms each path once, then records
one measured run. Counts are rows/entries returned by that run.

## Results

| Path                                                                |  Before fixes |  After fixes |     Rows |
| ------------------------------------------------------------------- | ------------: | -----------: | -------: |
| `GET /rest/bug?quicksearch=Crash&limit=50`                          |        200 ms |       205 ms |       50 |
| `listBugs` boolean chart (`status=CONFIRMED` + `severity=critical`) |        200 ms |       194 ms |       50 |
| `GET /rest/bug?quicksearch=Deadlock` (comment text)                 |        390 ms |       406 ms |        0 |
| `runReport groupBy=status` + quicksearch                            |        265 ms |       251 ms | 2 groups |
| `GET /rest/bug.csv` (10k cap)                                       |        351 ms |       354 ms |   10,000 |
| `GET /rest/buglist/atom` (limit 50)                                 |        201 ms |       194 ms |       50 |
| `GET /rest/buglist/long` (10k cap, all comments/attachments)        | **66,870 ms** | **8,842 ms** |   10,000 |

## Finding and fix (task 117)

The only path with a measured problem was the long bug-list format. It loaded
comments and attachments per bug: for a 10k-bug page that meant ~20k repository
calls, each repeating its own membership/time/tagging checks. Replacing them
with two bulk queries per 1,000-id chunk (privacy filter applied once per
viewer) cut the path by **7.6×** (66.9 s → 8.8 s) with identical output.

The remaining 8.8 s is dominated by rendering 10,000 full bug sections with
their comments (inherently ~10k HTML blocks); the 10k cap already bounds it.
CSV/report/list/search paths are all under 0.5 s and needed no change.

## Observations (not fixed)

- **Comment text is not part of quicksearch.** A bare quicksearch term matches
  summary/URL only, so `quicksearch=Deadlock` returns 0 even though comments
  contain the word. The `quicksearch_fulltext` preference is stored but not
  applied; this is recorded as an explicit parity gap in
  `docs/parity/bugzilla-5.2-cgi.md` (SET-012), not a performance problem.
- CSV export and grouped reports are bounded by `max_search_results` (10k
  default) and stay sub-second at that bound.
- The benchmark is deliberately outside the required gate (`pnpm test`); run it
  when changing hot read paths.
