-- M5 email-in (task 85): Message-ID deduplication shared by the /email_in
-- endpoint and the email_in CLI. Each processed message records the bug it
-- created or updated, so a retried Message-ID returns the original bug without
-- repeating field changes, comments, or attachments (Bugzilla's
-- email_message_ids table).

-- CreateTable
CREATE TABLE `EmailMessageId` (
    `messageId` VARCHAR(191) NOT NULL,
    `bugId` INTEGER NOT NULL,

    PRIMARY KEY (`messageId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- CreateIndex
CREATE INDEX `EmailMessageId_bugId_idx` ON `EmailMessageId`(`bugId`);

-- AddForeignKey
ALTER TABLE `EmailMessageId` ADD CONSTRAINT `EmailMessageId_bugId_fkey` FOREIGN KEY (`bugId`) REFERENCES `Bug`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
