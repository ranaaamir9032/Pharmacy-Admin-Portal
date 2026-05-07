-- Backend expects display_type on categories (adjust default to match pharmacy-backend enum if needed).

ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS display_type TEXT NOT NULL DEFAULT 'default';
