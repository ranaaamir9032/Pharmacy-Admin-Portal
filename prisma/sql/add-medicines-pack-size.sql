-- Backend expects pack_size on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS pack_size TEXT;

-- If you had camelCase "packSize":
-- ALTER TABLE medicines RENAME COLUMN "packSize" TO pack_size;
