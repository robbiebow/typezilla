-- CreateTable
CREATE TABLE `ImportMap` (
    `entity` VARCHAR(32) NOT NULL,
    `sourceId` INTEGER NOT NULL,
    `targetId` INTEGER NOT NULL,

    PRIMARY KEY (`entity`, `sourceId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
