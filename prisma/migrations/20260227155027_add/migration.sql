/*
  Warnings:

  - You are about to drop the column `page` on the `document_annotations` table. All the data in the column will be lost.
  - Added the required column `height` to the `document_annotations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pageNumber` to the `document_annotations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `width` to the `document_annotations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `document_annotations` DROP COLUMN `page`,
    ADD COLUMN `height` DOUBLE NOT NULL,
    ADD COLUMN `pageNumber` INTEGER NOT NULL,
    ADD COLUMN `type` VARCHAR(191) NOT NULL DEFAULT 'comment',
    ADD COLUMN `width` DOUBLE NOT NULL;

-- CreateIndex
CREATE INDEX `document_annotations_documentId_idx` ON `document_annotations`(`documentId`);

-- CreateIndex
CREATE INDEX `document_annotations_pageNumber_idx` ON `document_annotations`(`pageNumber`);
