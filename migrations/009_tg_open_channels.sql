-- Open-channel crawl: contacts + post time (7d window filter in worker)
ALTER TABLE tg_message
    ADD COLUMN IF NOT EXISTS contact_email TEXT,
    ADD COLUMN IF NOT EXISTS contact_phone TEXT,
    ADD COLUMN IF NOT EXISTS posted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_tg_message_posted
    ON tg_message (posted_at DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_tg_message_email
    ON tg_message (contact_email)
    WHERE contact_email IS NOT NULL;
