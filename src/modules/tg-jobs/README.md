# tg-jobs

Telegram ingest queue + **HH-from-TG** apply only.

## Public API

- `register(app)` — mount routes
- `enqueueTgIngestJob(userId)`
- HH via `POST /tg/apply` (deep-link)

## Tables

None for jobs (`.hh-jobs` files). Messages: `tg_source` / `tg_message`.

## Env

| Var | Role |
|-----|------|
| `TG_BOT_TOKEN` | legacy bot poll (optional) |
| `TG_CHANNELS_SEED` / `TG_LOOKBACK_DAYS` | open-channel ingest |
| `TG_APPLY_BOARDS` | server ceiling; **HH-only** (other tokens ignored) |

## Routes

| Method | Path | Notes |
|--------|------|-------|
| POST | `/tg/start-ingest` | 202 + jobId |
| POST | `/tg/apply` | HH vacancy from TG message/URL |
| POST | `/tg/refresh-feedback` | HH getFeedback |

Non-HH URLs → `TG_APPLY_HH_ONLY`. Multi-site `tgSiteApply` rolled back.

## Security

- JWT required; jobs scoped by `userId`.
- HH passwords never on job files (S2).
