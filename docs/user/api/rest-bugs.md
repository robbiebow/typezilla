# REST bugs

These endpoints read and write bugs: get, create, update, clone, comments,
history, and dependencies. Authenticate with an API key per the
[API index](index.md). Error responses follow the envelope described there.

## Get a bug

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/bug/42
```

The path parameter accepts a numeric bug ID or an alias. The response is the bare
bug object: `id`, `productId`, `componentId`, `versionId`, `summary`, `status`,
`resolution`, `duplicateOfId`, `severity`, `priority`, `hardware`, `os`,
`reporterEmail`, `assigneeEmail`, `qaContactEmail`, `alias`, `whiteboard`,
`targetMilestoneId`, `deadline`, `everconfirmed`, `votesTotal`, `myVote`,
`estimatedTime`, `remainingTime`, `actualTime`, `keywords`, `customFields`,
`createdAt`, `updatedAt`. Detail reads and updates also carry `delta_ts` and an
`updateToken` used for mid-air protection. The caller's permissions filter
visibility, time-tracking fields (`estimatedTime`, `remainingTime`,
`actualTime`), and private comments.

For the full status and resolution vocabulary, see the
[bug lifecycle reference](../bugs/lifecycle.md).

## Create a bug

```bash
curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{
    "summary": "Crash on startup",
    "productId": 1,
    "componentId": 1,
    "versionId": 1,
    "reporterEmail": "you@example.com",
    "description": "It crashes"
  }' \
  https://example.com/rest/bug
```

Required: `summary`, `productId`, `componentId`, `versionId`, `reporterEmail`.
Optional: `severity` (default `normal`), `priority` (default `P3`), `status`
(default `UNCONFIRMED`), `alias`, `whiteboard`, `keywords`, `seeAlso`,
`customFields`, `deadline`, `assigneeEmail`, `qaContactEmail`,
`targetMilestoneId`, `estimatedTime`, `remainingTime`, `hardware`, `os`, `cc`,
`dependsOn`, `blocks`, `commentIsPrivate`, and the `format` / `stepsToReproduce` /
`actualResults` / `expectedResults` / `additionalInformation` guided-form fields.
Returns `201` with the created bug.

## Update a bug

```bash
curl -X PUT -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"status": "IN_PROGRESS", "whiteboard": "on my side"}' \
  https://example.com/rest/bug/42
```

PATCH-style fields are optional: `summary`, `status`, `resolution`,
`duplicateOfId`, `productId`, `componentId`, `versionId`, `severity`, `priority`,
`assigneeEmail`, `qaContactEmail`, `alias`, `whiteboard`, `targetMilestoneId`,
`deadline`, `estimatedTime`, `remainingTime`, `keywords`, `see_also`, `groups`,
`customFields`, and `comment`. Sending `delta_ts` requires a matching `token` —
both must go together or the update fails validation. Status and resolution must
be valid workflow values. Returns `200` with the updated bug.

## Clone a bug

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/bug/42/clone'
```

Returns `{ "clonedBugId": 42, "draft": { ... } }` where `draft` prefills a
new-bug form: `productId`, `componentId`, `versionId`, `summary`, `severity`,
`priority`, `hardware`, `os`, `whiteboard`, `keywords`, `cc`, `dependsOn`,
`blocks`, `customFields`, `deadline`, `estimatedTime`, `remainingTime`,
`description` (prefixed with the clone notice), and `commentIsPrivate`. Private
first comments and time fields are omitted for callers who cannot see them.
Adding `?productId=<id>` targets another product and passes the target's
visibility and entry checks.

## List comments and history

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/bug/42/comment?limit=20&offset=0'

curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/bug/42/history'
```

The comment list returns `{ "data": [...], "total": N, "limit": N, "offset": N }`
with a `comments` alias. Each comment has `id`, `bugId`, `authorEmail`, `text`,
`isPrivate`, `createdAt`, `isMarkdown`, `collapsed`, and `canTag`. History returns
the paginated activity list (`id`, `bugId`, `actorEmail`, `field`, `oldValue`,
`newValue`, `createdAt`).

## Add and edit comments

```bash
curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"text": "Reproduced on main", "isPrivate": false}' \
  https://example.com/rest/bug/42/comment

curl -X PUT -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"text": "Updated repro"}' \
  https://example.com/rest/bug/42/comment/7
```

`POST` returns `201` with the created comment. `PUT` returns `200` with the
updated comment. The comment body accepts `text` (required), `isPrivate`,
`isMarkdown`, and `workTime` (member-only hours logged with the comment).

## Dependencies

```bash
curl -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/bug/42/dependency

curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"blockerId": 13}' \
  https://example.com/rest/bug/42/dependency

curl -X DELETE -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/bug/42/dependency/13
```

The GET returns `{ "blocks": [...], "dependsOn": [...] }`. `POST` adds a
blocker and returns `201` with the updated dependency set. `DELETE` removes a
blocker and returns `204`.

## Endpoints

| Method | Path                                | Description              |
| ------ | ----------------------------------- | ------------------------ |
| GET    | /rest/bug                           | List bugs with filters   |
| GET    | /rest/bug/:id                       | Get a bug                |
| POST   | /rest/bug                           | Create a bug             |
| PUT    | /rest/bug/:id                       | Update a bug             |
| GET    | /rest/bug/:id/clone                 | Get a clone draft        |
| GET    | /rest/bug/:id/history               | List a bug's activity    |
| GET    | /rest/bug/:id/comment               | List bug comments        |
| POST   | /rest/bug/:id/comment               | Add a bug comment        |
| PUT    | /rest/bug/:id/comment/:commentId    | Edit a bug comment       |
| GET    | /rest/bug/:id/dependency            | Get a bug's dependencies |
| POST   | /rest/bug/:id/dependency            | Block a bug              |
| DELETE | /rest/bug/:id/dependency/:blockerId | Remove a blocker         |

## Related

- [REST search reference](rest-searches.md)
- [Bug lifecycle](../bugs/lifecycle.md)
