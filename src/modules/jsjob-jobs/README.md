# jsjob-jobs

JS Job contour queue (`jsjobSerp` / `jsjobApply` / feedback refresh).

## Public API

- `register(app)` — mount routes
- `enqueueJsJobSerp` / `enqueueJsJobApply` / feedback refresh enqueue (via controllers)

## Tables

None for jobs (`.hh-jobs` files). Vacancies/feedback: `jsjob_vacancies` / `jsjob_feedbacks`.

## Live default (OPEN-WORK #31)

- SERP: public TG `t.me/s/jsjobru` (env `JSJOB_CHANNEL`) → `jsjob_vacancies`
- Apply: `JSJOB_APPLY_MODE=open` deep-link (no candidate API on jsjob.ru)
- SoT: `docs/JSJOB-APPLY.md`

## Env

| Var | Default | Role |
|-----|---------|------|
| `JSJOB_CHANNEL` | `jsjobru` | TG channel for SERP |
| `JSJOB_SERP_MODE` | `channel` | `channel` \| `url` \| `harness` |
| `JSJOB_SERP_URL` | — | JSON feed when mode=url |
| `JSJOB_APPLY_MODE` | `open` | `open` \| `harness` |

## Routes

| Method | Path |
|--------|------|
| POST | `/jsjob/serp` |
| POST | `/jsjob/apply` |
| POST | `/jsjob/feedback/refresh` |

## Security

- JWT required; jobs scoped by `userId`.
- No passwords on job files; channel scrape needs no token.
