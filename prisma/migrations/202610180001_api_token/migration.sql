ALTER TABLE `users`
  ADD COLUMN `apiTokenHash` CHAR(64) NULL,
  ADD COLUMN `apiTokenPrefix` VARCHAR(16) NULL,
  ADD COLUMN `apiTokenCreatedAt` DATETIME(3) NULL;
CREATE UNIQUE INDEX `users_apiTokenHash_key` ON `users` (`apiTokenHash`);
