-- Backend expects availability_status on medicines (align values with pharmacy-backend if enum).

ALTER TABLE medicines
  ADD COLUMN IF NOT EXISTS availability_status TEXT NOT NULL DEFAULT 'in_stock';
