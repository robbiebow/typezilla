# Notification preferences

Typezilla emails you when bugs you follow change. Change what you receive on the
[profile page](/profile) under "Notifications".

Each row lists one event name. A button labeled "Disable" turns the event off;
a button labeled "Enable" turns it back on. Event rows show the raw event name.
The five named events are the only preferences you toggle here; finer control
lives on the email page.

## Notification options

| Option       |
| ------------ |
| COMMENT      |
| FIELD_CHANGE |
| ATTACHMENT   |
| FLAG         |
| WHINE        |

- COMMENT: mail when a comment is added to a bug in your relationship to it.
- FIELD_CHANGE: mail when a bug field changes (status, priority, summary, and
  similar fields).
- ATTACHMENT: mail when an attachment is added to a bug.
- FLAG: mail when a flag is requested on a bug.
- WHINE: mail when a scheduled whine sends its saved-search summary.

## Set finer-grained bugmail preferences

Open the [email preferences page](/profile/email) to manage the role x event
matrix (assignee, QA, reporter, CC). A ticked checkbox means Typezilla sends
mail for that cell. Turn on or off the two global flag cells under "Global events"
to cover flag-requested and requested-flag mail for everyone.

The named events above map onto the numeric bugmail events that run the matrix.
Turning off a named event also suppresses the numeric events it owns in every
relationship. The named WHINE event is not part of the matrix; it controls
scheduled whine mail only.

The email page also shows delivery settings (email format, timezone, bugmail
delivery) in a separate form. Change them with "Save email settings".
