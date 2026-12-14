# Attachments, flags, whines, params, version

These endpoints cover the misc surfaces: attachments (list, create, download,
diff, interdiff, obsolete toggle), bug and attachment flags, whine schedules,
system parameters, and the version string. Authenticate with an API key per the
[API index](index.md). Error responses follow the envelope described there.

## List attachments on a bug

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/bug/42/attachment?limit=20&offset=0'
```

Returns the paginated `{ "data": [...], "total", "limit", "offset" }` envelope
plus an `attachments` alias carrying the complete visible list. Each row is
`{ id, bugId, authorEmail, filename, description, mimeType, size, isObsolete,
isPrivate, isPatch, createdAt }`.

## Upload an attachment

`POST /rest/bug/:id/attachment` accepts `multipart/form-data` with the file in
the `file` part (a `data` part is also accepted), plus optional form fields
`is_private` (`1`, reserved for insiders — everyone else gets `403`),
`ispatch` (`1` marks the upload as a patch), and `description`. The bug must be
visible to the caller. Returns `201` with `{ "id": N }`.

```bash
curl -X POST -H 'Authorization: ApiKey <key>' \
  -F 'file=@patch.diff' \
  -F 'description=initial patch' \
  -F 'ispatch=1' \
  https://example.com/rest/bug/42/attachment
```

## Download and manage one attachment

```bash
curl -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/attachment/7

curl -X PUT -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"isObsolete": true}' \
  https://example.com/rest/attachment/7

curl -X PATCH -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"description": "revised", "filename": "patch-v2.diff"}' \
  https://example.com/rest/attachment/7

curl -X DELETE -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/attachment/7
```

`GET /rest/attachment/:id` streams the bytes with `content-type` set from the
stored MIME type and a `content-disposition` filename. `PUT /rest/attachment/:id`
toggles obsolete status (`{ "isObsolete": true | false }`) and returns the
metadata object (`id`, `bugId`, `filename`, `description`, `mimeType`, `size`,
`isObsolete`, `isPrivate`, `isPatch`). `PATCH` edits metadata — `description`,
`mimeType`, `filename`, `isObsolete`, `isPrivate`, `isPatch` — and returns the
same object. `DELETE` removes the upload and returns `204`. Private attachments
are never visible to non-insiders.

## Diff and interdiff

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/attachment/7/diff?format=html&headers=1&collapsed=0'

curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/attachment/interdiff?oldid=7&newid=9'
```

`GET /rest/attachment/:id/diff` renders a patch as HTML (pass `format=raw` for
plain text, `headers=0` for a headerless diff, `collapsed=1` for collapsed
hunks). Non-patch attachments fall back to raw bytes. The response can be
`302` when the attachment host serves files and the request must redirect to it.
`GET /rest/attachment/interdiff` requires `oldid` and `newid`, both positive
integers referencing patches on the same bug, and returns the inter-patch diff.

`GET /rest/attachment/:id/tools` returns `{ attachment, patchText, otherPatches }`:
the attachment metadata, the patch text (when the attachment is a patch), and
the sibling patches on the same bug ordered newest first with `selected` on the
first one. It is JSON-only and is never served from the attachment host.

## Flags on bugs and attachments

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/bug/42/flag?limit=20&offset=0'

curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"flagTypeId": 3, "status": "+", "requestee": "you@example.com"}' \
  https://example.com/rest/bug/42/flag

curl -X DELETE -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/bug/42/flag/11
```

`GET /rest/bug/:id/flag` returns the paginated flag list. `POST` sets a flag —
body is `{ flagTypeId, status, requestee?, attachmentId? }` — and returns `201`
with the flag. When `attachmentId` is present, the flag targets that attachment
(the attachment must belong to the bug). `DELETE /rest/bug/:id/flag/:flagId`
clears the flag and returns `204`. Flag status is `'?'` (requested), `'+'`
(granted), or `'-'` (denied). Flag activity appears in the bug's activity
history; see the [REST bugs reference](rest-bugs.md).

Each flag has `id`, `bugId`, `attachmentId` (nullable), `flagTypeId`, `status`,
`setterEmail`, `requesteeEmail` (nullable), `createdAt`, `updatedAt`, and an
optional `flagType: { name }`.

## Whines

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/whine

curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"savedSearchId": 4, "recipients": ["you@example.com"], \
       "cadence": "weekly", "dayOfWeek": 1, "hourUtc": 9}' \
  https://example.com/rest/whine

curl -X DELETE -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/whine/3
```

`GET /rest/whine` returns `{ "data": [...] }`. `POST` creates a schedule and
returns `201` with the whine object. The create body is:

| Field               | Type            | Required | Notes                                |
| ------------------- | --------------- | -------- | ------------------------------------ |
| `savedSearchId`     | integer         | yes      | The saved search this whine reports  |
| `recipients`        | string[]        | yes      | At least one recipient email         |
| `cadence`           | enum            | yes      | `daily` or `weekly`                  |
| `dayOfWeek`         | integer \| null | no       | ISO day of week; see below           |
| `hourUtc`           | integer         | no       | Hour of day, 0–23; see below         |
| `recipientGroupIds` | integer[]       | no       | Recipient groups to email; see below |
| `savedSearchIds`    | integer[]       | no       | Additional saved searches to include |
| `onlyIfResults`     | boolean         | no       | Only email when results exist        |

Scheduling details: `dayOfWeek` uses the ISO numbering 1 (Monday) to 7 (Sunday); it
is required for `weekly` schedules and forbidden for `daily` ones. Despite its
name, `hourUtc` is the recipient's local wall-clock hour — it falls back to UTC
only when the recipient has no timezone setting. Runtime accepts at most one
recipient group per whine.

`DELETE /rest/whine/:id` removes the whine and returns `204`. Whine objects have
`id`, `savedSearchId` (nullable), `createdByUserId`, `cadence`, `dayOfWeek`,
`hourUtc`, `isActive`, `lastRunAt` (nullable), `createdAt`, `recipients`.

## System parameters

Admin-only (`403` for non-admins). `GET /rest/param` returns
`{ "data": { "params": [{ "name", "value" }, ...], "total": N } }`. Values of
password-type parameters are never returned — they come back as `********`.
`GET /rest/param/:name` returns `{ "data": { "name", "value" } }`; unknown names
return `404`. `PUT /rest/param/:name` takes `{ "value": ... }`, validates the value
against the parameter's declared type, and returns the same shape. Passing the
mask back (`********`) leaves a password-type parameter unchanged.

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/param

curl -X PUT -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"value": "latest_stable_release"}' \
  https://example.com/rest/param/upgrade_notification
```

## Version

```bash
curl https://example.com/rest/version
```

Returns `{ "version": "5.2" }` — the Bugzilla parity version, not a Typezilla
version. When the `upgrade_notification` parameter is set to anything other than
`disabled`, it also appears in the response. The timezone is not exposed as a
native REST route; see the [RPC reference](rpc.md) for the Bugzilla-parity
`Bugzilla.timezone` method.

## Endpoints

| Method | Path                       | Description                    |
| ------ | -------------------------- | ------------------------------ |
| GET    | /rest/bug/:id/attachment   | List a bug's attachments       |
| POST   | /rest/bug/:id/attachment   | Upload an attachment           |
| GET    | /rest/attachment/:id       | Download an attachment         |
| PUT    | /rest/attachment/:id       | Toggle obsolete status         |
| PATCH  | /rest/attachment/:id       | Edit attachment metadata       |
| DELETE | /rest/attachment/:id       | Delete an attachment           |
| GET    | /rest/attachment/:id/diff  | Render a patch                 |
| GET    | /rest/attachment/interdiff | Inter-diff two patches         |
| GET    | /rest/attachment/:id/tools | Get attachment tools metadata  |
| GET    | /rest/bug/:id/flag         | List a bug's flags             |
| POST   | /rest/bug/:id/flag         | Set a flag on a bug            |
| DELETE | /rest/bug/:id/flag/:flagId | Clear a flag                   |
| GET    | /rest/whine                | List whines                    |
| POST   | /rest/whine                | Create a whine                 |
| DELETE | /rest/whine/:id            | Delete a whine                 |
| GET    | /rest/param                | List system parameters (admin) |
| GET    | /rest/param/:name          | Get one system parameter       |
| PUT    | /rest/param/:name          | Set one system parameter       |
| GET    | /rest/version              | Get the parity version         |

## Related

- [API index](index.md)
- [REST bugs reference](rest-bugs.md)
- [RPC reference](rpc.md)
- [System parameters guide](../admin/params.md)
