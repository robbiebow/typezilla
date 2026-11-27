-- M4 importer: Bugzilla setting_value rows (legal values per definition, ordered).
CREATE TABLE `SettingValue` (
    `name` VARCHAR(64) NOT NULL,
    `value` VARCHAR(255) NOT NULL,
    `sortindex` SMALLINT NOT NULL,

    PRIMARY KEY (`name`, `value`),
    UNIQUE KEY `SettingValue_name_sortindex_key` (`name`, `sortindex`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
