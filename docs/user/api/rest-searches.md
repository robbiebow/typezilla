# REST search

These endpoints list and search bugs, export them as CSV, feed them to
calendars and readers, and manage saved searches. Authenticate with an API key
per the [API index](index.md).

## List bugs and filter

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/bug?quicksearch=server&limit=25&offset=0&sort=id&dir=desc'
```

`GET /rest/bug` accepts `quicksearch`, `columns`, `chart`, `sort`, `dir`,
`limit`, and `offset`. `quicksearch` is a free-text matcher; `chart` is a JSON
array of condition groups: each group is a list of `{ "field", "operator",
"value"?, "negated"? }` objects, and groups are OR-ed while conditions inside a
group are AND-ed. `sort` accepts known column names and `dir` is `asc` or `desc`.
This endpoint uses the configured `default_search_limit` parameter (registry
default 500, clamped to 250) instead of the usual default of 50.

The response is the paginated envelope — `{ "data": [...], "total": N, "limit": N,
"offset": N }` — plus a `bugs` alias of `data` and a `columns` array when the
`columns` query parameter is used. Each row keeps the columns you asked for (or
the default column set); the `id` is always present.

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/bug?chart=%5B%5B%7B%22field%22%3A%22status%22%2C%22operator%22%3A%22equals%22%2C%22value%22%3A%22CONFIRMED%22%7D%5D%5D'
  # The chart parameter is the URL-encoded form of:
  # [[{"field":"status","operator":"equals","value":"CONFIRMED"}]]
```

## Search metadata

```bash
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/search/meta
```

`GET /rest/search/meta` returns `{ "fields", "historyFields", "products", "values",
"savedSearches" }` — the advanced-search field vocabulary, history fields,
visible products (with components, versions, and milestones), active values for
status/resolution/severity/priority/platform/os, and the caller's saved searches.
History fields include time-tracking fields only for members of
`timetrackinggroup`.

## Saved searches

```bash
# Create a saved search
curl -X POST -H 'Authorization: ApiKey <key>' \
  -H 'Content-Type: application/json' \
  -d '{"name": "Open bugs", "chart":
  [[{"field":"status","operator":"equals","value":"CONFIRMED"}]], "isShared": false}' \
  https://example.com/rest/saved-search

# List, read, run, delete
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/saved-search
curl -H 'Authorization: ApiKey <key>' https://example.com/rest/saved-search/7
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/saved-search/7/run?limit=20'
curl -X DELETE -H 'Authorization: ApiKey <key>' https://example.com/rest/saved-search/7
```

Create returns `201` with the saved search object (`id`, `userId`, `name`,
`chart`, `isShared`, `createdAt`). Run returns the paginated bug list envelope
with `limit` and `offset` as on `GET /rest/bug`. A saved search is visible to its
owner (private), to everyone when `isShared` is true (global), and to a group it
is shared with (group) — the same three sharing options as the web UI.

Share a saved search with a group:

```bash
curl -X PUT -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/saved-search/7/groups/3

curl -X DELETE -H 'Authorization: ApiKey <key>' \
  https://example.com/rest/saved-search/7/groups/3
```

Both return `204`.

## CSV export

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/bug.csv?quicksearch=server&limit=100' \
  -o bugs.csv
```

`GET /rest/bug.csv` returns `text/csv` with a `Content-Disposition: attachment`
header. It accepts the list-bug query (`quicksearch`, `chart`, `columns`, `sort`,
`dir`, `limit`, `offset`) plus `savedSearchId` to export a saved search instead of
an ad-hoc query. The export is capped at 10,000 rows (`maxLimit: 10000`); when the
cap is exceeded, an `X-Truncated-At` header is sent. The default `limit` is the cap —
pass `limit` to lower it.

## Bug list feeds

`GET /rest/buglist/atom`, `GET /rest/buglist/ics`, and
`GET /rest/buglist/rdf` return the same bug list as `GET /rest/bug` in different
formats: Atom (`application/atom+xml`), iCalendar (`text/calendar`), and RDF
(`application/rdf+xml`). They accept the same `quicksearch`, `chart`,
`savedSearchId`, `columns`, `sort`, `dir`, `limit`, and `offset` query parameters
(plus `title` for Atom). The Atom feed adds `reporterEmail` resolution and
`alt`/`link` self URLs.

```bash
curl -H 'Authorization: ApiKey <key>' \
  'https://example.com/rest/buglist/atom?quicksearch=server&limit=10'
```

## Endpoints

| Method | Path                                   | Description                         |
| ------ | -------------------------------------- | ----------------------------------- |
| GET    | /rest/bug                              | List bugs with filters              |
| GET    | /rest/search/meta                      | Search metadata                     |
| GET    | /rest/bug.csv                          | Export bugs as CSV                  |
| GET    | /rest/buglist/atom                     | Atom bug list feed                  |
| GET    | /rest/buglist/ics                      | iCalendar bug list feed             |
| GET    | /rest/buglist/rdf                      | RDF bug list feed                   |
| GET    | /rest/saved-search                     | List saved searches                 |
| POST   | /rest/saved-search                     | Create a saved search               |
| GET    | /rest/saved-search/:id                 | Get a saved search                  |
| DELETE | /rest/saved-search/:id                 | Delete a saved search               |
| PUT    | /rest/saved-search/:id/groups/:groupId | Share a saved search with a group   |
| DELETE | /rest/saved-search/:id/groups/:groupId | Unshare a saved search from a group |
| GET    | /rest/saved-search/:id/run             | Run a saved search                  |

## Related

- [REST bugs reference](rest-bugs.md)
- [API index](index.md)
