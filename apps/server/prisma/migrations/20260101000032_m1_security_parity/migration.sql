-- M1 security parity: Bugzilla bug groups, user account-security fields,
-- lockout, single-use email-change/password-reset tokens, MFA data model,
-- group MFA-required flag, API-key description/revoked, attachment
-- description/isPrivate/isPatch and minimal system parameter persistence.

-- CreateTable (Bugzilla bug_group_map; snake_case columns match the importer shape)
CREATE TABLE `BugGroup` (
    `bug_id` INTEGER NOT NULL,
    `group_id` INTEGER NOT NULL,

    PRIMARY KEY (`bug_id`, `group_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BugGroup` ADD CONSTRAINT `BugGroup_bug_id_fkey` FOREIGN KEY (`bug_id`) REFERENCES `Bug`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `BugGroup` ADD CONSTRAINT `BugGroup_group_id_fkey` FOREIGN KEY (`group_id`) REFERENCES `Group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable (bug-group reporter/CC accessibility and group MFA policy)
ALTER TABLE `Group`
    ADD COLUMN `reporter_accessible` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `cc_accessible` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `requireMfa` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable (account security: real name, disabled text, lockout, MFA secrets)
ALTER TABLE `User`
    ADD COLUMN `realName` VARCHAR(191) NULL,
    ADD COLUMN `disabledText` TEXT NULL,
    ADD COLUMN `loginFailureCount` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `lockedUntil` DATETIME(3) NULL,
    ADD COLUMN `mfaPendingSecret` VARCHAR(64) NULL,
    ADD COLUMN `mfaSecret` VARCHAR(64) NULL;

-- AlterTable (Bugzilla 5.2 API-key description and revoked flag)
ALTER TABLE `ApiKey`
    ADD COLUMN `description` VARCHAR(255) NULL,
    ADD COLUMN `revoked` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable (attachment description, insider privacy and patch flag)
ALTER TABLE `Attachment`
    ADD COLUMN `description` VARCHAR(255) NOT NULL DEFAULT '',
    ADD COLUMN `isPrivate` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `isPatch` BOOLEAN NOT NULL DEFAULT false;

-- CreateTable (single-use email change confirmation token)
CREATE TABLE `EmailChangeToken` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `token` VARCHAR(64) NOT NULL,
    `userId` INTEGER NOT NULL,
    `newEmail` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `usedAt` DATETIME(3) NULL,

    UNIQUE INDEX `EmailChangeToken_token_key`(`token`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `EmailChangeToken` ADD CONSTRAINT `EmailChangeToken_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable (single-use forgotten-password reset token)
CREATE TABLE `PasswordResetToken` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `token` VARCHAR(64) NOT NULL,
    `userId` INTEGER NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `usedAt` DATETIME(3) NULL,

    UNIQUE INDEX `PasswordResetToken_token_key`(`token`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `PasswordResetToken` ADD CONSTRAINT `PasswordResetToken_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable (single-use login MFA challenge)
CREATE TABLE `MfaChallenge` (
    `token` VARCHAR(64) NOT NULL,
    `userId` INTEGER NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `usedAt` DATETIME(3) NULL,

    PRIMARY KEY (`token`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `MfaChallenge` ADD CONSTRAINT `MfaChallenge_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable (hashed single-use MFA recovery codes)
CREATE TABLE `MfaRecoveryCode` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `codeHash` VARCHAR(191) NOT NULL,
    `usedAt` DATETIME(3) NULL,

    INDEX `MfaRecoveryCode_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `MfaRecoveryCode` ADD CONSTRAINT `MfaRecoveryCode_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable (minimal system parameter persistence)
CREATE TABLE `SystemParameter` (
    `name` VARCHAR(64) NOT NULL,
    `value` TEXT NOT NULL,

    PRIMARY KEY (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
