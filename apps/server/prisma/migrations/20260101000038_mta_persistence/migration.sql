-- pv3 M2 review follow-up: the MTA mail queue and the `whinedays` stale-assignee nag
-- were process-local (`transport.ts` module array, `scheduler.ts` `lastNagDay`), so a
-- restart dropped queued mail and every instance sent its own daily nag. Both move
-- into the database: `MailQueueEntry` keeps each pending message with an atomic claim
-- (one delivery per message across instances, stale claims reclaimed, `attempts`/
-- `abandonedAt` capping retries), and the `WhineNagState` singleton (id = 1) records
-- the last UTC day a nag was sent so only the winning instance mails it.

-- CreateTable
CREATE TABLE `MailQueueEntry` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mail` JSON NOT NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `claimToken` VARCHAR(64) NULL,
    `claimedAt` DATETIME(3) NULL,
    `abandonedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deliveredAt` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- CreateIndex
CREATE INDEX `MailQueueEntry_pending_idx` ON `MailQueueEntry`(`deliveredAt`, `abandonedAt`, `claimedAt`);

-- CreateTable
CREATE TABLE `WhineNagState` (
    `id` TINYINT NOT NULL,
    `lastNagDay` VARCHAR(10) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;
