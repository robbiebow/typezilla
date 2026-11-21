-- M2.1: Bugzilla 5.2 fielddefs.value_field_id references fielddefs(id), not an option.
--
-- 5.2 schema (Bugzilla/DB/Schema.pm fielddefs):
--   visibility_field_id => INT3 REFERENCES fielddefs(id)
--   value_field_id      => INT3 REFERENCES fielddefs(id)
-- and Bugzilla::Field::_check_value_field_id names a FIELD, requires it to be a select
-- field, and rejects self-control. M2 modelled the column as an option of the
-- controlling field, so the FK pointed at CustomFieldOption(id).

-- 1. Store the controller options that show a controlled field (fielddefs_visibility_values).
CREATE TABLE `CustomFieldVisibilityValue` (
    `fieldId` INTEGER NOT NULL,
    `optionId` INTEGER NOT NULL,

    PRIMARY KEY (`fieldId`, `optionId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Carry existing M2 rows over so a set value_field_id keeps controlling visibility:
--    the option it named becomes this field's single visibility value.
INSERT INTO `CustomFieldVisibilityValue` (`fieldId`, `optionId`)
SELECT `id`, `valueFieldId` FROM `CustomField` WHERE `valueFieldId` IS NOT NULL;

-- 3. Column values now name field definitions. The M2 option ids are not field ids;
--    mapping them would silently bind a field to an unrelated definition, so clear them.
--    Visibility control itself is preserved by step 2.
UPDATE `CustomField` SET `valueFieldId` = NULL WHERE `valueFieldId` IS NOT NULL;

-- 4. Move the FK from CustomFieldOption(id) to CustomField(id).
ALTER TABLE `CustomField` DROP FOREIGN KEY `CustomField_valueFieldId_fkey`;
ALTER TABLE `CustomField` ADD CONSTRAINT `CustomField_valueFieldId_fkey` FOREIGN KEY (`valueFieldId`) REFERENCES `CustomField`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomFieldVisibilityValue` ADD CONSTRAINT `CustomFieldVisibilityValue_fieldId_fkey` FOREIGN KEY (`fieldId`) REFERENCES `CustomField`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomFieldVisibilityValue` ADD CONSTRAINT `CustomFieldVisibilityValue_optionId_fkey` FOREIGN KEY (`optionId`) REFERENCES `CustomFieldOption`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
