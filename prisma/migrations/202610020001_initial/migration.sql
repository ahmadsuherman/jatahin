-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(30) NOT NULL,
    `googleSubject` VARCHAR(255) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `name` VARCHAR(120) NULL,
    `image` TEXT NULL,
    `paydayDay` TINYINT UNSIGNED NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_googleSubject_key`(`googleSubject`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cycles` (
    `id` VARCHAR(30) NOT NULL,
    `userId` VARCHAR(30) NOT NULL,
    `requestKey` VARCHAR(36) NOT NULL,
    `startsOn` DATE NOT NULL,
    `endsOn` DATE NOT NULL,
    `depositAmount` INTEGER NOT NULL,
    `paydaySnapshot` TINYINT UNSIGNED NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `cycles_userId_endsOn_idx`(`userId`, `endsOn`),
    UNIQUE INDEX `cycles_userId_requestKey_key`(`userId`, `requestKey`),
    UNIQUE INDEX `cycles_userId_startsOn_key`(`userId`, `startsOn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `plan_templates` (
    `id` VARCHAR(30) NOT NULL,
    `userId` VARCHAR(30) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `plannedAmount` INTEGER NOT NULL,
    `activeDaysMask` TINYINT UNSIGNED NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `archivedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `plan_templates_userId_archivedAt_sortOrder_idx`(`userId`, `archivedAt`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_targets` (
    `id` VARCHAR(30) NOT NULL,
    `cycleId` VARCHAR(30) NOT NULL,
    `templateId` VARCHAR(30) NOT NULL,
    `targetOn` DATE NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `plannedAmount` INTEGER NOT NULL,
    `actualAmount` INTEGER NULL,
    `paidAt` DATETIME(3) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `version` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `daily_targets_cycleId_targetOn_sortOrder_idx`(`cycleId`, `targetOn`, `sortOrder`),
    INDEX `daily_targets_cycleId_paidAt_targetOn_idx`(`cycleId`, `paidAt`, `targetOn`),
    UNIQUE INDEX `daily_targets_cycleId_templateId_targetOn_key`(`cycleId`, `templateId`, `targetOn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `extra_expenses` (
    `id` VARCHAR(30) NOT NULL,
    `cycleId` VARCHAR(30) NOT NULL,
    `requestKey` VARCHAR(36) NOT NULL,
    `spentOn` DATE NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `amount` INTEGER NOT NULL,
    `note` VARCHAR(500) NULL,
    `version` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `extra_expenses_cycleId_spentOn_createdAt_idx`(`cycleId`, `spentOn`, `createdAt`),
    UNIQUE INDEX `extra_expenses_cycleId_requestKey_key`(`cycleId`, `requestKey`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `cycles` ADD CONSTRAINT `cycles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `plan_templates` ADD CONSTRAINT `plan_templates_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_targets` ADD CONSTRAINT `daily_targets_cycleId_fkey` FOREIGN KEY (`cycleId`) REFERENCES `cycles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_targets` ADD CONSTRAINT `daily_targets_templateId_fkey` FOREIGN KEY (`templateId`) REFERENCES `plan_templates`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `extra_expenses` ADD CONSTRAINT `extra_expenses_cycleId_fkey` FOREIGN KEY (`cycleId`) REFERENCES `cycles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE `users` ADD CONSTRAINT `users_payday_check`
  CHECK (`paydayDay` IS NULL OR `paydayDay` BETWEEN 1 AND 31);
ALTER TABLE `cycles` ADD CONSTRAINT `cycles_amount_check` CHECK (`depositAmount` > 0),
  ADD CONSTRAINT `cycles_dates_check` CHECK (`endsOn` > `startsOn` AND DATEDIFF(`endsOn`, `startsOn`) <= 62),
  ADD CONSTRAINT `cycles_payday_check` CHECK (`paydaySnapshot` BETWEEN 1 AND 31);
ALTER TABLE `plan_templates` ADD CONSTRAINT `templates_amount_check` CHECK (`plannedAmount` >= 0),
  ADD CONSTRAINT `templates_days_check` CHECK (`activeDaysMask` BETWEEN 1 AND 127),
  ADD CONSTRAINT `templates_order_check` CHECK (`sortOrder` >= 0);
ALTER TABLE `daily_targets` ADD CONSTRAINT `targets_amount_check`
  CHECK (`plannedAmount` >= 0 AND (`actualAmount` IS NULL OR `actualAmount` >= 0)),
  ADD CONSTRAINT `targets_payment_check` CHECK (
    (`paidAt` IS NULL AND `actualAmount` IS NULL) OR
    (`paidAt` IS NOT NULL AND `actualAmount` IS NOT NULL)
  ),
  ADD CONSTRAINT `targets_version_check` CHECK (`version` >= 0 AND `sortOrder` >= 0);
ALTER TABLE `extra_expenses` ADD CONSTRAINT `extras_amount_check` CHECK (`amount` > 0),
  ADD CONSTRAINT `extras_version_check` CHECK (`version` >= 0);
