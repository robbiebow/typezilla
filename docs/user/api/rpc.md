# RPC reference

Typezilla exposes two Bugzilla 5.2-parity RPC transports, both mounted as
hidden routes. Both transports report failures in-band with HTTP 200; the HTTP
status never carries the outcome. The [parity reference](../../parity/bugzilla-5.2-webservices.md)
covers the full Bugzilla webservice surface — Typezilla implements the subset
documented here. Authenticate per the [API index](index.md) for REST surfaces;
RPC endpoints resolve identity from the login/password or token passed inside
the request.

## JSON transport

The JSON-RPC front end speaks JSON-RPC 1.0: `params` is always a positional
array and the single method argument is its first element. The wire envelope is
`{"id","error","result"}` where exactly one of `error` and `result` is populated.

Request:

```json
{
  "id": 1,
  "method": "User.login",
  "params": [{ "login": "you@example.com", "password": "secret" }]
}
```

Response (HTTP 200):

```json
{
  "id": 1,
  "error": null,
  "result": { "id": 42, "token": "<api-key>" }
}
```

The returned token is the API key `User.login` issued; later calls carry it in
`params[0].token`. `User.login` takes `login` and `password` and returns the
token. `Bug.search` takes a query object with optional `summary`,
`include_fields`, and `exclude_fields`, and returns a `{ "bugs": [...] }`
result. The result carries `total_matches` only when it is unprojected — a
`include_fields` projection narrower than the full field set omits it.
`Bug.create` takes the new bug as a single argument and returns `{ "id": N }`.
`Bug.update` takes `ids: [N, ...]` plus a patch object and returns `{ "bugs": [...] }`.

Error envelopes carry a numeric code: `100400` for invalid params, `100302` for
an unknown method, `100401` for an unauthenticated call, and `100404` for a
missing resource. `Bug.add_attachment` is also registered but is not
documented here.

## XML transport

The XML-RPC front end accepts an XML `methodCall` and answers with an XML
`methodResponse`. Identity comes from the `Bugzilla_login` / `Bugzilla_password`
params struct, or from the `Bugzilla_token` param, falling back to the transport
session (cookie / API key). Failures are reported as XML-RPC faults inside an
HTTP 200 envelope.

Request:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<methodCall>
  <methodName>Bugzilla.version</methodName>
  <params>
    <param>
      <value>
        <struct>
          <member><name>Bugzilla_login</name><value><string>you@example.com</string></value></member>
          <member><name>Bugzilla_password</name><value><string>secret</string></value></member>
        </struct>
      </value>
    </param>
  </params>
</methodCall>
```

Successful response (HTTP 200):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<methodResponse>
  <params>
    <param>
      <value>
        <struct>
          <member><name>version</name><value><string>5.2</string></value></member>
        </struct>
      </value>
    </param>
  </params>
</methodResponse>
```

Faults have the same outer shape with a `<fault>` value instead of `<params>`:
`{ faultCode, faultString }`. Fault codes come from the error type:
`ValidationError` maps to `50`, `NotFound` / `Unauthorized` map to `500`, and
anything else maps to `500` with the message `Internal server error`. Handlers
can also raise their own faults: `410` for login required, `300` for an invalid
login, `50` for missing or malformed arguments, `505` for a logged-out user
requesting user data by id, and `101` for a missing bug. `User.logout` revokes
the token it was called with, when one was passed. Methods:

| Method              | Arguments                                 | Notes                      |
| ------------------- | ----------------------------------------- | -------------------------- |
| `Bugzilla.version`  | —                                         | Returns `{ version }`      |
| `Bugzilla.timezone` | —                                         | Returns `{ timezone }`     |
| `Bugzilla.time`     | —                                         | Returns times and zones    |
| `User.login`        | `login`, `password` (or `Bugzilla_login`) | Returns `{ id, token }`    |
| `User.get`          | `ids: [N]` and/or `names: [email]`        | Returns `{ users: [...] }` |
| `User.logout`       | —                                         | Logout; revokes a token    |
| `Bug.get`           | `ids: [N]`                                | Returns `{ bugs: [...] }`  |
| `Bug.search`        | query object (`summary`, …)               | Returns `{ bugs: [...] }`  |
| `Bug.update`        | `ids: [N]` plus a patch object            | Returns `{ bugs: [...] }`  |
| `Bug.comments`      | `ids: [N]`, optional field filters        | Returns `{ bugs: ... }`    |
| `Bug.create`        | new bug as a single argument              | Returns `{ id }`           |

`Bugzilla.time` returns `db_time`, `web_time`, `web_time_utc`, `tz_name`,
`tz_offset`, and `tz_short_name`. `Bug.search` does not apply `quicksearch`; a
query object filters with `summary` and `include_fields`; `exclude_fields` is
not applied on this transport.

`User.valid_login` and `Bug.add_comment` are also registered but are not
documented here.

## Endpoints

| Method | Path         | Description       |
| ------ | ------------ | ----------------- |
| POST   | /jsonrpc.cgi | Bugzilla JSON-RPC |
| POST   | /xmlrpc.cgi  | Bugzilla XML-RPC  |

## Related

- [API index](index.md)
- [REST bugs reference](rest-bugs.md)
- [Parity reference](../../parity/bugzilla-5.2-webservices.md)
