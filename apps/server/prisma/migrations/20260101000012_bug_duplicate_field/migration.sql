-- AlterTable
ALTER TABLE `Bug` ADD COLUMN `duplicateOfId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Bug` ADD CONSTRAINT `Bug_duplicateOfId_fkey` FOREIGN KEY (`duplicateOfId`) REFERENCES `Bug`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
