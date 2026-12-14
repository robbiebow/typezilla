# Admin users

The admin users page lists the users in Typezilla. Admins manage users on the
[users page](/admin/users). You need admin access to view this page.

## View the user list

1. Open the [users page](/admin/users).
2. Review the table. Each row shows a user's ID and email, plus an Impersonate button.

## Impersonate a user

1. Open the [users page](/admin/users).
2. In the row for the user you want to act as, select Impersonate.

Typezilla starts an impersonation session for that user. A banner appears at the top of
the page reading `Impersonating {email}` and offers a Stop impersonating button. The
banner persists while you navigate.

To end impersonation, select Stop impersonating in the banner. The admin session is
restored, the banner disappears, and you return to the users page.

Email edits, active state changes, deletion, and search are not exposed in the UI. Use
the `/rest/user-admin` API for those operations.

## Related pages

- [Parameters](params.md)
