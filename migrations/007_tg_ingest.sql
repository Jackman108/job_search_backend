-- TG ingest P0: channel sources + raw/normalized messages (no apply yet).
CREATE TABLE IF NOT EXISTS tg_source (
    id SERIAL PRIMARY KEY,
    channel_username TEXT UNIQUE,
    channel_id BIGINT UNIQUE,
    invite_link TEXT,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT tg_source_identity_chk CHECK (
        channel_username IS NOT NULL OR channel_id IS NOT NULL
    )
);

CREATE TABLE IF NOT EXISTS tg_message (
    id BIGSERIAL PRIMARY KEY,
    source_id INT NOT NULL REFERENCES tg_source (id) ON DELETE CASCADE,
    message_id BIGINT NOT NULL,
    text TEXT,
    title TEXT,
    company TEXT,
    urls TEXT[] NOT NULL DEFAULT '{}',
    hh_vacancy_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (source_id, message_id)
);

CREATE INDEX IF NOT EXISTS idx_tg_message_hh_url
    ON tg_message (hh_vacancy_url)
    WHERE hh_vacancy_url IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_tg_message_ingested
    ON tg_message (ingested_at DESC);
