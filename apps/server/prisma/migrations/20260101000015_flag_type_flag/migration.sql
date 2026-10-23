-- CreateTable
CREATE TABLE `FlagType` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NOT NULL DEFAULT '',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `isRequestable` BOOLEAN NOT NULL DEFAULT false,
    `isMultiplicable` BOOLEAN NOT NULL DEFAULT false,
    `targetBugs` BOOLEAN NOT NULL DEFAULT true,
    `targetAttachments` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `FlagType_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Flag` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `flagTypeId` INTEGER NOT NULL,
    `bugId` INTEGER NOT NULL,
    `attachmentId` INTEGER NULL,
    `status` VARCHAR(1) NOT NULL,
    `setterEmail` VARCHAR(191) NOT NULL,
    `requesteeEmail` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Flag` ADD CONSTRAINT `Flag_flagTypeId_fkey` FOREIGN KEY (`flagTypeId`) REFERENCES `FlagType`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Flag` ADD CONSTRAINT `Flag_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Flag` ADD CONSTRAINT `Flag_attachmentId_fkey` FOREIGN KEY (`attachmentId`) REFERENCES `Attachment`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

