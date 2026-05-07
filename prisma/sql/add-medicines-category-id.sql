-- Backend expects category_id (FK to categories.id). Run on pharmacy-backend DB.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS category_id TEXT;

-- Optional: enforce FK after backfilling (skip if categories table name differs)
-- ALTER TABLE medicines DROP CONSTRAINT IF EXISTS medicines_category_id_fkey;
-- ALTER TABLE medicines
--   ADD CONSTRAINT medicines_category_id_fkey
--   FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS medicines_category_id_idx ON medicines (category_id);

-- If you had a camelCase column from an older Prisma push, migrate once:
-- ALTER TABLE medicines RENAME COLUMN "categoryId" TO category_id;
