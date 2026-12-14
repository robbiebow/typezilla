# Saved searches

Saved searches store a quick search query so you can re-run it later.

## Create a saved search

1. Open /saved-searches.
2. Enter a name in the Name field.
3. Optionally enter a quick search query in the Quick search query field.
4. Tick "Share with all users" to share the search.
5. Submit with "Save".

The saved search appears in the table with a Shared column.

## Run a saved search

1. Click the search's name or the "Run" link in the table.
2. The run page lists the match count and the matching bugs, with columns ID, Summary, and Status.

The run page also offers an Export CSV link.

## Delete a saved search

Click "Delete" next to the saved search in the table.

## Sharing options

| Option  |
| ------- |
| private |
| global  |
| group   |

The "Share with all users" checkbox on the create form maps to the global sharing option. The
other options come from group sharing: the owner of a search can grant access to a group, and
searches shared with a group are visible to members of that group. Group sharing is API-only:
the web UI has no group-share controls, the owner must belong to the target group, and access
stops if the owner leaves it. Only the owner can delete a saved search.
