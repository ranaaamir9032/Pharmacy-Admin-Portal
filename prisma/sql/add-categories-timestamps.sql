-- Aligns with Prisma DateTime @db (PostgreSQL TIMESTAMP(3)).
-- Run on the database used by pharmacy-backend.

ALTER TABLE "categories"
  ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- If the table was created with camelCase columns instead, rename once:
-- ALTER TABLE "categories" RENAME COLUMN "createdAt" TO created_at;
-- ALTER TABLE "categories" RENAME COLUMN "updatedAt" TO updated_at;
