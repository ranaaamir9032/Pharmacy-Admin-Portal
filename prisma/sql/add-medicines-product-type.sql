-- Backend expects product_type on medicines.

ALTER TABLE medicines
  ADD COLUMN IF NOT EXISTS product_type TEXT NOT NULL DEFAULT 'medicine';
