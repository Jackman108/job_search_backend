-- TG P2: primary board URL + target site (hh|superjob|avito|jsjob)
ALTER TABLE tg_message
    ADD COLUMN IF NOT EXISTS primary_url TEXT,
    ADD COLUMN IF NOT EXISTS target_site TEXT;

CREATE INDEX IF NOT EXISTS idx_tg_message_target_site
    ON tg_message (target_site)
    WHERE target_site IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_tg_message_primary_url
    ON tg_message (primary_url)
    WHERE primary_url IS NOT NULL;

-- Backfill from existing HH column
UPDATE tg_message
SET
    primary_url = COALESCE(primary_url, hh_vacancy_url),
    target_site = COALESCE(target_site, CASE WHEN hh_vacancy_url IS NOT NULL THEN 'hh' END)
WHERE hh_vacancy_url IS NOT NULL;
