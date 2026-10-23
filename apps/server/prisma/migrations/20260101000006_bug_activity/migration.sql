-- CreateTable
CREATE TABLE `BugActivity` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `bugId` INTEGER NOT NULL,
    `actorEmail` VARCHAR(191) NOT NULL,
    `field` VARCHAR(191) NOT NULL,
    `oldValue` TEXT NULL,
    `newValue` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BugActivity` ADD CONSTRAINT `BugActivity_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
