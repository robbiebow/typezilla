-- M1 gate 2: persistent MFA security state and attachment activity privacy.

-- AlterTable (per-user MFA failure counter, lockout and TOTP step burning)
ALTER TABLE `User`
    ADD COLUMN `mfaFailureCount` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `mfaLockedUntil` DATETIME(3) NULL,
    ADD COLUMN `mfaLastUsedStep` INTEGER NULL;

-- AlterTable (per-challenge failed attempt counter)
ALTER TABLE `MfaChallenge`
    ADD COLUMN `failedAttempts` INTEGER NOT NULL DEFAULT 0;

-- AlterTable (attachment activity privacy for insider-group visibility)
ALTER TABLE `BugActivity`
    ADD COLUMN `isPrivate` BOOLEAN NOT NULL DEFAULT false;

-- Backfill: mirror each attachment's current privacy onto its activity rows.
UPDATE `BugActivity` AS `ba`
    JOIN `Attachment` AS `a` ON `ba`.`attachId` = `a`.`id`
    SET `ba`.`isPrivate` = `a`.`isPrivate`
    WHERE `ba`.`attachId` IS NOT NULL;

-- CreateIndex (attachment lookup for activity backfills and joins)
CREATE INDEX `BugActivity_attachId_idx` ON `BugActivity`(`attachId`);
