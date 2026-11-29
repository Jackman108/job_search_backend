# tg-jobs

Queue Telegram ingest + multi-site apply (P2 adapters).

## Public API

- `register(app)` — mount routes
- `enqueueTgIngestJob(userId)`
- Site adapters: `hh` | `superjob` | `avito` | `jsjob` (`detect` → `apply`)

## Tables

None for jobs (`.hh-jobs` files). Messages: `tg_source` / `tg_message` (`primary_url`, `target_site` via migration `008`).

## Env

| Var | Role |
|-----|------|
| `TG_BOT_TOKEN` | ingest worker |
| `TG_APPLY_BOARDS` | comma list, default `hh,superjob,avito,jsjob` |
| `SUPERJOB_TOKEN` | SuperJob API app id (`X-Api-App-Id`) |
| `SUPERJOB_RESUME_ID` | resume id for `send_cv_on_vacancy` |
| `AVITO_APPLY_MODE` | `open` = complete with manual_required; else partner-only error |

## Routes

| Method | Path | Notes |
|--------|------|-------|
| POST | `/tg/start-ingest` | 202 + jobId |
| POST | `/tg/apply` | body: `tgMessageId` and/or `vacancyUrl` / `hhVacancyUrl` → adapter |
| POST | `/tg/refresh-feedback` | HH getFeedback |

Poll: `GET /jobs/:jobId` (kinds include `tgSiteApply`).

## Security

- JWT required; jobs scoped by `userId`.
- Board opt-in via `TG_APPLY_BOARDS`.
- HH passwords never on job files (S2); SuperJob token only from env.
- Single-flight supersedes older `tgIngest` / `tgSiteApply` / `sendFeedback` per user.
