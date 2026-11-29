# avito-jobs

## Public API

- `register(app)`
- `enqueueAvitoSerpJob` / `enqueueAvitoApplyJob`

## Tables

Writes via worker → `avito_vacancies` (avito-vacancies module).

## Env

- `AVITO_SERP_URL` — optional JSON feed; else harness rows
- `AVITO_APPLY_MODE=open` — manual apply complete

## Routes

| Method | Path           |
| ------ | -------------- |
| POST   | `/avito/serp`  |
| POST   | `/avito/apply` |

## Security

JWT + userId.
