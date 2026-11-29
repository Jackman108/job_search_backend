# @market-hunter/tg-ingest

P0 Telegram channel ingest (read-only). Bot API `getUpdates` → `tg_source` / `tg_message`.

```bash
# after yarn migrate (007_tg_ingest.sql)
TG_BOT_TOKEN=… yarn tg-ingest
```

Normalize helpers: `normalizeTgText` / `extractUrls`. Apply path is P1+ (see `docs/TG-CHANNELS-APPLY.md`).
