-- Per-user board opt-in (hh | jsjob). Env TG_APPLY_BOARDS remains server ceiling.
ALTER TABLE profiles
    ADD COLUMN IF NOT EXISTS board_flags JSONB NOT NULL DEFAULT '{"hh":true,"jsjob":false}'::jsonb;

COMMENT ON COLUMN profiles.board_flags IS 'Opt-in boards: hh, jsjob (sj/avito reserved later)';
