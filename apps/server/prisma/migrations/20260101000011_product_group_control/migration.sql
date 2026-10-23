-- CreateTable
CREATE TABLE `ProductGroupControl` (
    `productId` INTEGER NOT NULL,
    `groupId` INTEGER NOT NULL,
    `memberControl` ENUM('NA', 'Open', 'Shown', 'Mandatory') NOT NULL DEFAULT 'NA',
    `otherControl` ENUM('NA', 'Open', 'Shown', 'Mandatory') NOT NULL DEFAULT 'NA',
    `entry` BOOLEAN NOT NULL DEFAULT false,
    `canConfirm` BOOLEAN NOT NULL DEFAULT false,
    `editBugs` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`productId`, `groupId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ProductGroupControl` ADD CONSTRAINT `ProductGroupControl_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ProductGroupControl` ADD CONSTRAINT `ProductGroupControl_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `Group`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
