-- Backend expects medicines.status (e.g. active | draft | archived — align with pharmacy-backend enums if any).

ALTER TABLE medicines
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';
