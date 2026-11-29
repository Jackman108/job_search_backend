# sj-vacancies

SuperJob vacancy list (own contour — not HH `vacancies`).

## Public API

- `register(app)` — mount routes
- `listSjVacanciesForUser(userId)`

## Tables

`sj_vacancies` (migration `010`) — PK `(user_id, id)` TEXT.

## Env

None for list. SERP/apply: `SUPERJOB_TOKEN` / `SUPERJOB_RESUME_ID` on `sj-jobs`.

## Routes

| Method | Path | Notes |
|--------|------|-------|
| GET | `/sj/vacancies` | 200 `[]` when empty |

## Security

JWT + `req.userId` scope. No cross-user reads.
