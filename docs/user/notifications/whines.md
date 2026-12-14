# Scheduled search notifications (whines)

A whine is a saved search that emails you a summary on a schedule. Manage whines
on the [whines page](/whines).

## Schedule and mail fields

| Field             |
| ----------------- |
| savedSearchId     |
| recipients        |
| cadence           |
| dayOfWeek         |
| hourUtc           |
| recipientGroupIds |
| savedSearchIds    |
| onlyIfResults     |

These fields are accepted by the whine creation endpoint. The web UI exposes
the first five only; the last three are API-only options.

- savedSearchId: the saved search whose results the whine reports.
- recipients: the email addresses mailed the summary. Addresses must belong to
  an existing user.
- cadence: `daily` or `weekly`. A weekly whine emails every week on the chosen
  day; a daily whine emails every day.
- dayOfWeek: ISO day of week, 1 for Monday through 7 for Sunday. Required for a
  weekly whine and must be unset for a daily whine.
- hourUtc: the wall-clock hour (0 to 23) of the send. It is stored at the API
  boundary under this legacy name; the scheduler uses it as each recipient's
  local hour in their `timezone` user setting, UTC when unset. Defaults to 9
  when omitted.
- recipientGroupIds: a group of users that receives the whine. At most one
  group per schedule; membership expands at delivery time. The creator must be
  a member of the group (or an admin), or the create request fails. Not exposed
  by the web UI form.
- savedSearchIds: additional saved searches run alongside the primary one, each
  delivered as a named section of the same mail. Not exposed by the web UI form.
- onlyIfResults: when true, the whine sends nothing for a period whose searches
  return no bugs. Defaults to sending mail even with no results. Not exposed by
  the web UI form.

## Create a whine

1. Open the [whines page](/whines).
2. Pick a saved search from "Saved search".
3. Enter recipient email addresses in "Recipients", separated by commas or
   spaces.
4. Choose "Cadence" (daily or weekly), "Day of week" (weekly only), and
   "Hour (UTC)" (0 to 23).
5. Click "Create".

Typezilla lists your whines below the form. Use the link on a row's saved-search
column to open the underlying search.

## Delete a whine

1. On the [whines page](/whines), find the whine you want to remove.
2. Click "Delete" in its row.

Only the creator or an admin can delete a whine.
