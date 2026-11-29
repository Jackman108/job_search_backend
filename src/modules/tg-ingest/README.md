# tg-ingest

Read-only TG channel inbox (P0). Poll/normalize lives in `@market-hunter/tg-ingest`.

## Public API

- `register(app)` — mount routes
- `listTgInbox(limit?)`
- types: `TgInboxRow`

## Tables

- `tg_source`, `tg_message` (migration `007_tg_ingest.sql`)

## Env

None for list API. Poll CLI: `TG_BOT_TOKEN` (see package README).

## Routes

| Method | Path           | Auth            |
| ------ | -------------- | --------------- |
| GET    | `/tg/messages` | yes (`?limit=`) |

## Security

- JWT required (`req.userId`). Shared channel feed (no per-user rows yet).
- Empty → `200 []`. Missing tables → 500 until `yarn migrate`.
