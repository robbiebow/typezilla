-- CreateTable
CREATE TABLE `BugComment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `bugId` INTEGER NOT NULL,
    `authorEmail` VARCHAR(191) NOT NULL,
    `text` TEXT NOT NULL,
    `isPrivate` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BugComment` ADD CONSTRAINT `BugComment_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
