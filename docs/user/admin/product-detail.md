# Manage a product

You need administrator access to manage a product. The page data is readable by
any signed-in user; changes on it require an administrator.
This page covers the settings, components, versions, and milestones for one product.
Related pages: [Products](products.md), [Product groups](product-groups.md),
[Classifications](classifications.md).

## Edit settings

1. Open the product details page from the [products list](products.md).
2. Review the settings section.
3. If the product supports classifications, set the classification.
4. Set the Allows unconfirmed checkbox if bugs in the product may stay unconfirmed.
5. Choose a default milestone from the select.
6. Choose Save settings.

The server rejects a milestone that is not in the product with a 400 error.

## Add a component

1. In the components section, enter a component name.
2. Enter a default assignee.
3. Optionally enter a default QA contact and a CC list.
4. Choose Create component.

The component name and default assignee are required.
Components have no per-row edit or delete controls in the UI; those operations are API-only.

## Create versions and milestones

1. Under versions, enter a version name and choose Create version.
2. Under milestones, enter a milestone name and choose Create milestone.

Tables show name, sortKey, and isActive as raw true/false values.
Per-row edits and deletion of versions and milestones are API-only.
