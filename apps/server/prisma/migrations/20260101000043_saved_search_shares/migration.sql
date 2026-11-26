-- Group-shared saved searches: an owner may share a saved search with a group
-- they belong to; active members (direct or inherited) of a shared group can
-- read and run it. Deleting either side removes the share.

-- CreateTable
CREATE TABLE `SavedSearchShare` (
    `savedSearchId` INTEGER NOT NULL,
    `groupId` INTEGER NOT NULL,

    PRIMARY KEY (`savedSearchId`, `groupId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `SavedSearchShare_groupId_idx` ON `SavedSearchShare`(`groupId`);

-- AddForeignKey
ALTER TABLE `SavedSearchShare` ADD CONSTRAINT `SavedSearchShare_savedSearchId_fkey` FOREIGN KEY (`savedSearchId`) REFERENCES `SavedSearch`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SavedSearchShare` ADD CONSTRAINT `SavedSearchShare_groupId_fkey` FOREIGN KEY (`groupId`) REFERENCES `Group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
