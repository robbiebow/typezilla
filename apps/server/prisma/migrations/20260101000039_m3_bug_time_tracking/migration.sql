-- pv3 M3: Bugzilla 5.2 time-tracking parity. The source keeps decimal(7,2)
-- hours in bugs.estimated_time / bugs.remaining_time and longdescs.work_time
-- (test/fidelity/bz52-full.sql); the importer now preserves them, so the
-- target mirrors the three columns (NULL = never set on the source row).

-- AlterTable
ALTER TABLE `Bug`
    ADD COLUMN `estimatedTime` DECIMAL(7,2) NULL,
    ADD COLUMN `remainingTime` DECIMAL(7,2) NULL;

-- AlterTable
ALTER TABLE `BugComment`
    ADD COLUMN `workTime` DECIMAL(7,2) NULL;
