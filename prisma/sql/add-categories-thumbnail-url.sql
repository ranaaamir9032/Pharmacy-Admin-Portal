-- Backend expects thumbnail_url on categories (image URL).

ALTER TABLE categories ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
