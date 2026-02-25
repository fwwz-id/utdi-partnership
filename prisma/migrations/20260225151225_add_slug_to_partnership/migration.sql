/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `partnership` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `partnership` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `partnership` ADD COLUMN `slug` VARCHAR(191) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `partnership_slug_key` ON `partnership`(`slug`);
