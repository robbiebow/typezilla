-- Request correlation for activity rows: `requestId` links the BugActivity
-- rows written by a single request (seeding of the id is optional, hence
-- NULL; the composite index serves per-bug lookups by request).

-- AlterTable
ALTER TABLE `BugActivity`
    ADD COLUMN `requestId` VARCHAR(36) NULL;

-- CreateIndex
CREATE INDEX `BugActivity_bugId_requestId_idx` ON `BugActivity`(`bugId`, `requestId`);
