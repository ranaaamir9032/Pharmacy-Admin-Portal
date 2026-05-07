-- Backend expects expected_effect on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS expected_effect TEXT;
