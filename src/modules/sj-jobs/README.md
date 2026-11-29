# sj-jobs

SuperJob worker enqueue (contour twin of `hh-jobs` / `tg-jobs`).

## Public API

- `register(app)` — shell (no routes until SERP/apply)

## Tables

None for jobs (`.hh-jobs` files). Vacancy/feedback rows: `sj_vacancies` / `sj_feedbacks`.

## Env

| Var | Role |
|-----|------|
| `SUPERJOB_TOKEN` | API app id (`X-Api-App-Id`) — used when `sjApply` / SERP land |
| `SUPERJOB_RESUME_ID` | resume id for apply |

## Routes

None yet. Planned: start SERP / apply → 202 + jobId (`sjSerp`, `sjApply`).

## Security

JWT required on future mutating routes. Tokens only from env; never in job files.
