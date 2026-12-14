# Bug lifecycle

Every bug has a status. Resolved bugs also have a resolution.

## Statuses

A status shows a bug's progress. New bugs start as UNCONFIRMED.
Triage moves them to CONFIRMED, and maintainers use IN_PROGRESS while working on them.
RESOLVED, VERIFIED, and CLOSED represent completed work.
A resolved bug can return to an open status.

| Status      |
| ----------- |
| UNCONFIRMED |
| CONFIRMED   |
| IN_PROGRESS |
| RESOLVED    |
| VERIFIED    |
| REOPENED    |
| CLOSED      |

## Resolutions

A resolution explains why a bug was resolved.
FIXED means the defect was fixed. INVALID means not a defect. WONTFIX means it will not be fixed.
DUPLICATE means it matches another bug. WORKSFORME means it works for the reporter.
MOVED means it moved to another product.
Only RESOLVED, VERIFIED, and CLOSED bugs have resolutions.

| Resolution |
| ---------- |
| FIXED      |
| INVALID    |
| WONTFIX    |
| DUPLICATE  |
| WORKSFORME |
| MOVED      |

## Allowed transitions

The table lists every allowed status change.
Moving a bug from RESOLVED, VERIFIED, or CLOSED to an open status reopens it.
This clears its resolution.

| From        | To          |
| ----------- | ----------- |
| UNCONFIRMED | CONFIRMED   |
| UNCONFIRMED | RESOLVED    |
| CONFIRMED   | IN_PROGRESS |
| CONFIRMED   | RESOLVED    |
| CONFIRMED   | UNCONFIRMED |
| IN_PROGRESS | RESOLVED    |
| IN_PROGRESS | CONFIRMED   |
| RESOLVED    | VERIFIED    |
| RESOLVED    | REOPENED    |
| VERIFIED    | CLOSED      |
| VERIFIED    | REOPENED    |
| REOPENED    | IN_PROGRESS |
| REOPENED    | RESOLVED    |
| CLOSED      | REOPENED    |
