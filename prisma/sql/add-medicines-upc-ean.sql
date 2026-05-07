-- Backend expects upc_ean on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS upc_ean TEXT;
