-- Impersonation stop: retain a reference to the acting admin's own session on
-- the impersonation session, so stopping can restore the admin session.
ALTER TABLE `Session` ADD COLUMN `actorSessionId` VARCHAR(191) NULL;
