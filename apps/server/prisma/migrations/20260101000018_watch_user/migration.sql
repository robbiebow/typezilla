-- CreateTable
CREATE TABLE `WatchUser` (
    `watcherId` INTEGER NOT NULL,
    `watchedId` INTEGER NOT NULL,

    PRIMARY KEY (`watcherId`, `watchedId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `WatchUser` ADD CONSTRAINT `WatchUser_watcherId_fkey` FOREIGN KEY (`watcherId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WatchUser` ADD CONSTRAINT `WatchUser_watchedId_fkey` FOREIGN KEY (`watchedId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
