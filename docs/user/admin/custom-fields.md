# Custom fields

Use custom fields to add extra data to bugs. Admins manage custom fields on the
[custom fields page](/admin/custom-fields). You need admin access to view this page.

## Field types

| Field type   |
| ------------ |
| TEXT         |
| LARGE_TEXT   |
| SELECT       |
| MULTI_SELECT |
| DATE         |
| BOOLEAN      |
| BUG_ID       |
| BUG_URLS     |

## View the field list

1. Open the [custom fields page](/admin/custom-fields).
2. Review the table. Each row shows the field name, label, type, product scope, and
   active state. A field with no products selected applies to all products; otherwise it
   applies to the listed products only.

## Create a custom field

1. Open the [custom fields page](/admin/custom-fields).
2. In the create form, enter a name that matches `^cf_[a-z0-9_]{1,60}$` (for example,
   `cf_example`).
3. Enter a label.
4. Choose a field type from the list above.
5. For SELECT or MULTI_SELECT, enter comma-separated options (for example,
   `Option A, Option B`). Leave this blank for other types.
6. Select the products the field applies to. Leaving all products unselected applies the
   field to all products.
7. Optionally mark the field as required, limited to the bug entry form, shown on the
   Mailhead, and shown on the bug list. The Enter bug and Bug list options are checked
   by default.
8. Submit the form.

The name must match `^cf_[a-z0-9_]{1,60}$`. Options are required for SELECT and
MULTI_SELECT and are ignored for other types. The description, sortkey, and visibility
fields are not exposed in the UI; use the API to set them.

## Activate or deactivate a field

1. Open the [custom fields page](/admin/custom-fields).
2. In the row you want to change, choose Activate or Deactivate.

Deactivating hides the field from the bug form but keeps stored values on existing bugs.
Activating makes the field visible again.

Editing or deleting a custom field is not available in the UI; use the API.

## Related pages

- [Flag types](flag-types.md)
- [Keywords](keywords.md)
