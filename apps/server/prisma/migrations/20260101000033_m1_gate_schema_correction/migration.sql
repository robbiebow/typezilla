-- M1 gate schema correction: move per-bug group-visibility flags from Group
-- to Bug (Bugzilla keeps these on the bug, cclist_accessible/reporter_accessible),
-- and reserve retired email addresses after an account email change.

-- AlterTable (per-bug reporter/CC accessibility of group-restricted bugs)
ALTER TABLE `Bug`
    ADD COLUMN `reporter_accessible` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `cclist_accessible` BOOLEAN NOT NULL DEFAULT true;

-- Best-effort transition: preserve the group-level restrictions by tightening
-- each bug's flags when any of its groups restricted reporter/CC access
-- (matching the prior repository semantics of AND across the bug's groups).
UPDATE `Bug`
SET `reporter_accessible` = NOT EXISTS (
    SELECT 1
    FROM `BugGroup` `bg`
    JOIN `Group` `g` ON `g`.`id` = `bg`.`group_id`
    WHERE `bg`.`bug_id` = `Bug`.`id` AND `g`.`reporter_accessible` = false
);
UPDATE `Bug`
SET `cclist_accessible` = NOT EXISTS (
    SELECT 1
    FROM `BugGroup` `bg`
    JOIN `Group` `g` ON `g`.`id` = `bg`.`group_id`
    WHERE `bg`.`bug_id` = `Bug`.`id` AND `g`.`cc_accessible` = false
);

-- AlterTable (drop the incorrect group-level flags)
ALTER TABLE `Group`
    DROP COLUMN `reporter_accessible`,
    DROP COLUMN `cc_accessible`;

-- CreateTable (retired emails reserved against re-registration)
CREATE TABLE `PreviousUserEmail` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `userId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `PreviousUserEmail_email_key`(`email`),
    INDEX `PreviousUserEmail_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `PreviousUserEmail` ADD CONSTRAINT `PreviousUserEmail_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
