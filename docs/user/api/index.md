# Typezilla API

The Typezilla REST API exposes bugs, search, and account resources over HTTP.
Endpoint docs live on the [REST bugs reference](rest-bugs.md) and the
[REST search reference](rest-searches.md).

## Choose your API surface

Two unversioned surfaces exist:

- Native endpoints under `/rest/*`. These are the primary API and the surface
  documented on the reference pages.
- Bugzilla-compatible endpoints under `/rest/v1/*`. These mirror the Bugzilla 5.2
  webservices shape; see the versioning section below.

## Authenticate

The server resolves two credential families in this order:

1. The `Authorization: ApiKey <key>` header. This is the canonical way to call
   `/rest/*` endpoints.
2. The `X-Bugzilla-API-Key` header, or the `Bugzilla_api_key` or `Bugzilla_token`
   query parameters. This is the Bugzilla-compatible credential.
3. The `sid` session cookie. The cookie is `httpOnly`, `sameSite: strict`, and
   `secure` in production. It comes from `POST /auth/login`. There is no
   `/rest/login` endpoint.

Log in with `POST /auth/login`, then send the returned session cookie, or create
an API key for programmatic access.

### Log in

```bash
curl -c cookies.txt -X POST https://example.com/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email": "you@example.com", "password": "secret"}'
```

The response body is `{ "user": { ... } }` — with `mustChangePassword` when a
password change is due — and the server sets the `sid` cookie.
Send the cookie on later requests, or keep it in the file above.

### Manage API keys

```bash
# List API keys
curl -H 'Authorization: ApiKey <key>' https://example.com/auth/api-keys

# Create a key (the key is returned only in this response)
curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"name": "ci"}' \
  https://example.com/auth/api-keys

# Delete a key
curl -X DELETE -H 'Authorization: ApiKey <key>' \
  https://example.com/auth/api-keys/1
```

`POST /auth/api-keys` returns `201` and the created key. The key is shown only
in this response — store it immediately. `DELETE /auth/api-keys/:id` returns
`204`.

### Get the current user

`GET /auth/me` returns the user as well as `isAdmin`:

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/auth/me
```

## Response envelopes

- Paginated lists return `{ "data": [...], "total": N, "limit": N, "offset": N }`.
  The default limit is 50 and the maximum is 250 for most endpoints; `GET
  /rest/bug` instead uses the configured `default_search_limit` parameter
  (registry default 500, clamped to 250), and the personal bug, vote, and
  request lists cap at 200.
- Single resources return a bare object with no `data` wrapper.
- `GET /rest/bug` carries both the paginated envelope and Bugzilla-compatibility
  fields: a `bugs` array mirroring `data`, plus a `columns` array when the
  `columns` query parameter is used.

## Errors

Every error response has the shape `{ "error": true, "code": ..., "message": ... }`.
`code` is the numeric status or a stable string. 5xx messages are masked to
`internal server error`, so clients never see internal details.

## Rate limits

Authenticated requests are limited to 600 per minute per user; anonymous requests
are limited to 200 per minute per IP. Exceeding a limit returns `429` with a
`retry-after` message. `/health` is exempt.

## Versioning

Native endpoints are unversioned under `/rest/*`. Bugzilla-compatible endpoints
live under `/rest/v1/*`. The compat surface keeps Typezilla's error envelope,
returns `201` (not `200`) for creates, and expects the multipart part named
`file`. `GET /rest/version` returns `{"version":"5.2"}` — that is the Bugzilla
parity version, not a Typezilla version.

## Endpoints

| Method | Path               | Description                  |
| ------ | ------------------ | ---------------------------- |
| POST   | /auth/login        | Log in and receive a session |
| GET    | /auth/api-keys     | List API keys                |
| POST   | /auth/api-keys     | Create an API key            |
| DELETE | /auth/api-keys/:id | Delete an API key            |
| GET    | /auth/me           | Get the current user         |

## Further reading

- [REST bugs reference](rest-bugs.md)
- [REST search reference](rest-searches.md)
- [Bug lifecycle](../bugs/lifecycle.md)
