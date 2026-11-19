-- Whine multi-instance claim/completion split (reviewer Critical 2): `claimToken` names
-- the tick that owns the in-flight claim (guards the completion write), `completedAt`
-- records a successfully delivered period. A crashed tick's claim (token set,
-- `completedAt` NULL) is reclaimable once stale; a completed period is never re-sent.
ALTER TABLE `WhineSchedule`
    ADD COLUMN `claimToken` VARCHAR(64) NULL,
    ADD COLUMN `completedAt` DATETIME(3) NULL;
