# Manage classifications

You need administrator access to manage classifications. Non-admins see a Forbidden error.
This page covers the [classifications page](/admin/classifications). View the table
and create classifications.
Related pages: [Products](products.md), [Product details](product-detail.md),
[Product groups](product-groups.md).

## Create a classification

1. Open the [classifications page](/admin/classifications).
2. Enter a name.
3. Optionally enter a sort key.
4. Choose Create classification.

If you omit the sort key, it defaults to 0. A duplicate name returns a 409 error.

## Rename or delete

Renaming, changing the sort key, and deleting are API-only (PUT or DELETE /rest/classification/:id).
Deleting a classification still used by products returns a 409 error.
