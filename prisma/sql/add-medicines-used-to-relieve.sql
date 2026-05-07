-- Backend expects used_to_relieve (JSON array of strings) on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS used_to_relieve JSONB;
