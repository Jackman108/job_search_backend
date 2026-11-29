-- TG outreach 2B phase 1: email drafts (approve → send log/mailto; SMTP later).
CREATE TABLE IF NOT EXISTS tg_outreach (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    tg_message_id BIGINT NOT NULL REFERENCES tg_message (id) ON DELETE CASCADE,
    to_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'approved', 'sent', 'failed', 'cancelled')),
    send_mode TEXT
        CHECK (send_mode IS NULL OR send_mode IN ('log', 'mailto', 'smtp')),
    error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sent_at TIMESTAMPTZ,
    UNIQUE (user_id, tg_message_id, to_email)
);

CREATE INDEX IF NOT EXISTS idx_tg_outreach_user_status
    ON tg_outreach (user_id, status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_tg_outreach_message
    ON tg_outreach (tg_message_id);
