-- Backend expects meta_description on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS meta_description TEXT;
