-- M5 mail parity: Bugzilla's complete whine graph (whine_events -> whine_queries
-- -> whine_schedules) and legacy component watches. Imported schedules keep the
-- Bugzilla run spec verbatim (eventId, runDay/runTime/runNext, mailto user/group)
-- and derive the legacy cadence fields from it; runtime-created schedules keep
-- the legacy single-search shape (savedSearchId set, eventId null), so
-- savedSearchId becomes nullable.

-- CreateTable
CREATE TABLE `WhineEvent` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `ownerUserId` INTEGER NOT NULL,
    `subject` VARCHAR(128) NULL,
    `body` MEDIUMTEXT NULL,
    `mailIfNoBugs` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- CreateTable
CREATE TABLE `WhineQuery` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `eventId` INTEGER NOT NULL,
    `savedSearchId` INTEGER NOT NULL,
    `sortKey` INTEGER NOT NULL DEFAULT 0,
    `oneEmailPerBug` BOOLEAN NOT NULL DEFAULT false,
    `title` VARCHAR(128) NOT NULL DEFAULT '',

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- CreateTable
CREATE TABLE `ComponentWatch` (
    `userId` INTEGER NOT NULL,
    `componentId` INTEGER NOT NULL,
    `flagRequestsOnly` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`userId`, `componentId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- AlterTable: imported whine schedules reference an event, not a single search.
ALTER TABLE `WhineSchedule` MODIFY COLUMN `savedSearchId` INTEGER NULL;

-- AlterTable
ALTER TABLE `WhineSchedule`
    ADD COLUMN `eventId` INTEGER NULL,
    ADD COLUMN `runDay` VARCHAR(32) NULL,
    ADD COLUMN `runTime` VARCHAR(32) NULL,
    ADD COLUMN `runNext` DATETIME(3) NULL,
    ADD COLUMN `mailtoUserId` INTEGER NULL,
    ADD COLUMN `mailtoGroupId` INTEGER NULL;

-- CreateIndex
CREATE INDEX `WhineSchedule_runNext_idx` ON `WhineSchedule`(`runNext`);

-- CreateIndex
CREATE INDEX `ComponentWatch_componentId_idx` ON `ComponentWatch`(`componentId`);

-- AddForeignKey
ALTER TABLE `WhineEvent` ADD CONSTRAINT `WhineEvent_ownerUserId_fkey` FOREIGN KEY (`ownerUserId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WhineQuery` ADD CONSTRAINT `WhineQuery_eventId_fkey` FOREIGN KEY (`eventId`) REFERENCES `WhineEvent`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WhineQuery` ADD CONSTRAINT `WhineQuery_savedSearchId_fkey` FOREIGN KEY (`savedSearchId`) REFERENCES `SavedSearch`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WhineSchedule` ADD CONSTRAINT `WhineSchedule_eventId_fkey` FOREIGN KEY (`eventId`) REFERENCES `WhineEvent`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WhineSchedule` ADD CONSTRAINT `WhineSchedule_mailtoUserId_fkey` FOREIGN KEY (`mailtoUserId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WhineSchedule` ADD CONSTRAINT `WhineSchedule_mailtoGroupId_fkey` FOREIGN KEY (`mailtoGroupId`) REFERENCES `Group`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ComponentWatch` ADD CONSTRAINT `ComponentWatch_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ComponentWatch` ADD CONSTRAINT `ComponentWatch_componentId_fkey` FOREIGN KEY (`componentId`) REFERENCES `Component`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
