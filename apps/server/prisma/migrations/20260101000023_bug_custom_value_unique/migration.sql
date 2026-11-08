-- M3 Wave B task 12: reject duplicate multi-select rows at the database level.
-- Corrective migration: migration 22 created BugCustomValue without this constraint.
-- Single-valued rows keep optionId NULL, and MySQL treats NULLs as distinct in a
-- unique index, so their one-row-per-(bug, field) rule stays repository-enforced.
ALTER TABLE `BugCustomValue` ADD CONSTRAINT `BugCustomValue_bugId_fieldId_optionId_key` UNIQUE (`bugId`, `fieldId`, `optionId`);
