-- M5 digest production (task 84): the per-user bugmail digest queue was
-- in-memory (a module Map in bugmail.ts), so a restart dropped queued digests
-- and nothing scheduled the flush. `PendingDigestEntry` persists each buffered
-- per-user entry; a per-user atomic claim (claimToken/claimedAt) hands one
-- user's claimable entries to exactly one flush across instances, a failed
-- send releases the claim for immediate retry, and a crashed flush's stale
-- claim is reclaimed (deliveredAt/claimedAt indexed for the pending scan).

-- CreateTable
CREATE TABLE `PendingDigestEntry` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `entry` JSON NOT NULL,
    `claimToken` VARCHAR(64) NULL,
    `claimedAt` DATETIME(3) NULL,
    `deliveredAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci`;

-- CreateIndex
CREATE INDEX `PendingDigestEntry_userId_idx` ON `PendingDigestEntry`(`userId`);

-- CreateIndex
CREATE INDEX `PendingDigestEntry_deliveredAt_claimedAt_idx` ON `PendingDigestEntry`(`deliveredAt`, `claimedAt`);

-- AddForeignKey
ALTER TABLE `PendingDigestEntry` ADD CONSTRAINT `PendingDigestEntry_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
