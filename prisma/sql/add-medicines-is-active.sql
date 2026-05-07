-- Backend DB fix: Prisma expects column "is_active" on medicines (see Medicine.isActive @map).
-- Run in Supabase SQL editor (or psql) against the SAME database as pharmacy-backend.

ALTER TABLE medicines
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
