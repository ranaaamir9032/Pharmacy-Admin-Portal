-- Backend expects page_title on medicines (SEO).

ALTER TABLE medicines ADD COLUMN IF NOT EXISTS page_title TEXT;
