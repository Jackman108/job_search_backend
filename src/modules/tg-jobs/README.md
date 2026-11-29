# tg-jobs

Queue Telegram channel ingest as a file-backed job (same SoT as `hh-jobs`).

## Public API

- `register(app)` — mount routes
- `enqueueTgIngestJob(userId)`

## Tables

None for jobs (`.hh-jobs` files). Messages: `tg_source` / `tg_message` via ingest.

## Env

| Var | Role |
|-----|------|
| `TG_BOT_TOKEN` | required when the worker runs `tgIngest` |

## Routes

| Method | Path | Auth |
|--------|------|------|
| POST | `/tg/start-ingest` | yes → **202** `{ jobId }` |

Poll status: existing `GET /jobs/:jobId`.

## Security

- JWT required; jobs scoped by `userId`.
- Single-flight: supersedes older `tgIngest` for the same user.
