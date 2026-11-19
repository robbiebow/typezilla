-- User.locale: the user's preferred locale for UI strings and mail.
ALTER TABLE `User` ADD COLUMN `locale` VARCHAR(191) NOT NULL DEFAULT 'en';
