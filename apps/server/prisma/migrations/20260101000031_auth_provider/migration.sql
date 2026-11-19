-- User.authProvider: explicit account provenance (reviewer Critical 4).
-- 'local' accounts are registered (or imported) locally and keep their local
-- credentials and role; 'ldap' accounts are provisioned by the LDAP auth
-- provider. Every account that predates this column was created locally (LDAP
-- provisioning did not exist yet), so the default backfills them as 'local'.
ALTER TABLE `User` ADD COLUMN `authProvider` VARCHAR(191) NOT NULL DEFAULT 'local';
