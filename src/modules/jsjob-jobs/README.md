# jsjob-jobs

## Public API

- `register(app)`
- `enqueueJsJobSerpJob` / `enqueueJsJobApplyJob`

## Tables

Writes via worker → `jsjob_vacancies`.

## Env

- `JSJOB_SERP_URL` — optional JSON feed; else harness rows

## Routes

| Method | Path           |
| ------ | -------------- |
| POST   | `/jsjob/serp`  |
| POST   | `/jsjob/apply` |

## Security

JWT + userId.
