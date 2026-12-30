-- CreateTable
CREATE TABLE `push_broadcasts` (
    `id` VARCHAR(30) NOT NULL,
    `requestKey` VARCHAR(36) NOT NULL,
    `title` VARCHAR(60) NOT NULL,
    `body` VARCHAR(180) NOT NULL,
    `page` VARCHAR(40) NOT NULL,
    `devices` INTEGER NOT NULL,
    `accepted` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `push_broadcasts_requestKey_key`(`requestKey`),
    INDEX `push_broadcasts_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AlterTable
ALTER TABLE `push_deliveries` MODIFY `reminderOn` DATE NULL,
    ADD COLUMN `broadcastId` VARCHAR(30) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `push_deliveries_broadcastId_subscriptionId_key` ON `push_deliveries`(`broadcastId`, `subscriptionId`);

-- AddForeignKey
ALTER TABLE `push_deliveries` ADD CONSTRAINT `push_deliveries_broadcastId_fkey` FOREIGN KEY (`broadcastId`) REFERENCES `push_broadcasts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
