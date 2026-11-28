-- M5 whine review: durable per-recipient completion record. A successful send stamps the
-- (scheduleId, email) pair with the tick time; a retried period skips recipients whose
-- record covers their slot, so a partial failure re-mails only the failed recipients.
-- Covers group recipients too, who are expanded at delivery time and have no
-- WhineRecipient row.

-- CreateTable
CREATE TABLE `WhineDelivery` (
    `scheduleId` INTEGER NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `completedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`scheduleId`,`email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- AddForeignKey
ALTER TABLE `WhineDelivery` ADD CONSTRAINT `WhineDelivery_scheduleId_fkey` FOREIGN KEY (`scheduleId`) REFERENCES `WhineSchedule`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
