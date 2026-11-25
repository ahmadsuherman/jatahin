CREATE TABLE `saving_goals` (
  `id` VARCHAR(30) NOT NULL,
  `userId` VARCHAR(30) NOT NULL,
  `requestKey` VARCHAR(36) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `targetAmount` INTEGER NOT NULL,
  `initialAmount` INTEGER NOT NULL DEFAULT 0,
  `startsOn` DATE NOT NULL,
  `targetOn` DATE NOT NULL,
  `achievedAt` DATETIME(3) NULL,
  `archivedAt` DATETIME(3) NULL,
  `version` INTEGER NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `saving_goals_userId_requestKey_key` (`userId`, `requestKey`),
  INDEX `saving_goals_userId_archivedAt_targetOn_idx` (`userId`, `archivedAt`, `targetOn`),
  CONSTRAINT `saving_goals_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `saving_deposits` (
  `id` VARCHAR(30) NOT NULL,
  `goalId` VARCHAR(30) NOT NULL,
  `requestKey` VARCHAR(36) NOT NULL,
  `savedOn` DATE NOT NULL,
  `amount` INTEGER NOT NULL,
  `note` VARCHAR(200) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE INDEX `saving_deposits_goalId_requestKey_key` (`goalId`, `requestKey`),
  INDEX `saving_deposits_goalId_savedOn_idx` (`goalId`, `savedOn`),
  CONSTRAINT `saving_deposits_goalId_fkey` FOREIGN KEY (`goalId`) REFERENCES `saving_goals` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
