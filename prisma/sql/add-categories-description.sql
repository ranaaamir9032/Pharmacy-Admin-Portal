-- Backend expects description on categories.

ALTER TABLE categories ADD COLUMN IF NOT EXISTS description TEXT;
