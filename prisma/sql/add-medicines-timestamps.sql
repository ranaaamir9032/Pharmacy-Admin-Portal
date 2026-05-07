-- Backend expects snake_case timestamps on medicines.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE medicines ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- If Prisma previously created camelCase columns, run once instead of the ADD above:
-- ALTER TABLE medicines RENAME COLUMN "createdAt" TO created_at;
-- ALTER TABLE medicines RENAME COLUMN "updatedAt" TO updated_at;
