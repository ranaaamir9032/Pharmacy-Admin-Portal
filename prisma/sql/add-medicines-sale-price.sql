-- Backend expects sale_price on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS sale_price DOUBLE PRECISION;

-- Backfill from price when null (optional):
-- UPDATE medicines SET sale_price = price WHERE sale_price IS NULL AND price IS NOT NULL;
