# sj-feedback

SuperJob feedback list (own contour — not HH `feedbacks`).

## Public API

- `register(app)` — mount routes
- `listSjFeedbacksForUser(userId)`

## Tables

`sj_feedbacks` (migration `010`) — PK `(user_id, id)` TEXT; `vacancy_id` → `sj_vacancies.id`.

## Env

None for list.

## Routes

| Method | Path | Notes |
|--------|------|-------|
| GET | `/sj/feedback` | 200 `[]` when empty |

## Security

JWT + `req.userId` scope.
