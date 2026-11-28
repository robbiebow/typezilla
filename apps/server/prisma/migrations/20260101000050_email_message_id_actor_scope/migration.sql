-- M5 email-in review fix: scope Message-ID deduplication to the acting user.
-- A Message-ID reused by a different account is a new message for that
-- account (and must never leak the first user's bug id), so the dedup key
-- becomes (messageId, userId).

ALTER TABLE `EmailMessageId` DROP PRIMARY KEY;
ALTER TABLE `EmailMessageId` ADD `userId` INTEGER NOT NULL;
ALTER TABLE `EmailMessageId` ADD CONSTRAINT `EmailMessageId_messageId_userId_pk` PRIMARY KEY (`messageId`, `userId`);
ALTER TABLE `EmailMessageId` ADD CONSTRAINT `EmailMessageId_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
