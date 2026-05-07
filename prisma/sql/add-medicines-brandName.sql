-- Backend expects column "brandName" on medicines (camelCase / quoted in PostgreSQL).
-- Run against the database used by pharmacy-backend.

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS "brandName" TEXT;

-- If you previously had a lowercase "brand" column from an older schema, copy it once:
-- UPDATE medicines SET "brandName" = brand WHERE "brandName" IS NULL AND brand IS NOT NULL;
