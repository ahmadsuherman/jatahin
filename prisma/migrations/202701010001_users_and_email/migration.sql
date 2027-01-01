-- AlterTable
ALTER TABLE `users` ADD COLUMN `deactivatedAt` DATETIME(3) NULL,
    ADD COLUMN `deactivatedReason` VARCHAR(300) NULL,
    ADD COLUMN `emailOptOutAt` DATETIME(3) NULL,
    ADD COLUMN `lastActiveAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateTable
CREATE TABLE `email_campaigns` (
    `id` VARCHAR(30) NOT NULL,
    `requestKey` VARCHAR(36) NOT NULL,
    `template` VARCHAR(30) NOT NULL,
    `audience` VARCHAR(20) NOT NULL,
    `subject` VARCHAR(90) NOT NULL,
    `heading` VARCHAR(90) NOT NULL,
    `body` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `email_campaigns_requestKey_key`(`requestKey`),
    INDEX `email_campaigns_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `email_deliveries` (
    `id` VARCHAR(30) NOT NULL,
    `campaignId` VARCHAR(30) NOT NULL,
    `userId` VARCHAR(30) NOT NULL,
    `status` ENUM('PENDING', 'SENDING', 'SENT', 'FAILED', 'SKIPPED') NOT NULL DEFAULT 'PENDING',
    `attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
    `leaseUntil` DATETIME(3) NULL,
    `claimToken` CHAR(36) NULL,
    `sentAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `email_deliveries_campaignId_status_idx`(`campaignId`, `status`),
    INDEX `email_deliveries_userId_sentAt_idx`(`userId`, `sentAt`),
    UNIQUE INDEX `email_deliveries_campaignId_userId_key`(`campaignId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `users_deactivatedAt_lastActiveAt_idx` ON `users`(`deactivatedAt`, `lastActiveAt`);

-- AddForeignKey
ALTER TABLE `email_deliveries` ADD CONSTRAINT `email_deliveries_campaignId_fkey` FOREIGN KEY (`campaignId`) REFERENCES `email_campaigns`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `email_deliveries` ADD CONSTRAINT `email_deliveries_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


-- Isi awal: kapan akun terakhir berubah (termasuk saat masuk) atau catatan terakhirnya, mana yang lebih baru.
UPDATE `users` u
LEFT JOIN (
    SELECT userId, MAX(at) AS last FROM (
        SELECT c.userId, t.paidAt AS at FROM `daily_targets` t JOIN `cycles` c ON c.id = t.cycleId
        UNION ALL
        SELECT c.userId, e.createdAt AS at FROM `extra_expenses` e JOIN `cycles` c ON c.id = e.cycleId
        UNION ALL
        SELECT userId, createdAt AS at FROM `saving_deposits` WHERE userId IS NOT NULL
    ) records GROUP BY userId
) r ON r.userId = u.id
SET u.lastActiveAt = GREATEST(u.updatedAt, COALESCE(r.last, u.updatedAt));
