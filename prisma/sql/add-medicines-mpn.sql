-- Backend expects mpn (manufacturer part number) on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS mpn TEXT;
