-- DropForeignKey
ALTER TABLE `document` DROP FOREIGN KEY `document_partnershipId_fkey`;

-- DropIndex
DROP INDEX `document_partnershipId_key` ON `document`;

-- CreateIndex
CREATE INDEX `document_partnershipId_idx` ON `document`(`partnershipId`);

-- AddForeignKey
ALTER TABLE `document` ADD CONSTRAINT `document_partnershipId_fkey` FOREIGN KEY (`partnershipId`) REFERENCES `partnership`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
