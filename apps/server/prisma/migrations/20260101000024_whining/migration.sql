-- CreateTable
CREATE TABLE `WhineSchedule` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `savedSearchId` INTEGER NOT NULL,
    `createdByUserId` INTEGER NOT NULL,
    `cadence` ENUM('daily', 'weekly') NOT NULL,
    `dayOfWeek` TINYINT NULL,
    `hourUtc` TINYINT NOT NULL DEFAULT 9,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastRunAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- CreateTable
CREATE TABLE `WhineRecipient` (
    `scheduleId` INTEGER NOT NULL,
    `email` VARCHAR(255) NOT NULL,

    PRIMARY KEY (`scheduleId`, `email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- CreateTable
CREATE TABLE `WhineSchedulerState` (
    `id` TINYINT NOT NULL,
    `lockedAt` DATETIME(3) NULL,
    `lockedBy` VARCHAR(64) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- AddForeignKey
ALTER TABLE `WhineSchedule` ADD CONSTRAINT `WhineSchedule_savedSearchId_fkey` FOREIGN KEY (`savedSearchId`) REFERENCES `SavedSearch`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WhineSchedule` ADD CONSTRAINT `WhineSchedule_createdByUserId_fkey` FOREIGN KEY (`createdByUserId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WhineRecipient` ADD CONSTRAINT `WhineRecipient_scheduleId_fkey` FOREIGN KEY (`scheduleId`) REFERENCES `WhineSchedule`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
