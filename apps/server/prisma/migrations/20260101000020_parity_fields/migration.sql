-- AlterTable
ALTER TABLE `Bug`
    ADD COLUMN `assigneeEmail` VARCHAR(191) NULL,
    ADD COLUMN `qaContactEmail` VARCHAR(191) NULL,
    ADD COLUMN `alias` VARCHAR(40) NULL,
    ADD COLUMN `whiteboard` VARCHAR(255) NULL,
    ADD COLUMN `targetMilestoneId` INTEGER NULL,
    ADD COLUMN `deadline` DATETIME(3) NULL,
    ADD COLUMN `everconfirmed` BOOLEAN NOT NULL DEFAULT false;

-- Backfill
UPDATE `Bug` SET `everconfirmed` = (`status` <> 'UNCONFIRMED');
UPDATE `Bug` b JOIN `Component` c ON c.`id` = b.`componentId` SET b.`assigneeEmail` = c.`defaultAssignee`;

-- CreateIndex
CREATE UNIQUE INDEX `Bug_alias_key` ON `Bug`(`alias`);

-- AddForeignKey
ALTER TABLE `Bug` ADD CONSTRAINT `Bug_targetMilestoneId_fkey` FOREIGN KEY (`targetMilestoneId`) REFERENCES `Milestone`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE `Keyword` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(40) NOT NULL,

    UNIQUE INDEX `Keyword_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BugKeyword` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `bugId` INTEGER NOT NULL,
    `keywordId` INTEGER NOT NULL,

    UNIQUE INDEX `BugKeyword_bugId_keywordId_key`(`bugId`, `keywordId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BugKeyword` ADD CONSTRAINT `BugKeyword_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `BugKeyword` ADD CONSTRAINT `BugKeyword_keywordId_fkey` FOREIGN KEY (`keywordId`) REFERENCES `Keyword`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE `BugActivity` ADD COLUMN `attachId` INTEGER NULL;
