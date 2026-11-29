# tg-jobs

Telegram ingest queue + **HH-from-TG** apply. Other boards own their contours (`sj-jobs`, …).

## Public API

- `register(app)` — mount routes
- `enqueueTgIngestJob(userId)`
- HH adapter via `POST /tg/apply` (deep-link)

## Tables

None for jobs (`.hh-jobs` files). Messages: `tg_source` / `tg_message`.

## Env

| Var | Role |
|-----|------|
| `TG_BOT_TOKEN` | legacy bot poll (optional) |
| `TG_CHANNELS_SEED` / `TG_LOOKBACK_DAYS` | open-channel ingest |
| `TG_APPLY_BOARDS` | allowlist for TG apply; **default `hh`** |

`SUPERJOB_*` / Avito tokens belong to site modules, not TG.

## Routes

| Method | Path | Notes |
|--------|------|-------|
| POST | `/tg/start-ingest` | 202 + jobId |
| POST | `/tg/apply` | HH vacancy from TG message/URL |
| POST | `/tg/refresh-feedback` | HH getFeedback |

Non-HH apply via this route returns `BOARD_USE_SITE_CONTOUR` (deprecated).

## Security

- JWT required; jobs scoped by `userId`.
- HH passwords never on job files (S2).
