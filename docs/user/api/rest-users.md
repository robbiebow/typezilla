# REST users and profile

These endpoints cover account resources: the signed-in user, watches,
per-user preferences, per-user bug/vote/request lists, and the user picker.
Authenticate with an API key per the [API index](index.md). Error responses
follow the envelope described there.

## Get the current user

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/auth/me
```

Returns the caller's identity — `id`, `email`, optional `realName` and
`impersonatedBy` — plus `isAdmin`. This is the whoami endpoint; there is no
separate `/rest/me` route. Full profile fields such as `locale`, `isActive`, and
`createdAt` come from `GET /rest/user/:email`.

## Notification preferences

`GET /rest/user/preferences` returns a bare object mapping each notification
event (from the notification event catalog) to a boolean. `PUT` accepts
`{ "event": "<event>", "enabled": true }` and returns the same shape after the
update.

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/user/preferences

curl -X PUT -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"event": "COMMENT", "enabled": false}' \
  https://example.com/rest/user/preferences
```

## Account settings (5.2 userprefs)

`GET /rest/setting/preferences` returns `{ "data": [...], "total": N }` where each
row is `{ name, value, defaultValue, legalValues, isActive, isDefault }`.
`POST /rest/setting/preferences` takes `{ "values": { "<name>": "<value>", ... } }`
and writes the batch, returning the same shape.

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/setting/preferences

curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"values": {"timezone": "UTC", "lang": "en"}}' \
  https://example.com/rest/setting/preferences
```

The `:name` surface reads and writes one setting. `GET /rest/setting/:name/value`
returns `{ "data": { ...row... } }`. `PUT` accepts `{ "value": "..." }` (the
value must match the setting's legal values) and returns the same shape.
`DELETE` resets the setting to its default and returns the reset row.
Unknown setting names return `404`; illegal values return `400`.

```bash
curl -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/setting/timezone/value

curl -X PUT -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"value": "local"}' \
  https://example.com/rest/setting/timezone/value

curl -X DELETE -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/setting/timezone/value
```

## Email matrix

`GET /rest/user/email-matrix` returns `{ "data": { "<cell>": true | false, ... } }`
where each cell key is a numeric `<relationship>:<event>` pair (for example
`2:2` is the reporter relationship paired with the comment event). `PUT
/rest/user/email-matrix` takes `{ "cells": { "<cell>": true | false, ... } }`
and returns the effective matrix after the save. Every cell key must be a valid
numeric matrix cell; unknown keys are rejected before anything is written.

```bash
curl -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/user/email-matrix

curl -X PUT -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"cells": {"2:2": false}}' \
  https://example.com/rest/user/email-matrix
```

## Watching users

`GET /rest/user/watch` returns `{ "data": [<userId>, ...] }`. `POST` with
`{ "userId": N }` watches a user and returns `201` with the same shape; the user
must exist. `DELETE /rest/user/watch/:userId` removes the watch and returns `204`.

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/user/watch

curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"userId": 7}' \
  https://example.com/rest/user/watch

curl -X DELETE -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/user/watch/7
```

`GET /rest/user/component-watch` returns `{ "data": [...] }` where each row is
`{ componentId, flagRequestsOnly, component: { id, name }, product: { id, name } }`.
`POST` with `{ "componentId": N, "flagRequestsOnly": true }` adds the watch and
returns `201` with the same shape; the component must exist. `DELETE` with a
component ID removes the watch and returns `204`.

## Per-user lists

Paginated lists scoped to the caller (`?role=`, `?limit=`, `?offset=`). All return
`{ "data": [...], "total": N, "limit": N, "offset": N }`.

- `GET /rest/user/bugs` — bugs the caller is involved in. `role` is one of
  `reporter` (default), `assignee`, `qa`, `cc`. Each row has `id`, `summary`,
  `status`, `priority`, `reporterEmail`, `assigneeEmail`, `qaContactEmail`.
- `GET /rest/user/votes` — the caller's votes. Each row has `bugId`,
  `bugSummary`, `status`, `count`.
- `GET /rest/user/requests` — the caller's request rows. `role` is one of
  `requester` (default), `requestee`. Each row has `id`, `type`, `status`,
  `bugId`, `bugSummary`, `requester`, `requestee`.

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/user/bugs?role=assignee&limit=20&offset=0'

curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/user/votes?limit=10'

curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/user/requests?role=requestee'
```

## User match

`GET /rest/user/match?prefix=<prefix>` returns `{ "data": [{ "id", "email" }, ...] }`
— users whose email starts with `prefix`, capped by the `maxusermatches` parameter.
It is refused with `403` unless the `ajax_user_autocompletion` parameter is enabled.
`GET /rest/user` returns the picker list `{ "data": [{ "id", "email" }, ...] }`;
it is shown to regular users only when `usemenuforusers` is on, otherwise admins only.

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/user/match?prefix=rob'
```

## Look up a user

```bash
curl -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/user/you%40example.com
```

Returns the user's `id`, `email`, `locale`, `isActive`, and `createdAt`. The
`:email` path parameter is URL-encoded. Unknown users return `404`.

## Endpoints

| Method | Path                                    | Description                     |
| ------ | --------------------------------------- | ------------------------------- |
| GET    | /auth/me                                | Get the current user            |
| GET    | /rest/user/preferences                  | Get notification preferences    |
| PUT    | /rest/user/preferences                  | Update notification preferences |
| GET    | /rest/setting/preferences               | List account settings           |
| POST   | /rest/setting/preferences               | Save account settings in bulk   |
| GET    | /rest/setting/:name/value               | Get one account setting         |
| PUT    | /rest/setting/:name/value               | Set one account setting         |
| DELETE | /rest/setting/:name/value               | Reset one account setting       |
| GET    | /rest/user/email-matrix                 | Get the email matrix            |
| PUT    | /rest/user/email-matrix                 | Save the email matrix           |
| GET    | /rest/user/watch                        | List watched users              |
| POST   | /rest/user/watch                        | Watch a user                    |
| DELETE | /rest/user/watch/:userId                | Stop watching a user            |
| GET    | /rest/user/component-watch              | List watched components         |
| POST   | /rest/user/component-watch              | Watch a component               |
| DELETE | /rest/user/component-watch/:componentId | Stop watching a component       |
| GET    | /rest/user/bugs                         | List personal bugs              |
| GET    | /rest/user/votes                        | List personal votes             |
| GET    | /rest/user/requests                     | List personal requests          |
| GET    | /rest/user/match                        | Autocomplete-match users        |
| GET    | /rest/user                              | List users for pickers          |
| GET    | /rest/user/:email                       | Get a user by email             |

## Related

- [API index](index.md)
- [REST bugs reference](rest-bugs.md)
- [Account profile guide](../account/profile.md)
