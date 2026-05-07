-- Backend expects images (JSON array of URLs, etc.) on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS images JSONB;
