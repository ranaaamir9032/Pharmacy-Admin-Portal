-- Backend expects requires_prescription on medicines.
-- Run against the database used by pharmacy-backend.

ALTER TABLE medicines
  ADD COLUMN IF NOT EXISTS requires_prescription BOOLEAN NOT NULL DEFAULT false;
