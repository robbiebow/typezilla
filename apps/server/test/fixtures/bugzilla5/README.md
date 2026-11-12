# Bugzilla 5 fixture

A small source database for the importer tests. It mirrors the Bugzilla 5.0/5.2 schema, limited to the tables and columns the importer reads.

- `schema.sql`: table definitions. Includes a `cf_foo` custom column on `bugs` and the real
  Bugzilla 5 `fielddefs` shape (custom-field definitions are rows with `custom=1`; the fork-only
  `customfields` fallback table is intentionally absent).
- `data.sql`: the rows: 4 bugs, 6 comments, 2 attachments, 2 flags, and edge cases (folded user emails, orphan rows, a private comment, latin1-range text, `---` unset custom values).
- `expected.json`: the golden snapshot of the Typezilla database after a full import. Datetime
  literals in `data.sql` carry no timezone: the importer reads them as literal UTC, so the golden
  holds the literal values on every host (regenerate on any machine and the diff is identical).

## Regenerating the golden file

```bash
UPDATE_GOLDEN=1 pnpm --filter @typezilla/server test:integration importRun
```

Review the diff of `expected.json` before you commit it.

## Extending the fixture

1. Add rows to `data.sql` (or columns to `schema.sql`, matching Bugzilla 5.0/5.2).
2. Update the assertions in `test/integration/importRun.test-int.ts`.
3. Regenerate `expected.json` as above and review it.
