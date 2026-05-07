-- Backend expects meta_keywords on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS meta_keywords TEXT;
