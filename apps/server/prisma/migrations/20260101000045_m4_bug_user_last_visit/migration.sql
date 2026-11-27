-- M4 user pages: Bugzilla 5.2 bug_user_last_visit parity (one row per user/bug).

CREATE TABLE `BugUserLastVisit` (
    `userId` INTEGER NOT NULL,
    `bugId` INTEGER NOT NULL,
    `lastVisitTs` DATETIME(3) NULL,

    PRIMARY KEY (`userId`, `bugId`),
    CONSTRAINT `BugUserLastVisit_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `BugUserLastVisit_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
