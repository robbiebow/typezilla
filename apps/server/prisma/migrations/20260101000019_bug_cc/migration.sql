-- CreateTable
CREATE TABLE `BugCc` (
    `bugId` INTEGER NOT NULL,
    `email` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`bugId`, `email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BugCc` ADD CONSTRAINT `BugCc_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
