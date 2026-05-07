-- Backend auth expects users.full_name (Prisma field fullName @map("full_name")).

ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name TEXT;

-- Optional: copy legacy name into full_name once
-- UPDATE users SET full_name = name WHERE full_name IS NULL AND name IS NOT NULL;
