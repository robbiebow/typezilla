-- M6 other REST parity: Bugzilla 5.2 products.isactive column. The compat
-- Product.update surface accepts `is_open` and reports the change, so the
-- state must persist (and the M7 5.2 importer needs the column too).

ALTER TABLE `Product` ADD `isOpen` BOOLEAN NOT NULL DEFAULT 1;
