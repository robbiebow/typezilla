# Keywords

Use keywords to tag bugs with short labels. Admins manage keywords on the
[keywords page](/admin/keywords). Viewing the list requires signing in; creating
keywords requires an administrator.

## View the keyword list

1. Open the [keywords page](/admin/keywords).
2. Review the table. Each row shows the keyword ID and name.

## Create a keyword

1. Open the [keywords page](/admin/keywords).
2. Enter a name.
3. Choose Create keyword.

Requirements for a keyword name:

- Between 1 and 40 characters long.
- No whitespace.
- No comma.

If the name already exists, Typezilla rejects the request with a duplicate error (409).

## Delete a keyword

The UI does not offer a delete action. To delete a keyword, use the API. Typezilla
rejects deletion with a 409 response while the keyword is still used by a bug.

## Related pages

- [Custom fields](custom-fields.md)
- [Flag types](flag-types.md)
