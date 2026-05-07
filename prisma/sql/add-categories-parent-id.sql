-- Backend expects parent_id on categories (self-relation, nullable).

ALTER TABLE categories ADD COLUMN IF NOT EXISTS parent_id TEXT;

CREATE INDEX IF NOT EXISTS categories_parent_id_idx ON categories (parent_id);

-- Optional FK (run after column exists; skip if Prisma migrate will add it):
-- ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_parent_id_fkey;
-- ALTER TABLE categories
--   ADD CONSTRAINT categories_parent_id_fkey
--   FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- If you had camelCase "parentId":
-- ALTER TABLE categories RENAME COLUMN "parentId" TO parent_id;
