-- LDAP role mapping: the role resolved from directory groups is upserted on the
-- user account. Existing accounts keep the default 'USER' role.
ALTER TABLE `User` ADD COLUMN `role` VARCHAR(191) NOT NULL DEFAULT 'USER';
