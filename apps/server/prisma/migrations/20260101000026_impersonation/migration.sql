-- Impersonation: record the acting admin's email on the impersonation session.
ALTER TABLE `Session` ADD COLUMN `impersonatedBy` VARCHAR(191) NULL;

-- Label BugActivity rows written while impersonating with the acting admin's email.
ALTER TABLE `BugActivity` ADD COLUMN `impersonatedBy` VARCHAR(191) NULL;
