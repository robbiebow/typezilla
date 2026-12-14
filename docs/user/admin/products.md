# Manage products

You need administrator access to manage products. The list itself is readable by
any signed-in user; administrative actions on it require an administrator.
This page covers the [products list](/admin/products): create products and set per-product
vote policy.
Related pages: [Product details](product-detail.md), [Product groups](product-groups.md),
[Classifications](classifications.md).

## Create a product

1. Open the [products page](/admin/products).
2. Enter the new product name in the create form.
3. Submit the form.

The form accepts only the name.
Other product data is set on the [product details page](product-detail.md).

## Set vote policy

Each row shows an inline vote-policy form for that product.

1. In the row for the product, set the votes allowed per user and the votes
   needed to confirm a bug automatically (Votes to confirm).
2. Choose Save vote policy.

Both counts must be non-negative integers.

## Edit or manage group controls

- Choose Edit in a row to open the [product details page](product-detail.md).
- Choose Group controls to open the [product groups page](product-groups.md).

Product deletion is API-only; there is no delete control in the UI.
