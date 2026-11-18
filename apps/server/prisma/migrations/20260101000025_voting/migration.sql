-- AlterTable
ALTER TABLE `Product`
    ADD COLUMN `votesPerUser` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `votesToConfirm` INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `Bug` ADD COLUMN `votesTotal` INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `BugVote` (
    `bugId` INTEGER NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `count` INTEGER NOT NULL DEFAULT 1,

    PRIMARY KEY (`bugId`, `email`),
    INDEX `BugVote_email_idx` (`email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BugVote` ADD CONSTRAINT `BugVote_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
