-- AlterTable
ALTER TABLE `saving_goals` ADD COLUMN `inviteHash` CHAR(64) NULL,
    ADD COLUMN `inviteExpiresAt` DATETIME(3) NULL;

-- AlterTable
ALTER TABLE `saving_deposits` ADD COLUMN `userId` VARCHAR(30) NULL;

-- Semua setoran yang sudah ada milik pemilik targetnya.
UPDATE `saving_deposits` d JOIN `saving_goals` g ON g.`id` = d.`goalId` SET d.`userId` = g.`userId`;

-- CreateTable
CREATE TABLE `saving_members` (
    `goalId` VARCHAR(30) NOT NULL,
    `userId` VARCHAR(30) NOT NULL,
    `joinedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `leftAt` DATETIME(3) NULL,

    INDEX `saving_members_userId_leftAt_idx`(`userId`, `leftAt`),
    PRIMARY KEY (`goalId`, `userId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `saving_goals_inviteHash_key` ON `saving_goals`(`inviteHash`);

-- CreateIndex
CREATE INDEX `saving_deposits_userId_idx` ON `saving_deposits`(`userId`);

-- AddForeignKey
ALTER TABLE `saving_deposits` ADD CONSTRAINT `saving_deposits_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `saving_members` ADD CONSTRAINT `saving_members_goalId_fkey` FOREIGN KEY (`goalId`) REFERENCES `saving_goals`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `saving_members` ADD CONSTRAINT `saving_members_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
