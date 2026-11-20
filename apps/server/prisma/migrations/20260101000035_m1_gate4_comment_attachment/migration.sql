-- M1 gate 4: explicit link from attachment-creation comments to the attachment.

-- AlterTable (nullable attachment reference; existing comments remain NULL)
ALTER TABLE `BugComment`
    ADD COLUMN `attachId` INTEGER NULL;

-- CreateIndex (attachment-creation comment lookup)
CREATE INDEX `BugComment_attachId_idx` ON `BugComment`(`attachId`);

-- AddForeignKey
ALTER TABLE `BugComment`
    ADD CONSTRAINT `BugComment_attachId_fkey` FOREIGN KEY (`attachId`) REFERENCES `Attachment`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
