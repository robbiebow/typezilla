-- M2 admin configuration: typed field-value lists and the data-driven workflow,
-- admin CRUD columns, group inheritance/regexp/bless, user settings, flag-type
-- admin controls, and Bugzilla 5.2 custom-field parity columns.

-- AlterTable: classification sort key (editclassifications)
ALTER TABLE `Classification` ADD COLUMN `description` TEXT NULL,
    ADD COLUMN `sortKey` INTEGER NOT NULL DEFAULT 0;

-- AlterTable: editproducts settings
ALTER TABLE `Product`
    ADD COLUMN `allowsUnconfirmed` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `defaultMilestone` VARCHAR(64) NULL;

-- AlterTable: editcomponents default QA contact, sort key, active state
ALTER TABLE `Component`
    ADD COLUMN `defaultQaContact` VARCHAR(191) NULL,
    ADD COLUMN `sortKey` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true;

-- AlterTable: editversions sort key and active state
ALTER TABLE `Version`
    ADD COLUMN `sortKey` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true;

-- AlterTable: editmilestones sort key and active state
ALTER TABLE `Milestone`
    ADD COLUMN `sortKey` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true;

-- AlterTable: editusers last-seen date. (The M2 spec's `realname` is the same MySQL
-- column as the existing `realName` — column names are case-insensitive — so it is kept.)
ALTER TABLE `User`
    ADD COLUMN `lastSeenAt` DATETIME(3) NULL,
    ADD COLUMN `lastVisitAt` DATETIME(3) NULL;

-- AlterTable: editgroups description and regexp membership
ALTER TABLE `Group`
    ADD COLUMN `description` VARCHAR(255) NULL,
    ADD COLUMN `userRegexp` VARCHAR(255) NULL,
    ADD COLUMN `visibleToGroupId` INTEGER NULL;

-- AlterTable: bless delegation on group membership
ALTER TABLE `GroupMember` ADD COLUMN `isBless` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable: flag-type admin controls (sort key, CC list, grant/request groups, requestee)
ALTER TABLE `FlagType`
    ADD COLUMN `sortkey` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `ccList` VARCHAR(255) NOT NULL DEFAULT '',
    ADD COLUMN `grantGroupId` INTEGER NULL,
    ADD COLUMN `requestGroupId` INTEGER NULL,
    ADD COLUMN `isRequesteeEnabled` BOOLEAN NOT NULL DEFAULT true;

-- AddForeignKey
ALTER TABLE `FlagType` ADD CONSTRAINT `FlagType_grantGroupId_fkey` FOREIGN KEY (`grantGroupId`) REFERENCES `Group`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `FlagType` ADD CONSTRAINT `FlagType_requestGroupId_fkey` FOREIGN KEY (`requestGroupId`) REFERENCES `Group`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable: custom-field 5.2 parity columns (fielddefs enter_bug/mailhead/buglist,
-- visibility_field_id/value_field_id)
ALTER TABLE `CustomField`
    ADD COLUMN `enterBug` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `isMailhead` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `isBuglist` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `visibilityFieldId` INTEGER NULL,
    ADD COLUMN `valueFieldId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `CustomField` ADD CONSTRAINT `CustomField_visibilityFieldId_fkey` FOREIGN KEY (`visibilityFieldId`) REFERENCES `CustomField`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `CustomField` ADD CONSTRAINT `CustomField_valueFieldId_fkey` FOREIGN KEY (`valueFieldId`) REFERENCES `CustomFieldOption`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable: real 5.2 custom-field types. LARGE_TEXT exceeds the TEXT bound, so the
-- large-text column becomes LONGTEXT; BUG_ID gets a typed integer column.
ALTER TABLE `CustomField` MODIFY COLUMN `type` ENUM('TEXT', 'LARGE_TEXT', 'SELECT', 'MULTI_SELECT', 'DATE', 'BOOLEAN', 'BUG_ID', 'BUG_URLS') NOT NULL;
ALTER TABLE `BugCustomValue` MODIFY COLUMN `valueText` LONGTEXT NULL;
ALTER TABLE `BugCustomValue` ADD COLUMN `valueInt` INTEGER NULL;

-- CreateTable: administrable built-in value lists (editvalues)
CREATE TABLE `FieldValue` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `field` VARCHAR(32) NOT NULL,
    `value` VARCHAR(64) NOT NULL,
    `sortkey` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `visibilityValue` VARCHAR(64) NULL,
    `isTerminal` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `FieldValue_field_value_key`(`field`, `value`),
    INDEX `FieldValue_field_isActive_idx`(`field`, `isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: data-driven workflow transition matrix (editworkflow)
CREATE TABLE `WorkflowTransition` (
    `fromStatus` VARCHAR(64) NOT NULL,
    `toStatus` VARCHAR(64) NOT NULL,
    `commentRequired` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`fromStatus`, `toStatus`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: group inheritance (Bugzilla group_group_map)
CREATE TABLE `GroupInheritance` (
    `groupId` INTEGER NOT NULL,
    `memberGroupId` INTEGER NOT NULL,

    PRIMARY KEY (`groupId`, `memberGroupId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `GroupInheritance` ADD CONSTRAINT `GroupInheritance_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `Group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `GroupInheritance` ADD CONSTRAINT `GroupInheritance_memberGroupId_fkey` FOREIGN KEY (`memberGroupId`) REFERENCES `Group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: user preference setting definitions (editsettings)
CREATE TABLE `SettingDefinition` (
    `name` VARCHAR(64) NOT NULL,
    `defaultValue` VARCHAR(255) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: per-user stored setting values
CREATE TABLE `UserSettingPreference` (
    `userId` INTEGER NOT NULL,
    `name` VARCHAR(64) NOT NULL,
    `value` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`userId`, `name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `UserSettingPreference` ADD CONSTRAINT `UserSettingPreference_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: flag-type product/component inclusions and exclusions
CREATE TABLE `FlagInclusion` (
    `flagTypeId` INTEGER NOT NULL,
    `target` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`flagTypeId`, `target`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `FlagExclusion` (
    `flagTypeId` INTEGER NOT NULL,
    `target` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`flagTypeId`, `target`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `FlagInclusion` ADD CONSTRAINT `FlagInclusion_flagTypeId_fkey` FOREIGN KEY (`flagTypeId`) REFERENCES `FlagType`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `FlagExclusion` ADD CONSTRAINT `FlagExclusion_flagTypeId_fkey` FOREIGN KEY (`flagTypeId`) REFERENCES `FlagType`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: See Also links and comment tags
CREATE TABLE `BugSeeAlso` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `bugId` INTEGER NOT NULL,
    `url` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE INDEX `BugSeeAlso_bugId_url_key` (`bugId`, `url`),
    CONSTRAINT `BugSeeAlso_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `BugCommentTag` (
    `commentId` INTEGER NOT NULL,
    `tag` VARCHAR(64) NOT NULL,
    PRIMARY KEY (`commentId`, `tag`),
    CONSTRAINT `BugCommentTag_commentId_fkey` FOREIGN KEY (`commentId`) REFERENCES `BugComment`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: user-submitted quips
CREATE TABLE `Quip` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `authorEmail` VARCHAR(191) NOT NULL,
    `text` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
