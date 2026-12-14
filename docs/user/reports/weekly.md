# Weekly summary

The weekly summary report at `/reports/weekly` shows one row per seven-day window
ending at a chosen date. Only windows that contain collected snapshots produce a row; empty
windows are omitted.
Each row reports open, resolved, and total bug counts from collected chart snapshots,
not from live bugs.

## Run the weekly report

1. Open `/reports/weekly`.
2. Optionally change the URL query parameters before loading the page.

The page reads these query parameters (all optional):

| Parameter   | Default               | Description                                            |
| ----------- | --------------------- | ------------------------------------------------------ |
| `weeks`     | `8`                   | Number of seven-day windows to include (1 to 52).      |
| `end`       | latest collected date | ISO `YYYY-MM-DD` date anchoring the latest window.     |
| `productId` | `0`                   | Product to aggregate. `0` means your visible products. |

Earlier windows end 7, 14, 21 days before `end`.

Example: `/reports/weekly?weeks=2&end=2026-01-14&productId=0`

## Read the report

The report is a table with four columns, ordered chronologically (oldest first):

- Week ending
- Open — `UNCONFIRMED`, `NEW`, `ASSIGNED`, and `REOPENED` statuses summed
- Resolved — `RESOLVED`, `VERIFIED`, and `CLOSED` statuses summed
- Total — sum of open and resolved

Each row reports the latest snapshot inside its window, so daily snapshots do not
become daily rows.
If no snapshots have been collected yet, the page shows "No snapshots collected yet."

An unknown or inaccessible product with a non-zero `productId` returns an error.
Data is immutable at read time and comes from old collectstats snapshots;
it is not computed live from bugs.

You can go back to the [reports overview](/reports) at any time.
