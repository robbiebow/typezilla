-- pv3 M3 task 47: native Markdown comments. `isMarkdown` defaults to false so
-- every existing row keeps its plain-text presentation; the flag is author-only
-- metadata and never changes how the comment text is stored.

-- AlterTable
ALTER TABLE `BugComment`
    ADD COLUMN `isMarkdown` BOOLEAN NOT NULL DEFAULT false;
