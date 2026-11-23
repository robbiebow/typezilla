-- pv3 M3 task 45: time values must round-trip their exact Bugzilla
-- representation ('0.00' stays '0.00', '2.50' stays '2.50'). A Prisma Decimal
-- read normalizes the scale (2.50 -> '2.5', 0.00 -> '0'), which the time-tracking
-- spec (stored form, activity oldValue, importer verbatim principle) forbids.
-- Store the canonical two-decimal string of the decimal(7,2) value instead.
-- DECIMAL(7,2) -> VARCHAR(8) is lossless: every decimal(7,2) value fits in eight
-- characters ('99999.99' / '-9999.99'), and MySQL renders the column's scale
-- (0 -> '0.00') during the conversion.

-- AlterTable
ALTER TABLE `Bug`
    MODIFY COLUMN `estimatedTime` VARCHAR(8) NULL,
    MODIFY COLUMN `remainingTime` VARCHAR(8) NULL;

-- AlterTable
ALTER TABLE `BugComment`
    MODIFY COLUMN `workTime` VARCHAR(8) NULL;
