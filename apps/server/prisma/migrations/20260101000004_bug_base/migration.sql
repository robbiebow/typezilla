-- CreateTable
CREATE TABLE `Bug` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `productId` INTEGER NOT NULL,
    `componentId` INTEGER NOT NULL,
    `versionId` INTEGER NOT NULL,
    `summary` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL,
    `resolution` VARCHAR(191) NULL,
    `severity` VARCHAR(191) NOT NULL DEFAULT 'normal',
    `priority` VARCHAR(191) NOT NULL DEFAULT 'P3',
    `hardware` VARCHAR(191) NULL,
    `os` VARCHAR(191) NULL,
    `reporterEmail` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Bug` ADD CONSTRAINT `Bug_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Bug` ADD CONSTRAINT `Bug_componentId_fkey` FOREIGN KEY (`componentId`) REFERENCES `Component`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Bug` ADD CONSTRAINT `Bug_versionId_fkey` FOREIGN KEY (`versionId`) REFERENCES `Version`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
