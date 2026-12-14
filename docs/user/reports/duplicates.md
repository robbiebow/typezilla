# Most frequently reported bugs

The report at `/reports/duplicates` shows the bugs that are duplicated most,
together with how many recent duplicates became `DUPLICATE` inside a delta window.

## Run the duplicates report

1. Open `/reports/duplicates`.
2. Adjust the filter form:

| Filter              | Default | Description                                              |
| ------------------- | ------- | -------------------------------------------------------- |
| Delta window (days) | `7`     | Days counted for the recent-duplicate delta (1 or more). |
| Maximum rows        | `20`    | Maximum rows to return (1 to 500).                       |
| Sort by             | `count` | `Total duplicates`, `Recent duplicates`, or `Bug id`.    |
| Product             | (none)  | Exact product name to limit to.                          |
| Open bugs only      | off     | Show only open targets.                                  |

3. Submit with "Run report".
4. The report re-renders with the applied filters in the URL.

## Read the report

Each row is a target bug with at least two duplicates (Bugzilla's threshold).
A target counts whole duplicate chains, so a duplicate of a duplicate counts
under its ultimate target.

The table shows:

- Bug — linked bug ID, which opens the bug detail page
- Summary
- Status and resolution (when set)
- Product and component, shown as "product: component"
- Duplicates — total duplicates under the target
- New in the last N days — duplicates resolved as `DUPLICATE` in the window

Only targets the viewer can see are reported.
A target with a `CLOSED` status is excluded by default, and a `VERIFIED` target
is excluded unless its resolution is `INVALID` or `WONTFIX`.
Open-only filtering applies to the target's status: it keeps only targets that are
not `RESOLVED`, `VERIFIED`, or `CLOSED`.

If no bug has at least two duplicates, the page shows
"No bug has at least two duplicates."
