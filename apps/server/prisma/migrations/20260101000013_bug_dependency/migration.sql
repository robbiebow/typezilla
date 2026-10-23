-- CreateTable
CREATE TABLE `BugDependency` (
    `blockerId` INTEGER NOT NULL,
    `blocksId` INTEGER NOT NULL,

    PRIMARY KEY (`blockerId`, `blocksId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BugDependency` ADD CONSTRAINT `BugDependency_blockerId_fkey` FOREIGN KEY (`blockerId`) REFERENCES `Bug`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BugDependency` ADD CONSTRAINT `BugDependency_blocksId_fkey` FOREIGN KEY (`blocksId`) REFERENCES `Bug`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
