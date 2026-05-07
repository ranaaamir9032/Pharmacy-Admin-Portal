-- Backend expects product_url on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS product_url TEXT;
