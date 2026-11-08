-- CreateTable
CREATE TABLE `CustomField` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(64) NOT NULL,
    `label` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `type` ENUM('TEXT', 'SELECT', 'MULTI_SELECT', 'DATE', 'BOOLEAN') NOT NULL,
    `sortkey` INTEGER NOT NULL DEFAULT 0,
    `isRequired` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `CustomField_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CustomFieldOption` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fieldId` INTEGER NOT NULL,
    `value` VARCHAR(100) NOT NULL,
    `sortkey` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `CustomFieldOption_fieldId_value_key`(`fieldId`, `value`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CustomFieldProduct` (
    `fieldId` INTEGER NOT NULL,
    `productId` INTEGER NOT NULL,

    PRIMARY KEY (`fieldId`, `productId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
-- The (fieldId, bugId) index is listed first so the fieldId FK check uses it:
-- MySQL 9.7 skips the insert-time check when the chosen index entry contains a NULL suffix.
CREATE TABLE `BugCustomValue` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `bugId` INTEGER NOT NULL,
    `fieldId` INTEGER NOT NULL,
    `value` VARCHAR(255) NULL,
    `valueText` TEXT NULL,
    `valueDate` DATE NULL,
    `optionId` INTEGER NULL,

    INDEX `BugCustomValue_fieldId_bugId_idx`(`fieldId`, `bugId`),
    INDEX `BugCustomValue_fieldId_value_idx`(`fieldId`, `value`),
    INDEX `BugCustomValue_fieldId_valueDate_idx`(`fieldId`, `valueDate`),
    INDEX `BugCustomValue_fieldId_optionId_idx`(`fieldId`, `optionId`),
    INDEX `BugCustomValue_bugId_fieldId_idx`(`bugId`, `fieldId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CustomFieldOption` ADD CONSTRAINT `CustomFieldOption_fieldId_fkey` FOREIGN KEY (`fieldId`) REFERENCES `CustomField`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomFieldProduct` ADD CONSTRAINT `CustomFieldProduct_fieldId_fkey` FOREIGN KEY (`fieldId`) REFERENCES `CustomField`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomFieldProduct` ADD CONSTRAINT `CustomFieldProduct_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BugCustomValue` ADD CONSTRAINT `BugCustomValue_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BugCustomValue` ADD CONSTRAINT `BugCustomValue_fieldId_fkey` FOREIGN KEY (`fieldId`) REFERENCES `CustomField`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BugCustomValue` ADD CONSTRAINT `BugCustomValue_optionId_fkey` FOREIGN KEY (`optionId`) REFERENCES `CustomFieldOption`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
