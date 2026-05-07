-- Backend expects tags (JSON array of strings) on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS tags JSONB;
