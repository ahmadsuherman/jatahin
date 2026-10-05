ALTER TABLE `users` ADD COLUMN `dailyReminderEnabled` BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX `users_dailyReminderEnabled_idx` ON `users` (`dailyReminderEnabled`);

CREATE TABLE `push_subscriptions` (
  `id` VARCHAR(30) NOT NULL,
  `userId` VARCHAR(30) NOT NULL,
  `deviceHash` CHAR(64) NOT NULL,
  `endpointHash` CHAR(64) NOT NULL,
  `endpoint` TEXT NOT NULL,
  `p256dh` VARCHAR(128) NOT NULL,
  `auth` VARCHAR(64) NOT NULL,
  `expiresAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `push_subscriptions_deviceHash_key` (`deviceHash`),
  UNIQUE INDEX `push_subscriptions_endpointHash_key` (`endpointHash`),
  INDEX `push_subscriptions_userId_expiresAt_idx` (`userId`, `expiresAt`),
  CONSTRAINT `push_subscriptions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `push_deliveries` (
  `id` VARCHAR(30) NOT NULL,
  `subscriptionId` VARCHAR(30) NOT NULL,
  `reminderOn` DATE NOT NULL,
  `status` ENUM('PENDING', 'SENDING', 'SENT', 'FAILED', 'SKIPPED') NOT NULL DEFAULT 'PENDING',
  `attempts` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `leaseUntil` DATETIME(3) NULL,
  `claimToken` CHAR(36) NULL,
  `nextAttemptAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `sentAt` DATETIME(3) NULL,
  `statusCode` SMALLINT UNSIGNED NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `push_deliveries_subscriptionId_reminderOn_key` (`subscriptionId`, `reminderOn`),
  INDEX `push_deliveries_reminderOn_status_nextAttemptAt_idx` (`reminderOn`, `status`, `nextAttemptAt`),
  CONSTRAINT `push_deliveries_subscriptionId_fkey` FOREIGN KEY (`subscriptionId`) REFERENCES `push_subscriptions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
