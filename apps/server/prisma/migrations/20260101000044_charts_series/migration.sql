-- M4 charts/series (chart.cgi + collectstats.pl): request-scoped collection.
-- SeriesCategory/Series/SeriesData/OldChartData/SeriesSubscription/CategoryGroupMap.

CREATE TABLE `SeriesCategory` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `SeriesCategory_name_key` (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Series` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `categoryId` INTEGER NOT NULL,
    `subcategory` VARCHAR(191) NOT NULL,
    `quicksearch` VARCHAR(191) NOT NULL,
    `frequency` INTEGER NOT NULL DEFAULT 7,
    `ownerId` INTEGER NOT NULL,
    `isPublic` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `SeriesData` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `seriesId` INTEGER NOT NULL,
    `date` VARCHAR(10) NOT NULL,
    `value` INTEGER NOT NULL,
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `OldChartData` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productId` INTEGER NOT NULL,
    `date` VARCHAR(10) NOT NULL,
    `dataset` VARCHAR(32) NOT NULL,
    `value` INTEGER NOT NULL,
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `SeriesSubscription` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `seriesId` INTEGER NOT NULL,
    `userId` INTEGER NOT NULL,
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `CategoryGroupMap` (
    `categoryId` INTEGER NOT NULL,
    `groupId` INTEGER NOT NULL,
    PRIMARY KEY (`categoryId`, `groupId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE UNIQUE INDEX `SeriesData_seriesId_date_key` ON `SeriesData`(`seriesId`, `date`);
CREATE UNIQUE INDEX `OldChartData_productId_date_dataset_key` ON `OldChartData`(`productId`, `date`, `dataset`);
CREATE UNIQUE INDEX `SeriesSubscription_seriesId_userId_key` ON `SeriesSubscription`(`seriesId`, `userId`);

ALTER TABLE `Series` ADD CONSTRAINT `Series_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `SeriesCategory`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `Series` ADD CONSTRAINT `Series_ownerId_fkey` FOREIGN KEY (`ownerId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `SeriesData` ADD CONSTRAINT `SeriesData_seriesId_fkey` FOREIGN KEY (`seriesId`) REFERENCES `Series`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `SeriesSubscription` ADD CONSTRAINT `SeriesSubscription_seriesId_fkey` FOREIGN KEY (`seriesId`) REFERENCES `Series`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `SeriesSubscription` ADD CONSTRAINT `SeriesSubscription_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `CategoryGroupMap` ADD CONSTRAINT `CategoryGroupMap_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `SeriesCategory`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `CategoryGroupMap` ADD CONSTRAINT `CategoryGroupMap_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `Group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
