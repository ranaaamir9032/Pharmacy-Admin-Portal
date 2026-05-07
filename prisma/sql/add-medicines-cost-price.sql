-- Backend expects cost_price on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS cost_price DOUBLE PRECISION;

-- If you had camelCase "costPrice":
-- ALTER TABLE medicines RENAME COLUMN "costPrice" TO cost_price;
