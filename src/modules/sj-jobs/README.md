# sj-jobs

SuperJob worker enqueue (SERP + apply) — contour twin of `hh-jobs`.

## Public API

- `register(app)` — mount routes
- `enqueueSjSerpJob(payload)`
- `enqueueSjApplyJob(payload)`

## Tables

None for jobs (`.hh-jobs` files). Rows: `sj_vacancies` / `sj_feedbacks`.

## Env

| Var | Role |
|-----|------|
| `SUPERJOB_TOKEN` | API app id (`X-Api-App-Id`) — required for SERP/apply |
| `SUPERJOB_RESUME_ID` | resume id for apply |

## Routes

| Method | Path | Notes |
|--------|------|-------|
| POST | `/sj/serp` | body `{ keyword, count?, page? }` → 202 + jobId (`sjSerp`) |
| POST | `/sj/apply` | body `{ vacancyUrl, message? }` → 202 + jobId (`sjApply`) |

Poll: `GET /jobs/:jobId`.

## Security

JWT required. Tokens only from env; never in job files.
