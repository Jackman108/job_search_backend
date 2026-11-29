# tg-outreach

TG outreach 2B phase 1: email drafts from `tg_message.contact_email` → approve → send (`log`|`mailto`). SMTP / TG DM later.

## Public API

- `register(app)` — mount routes
- `buildOutreachDraftText` — subject/body helper

## Tables

`tg_outreach` (migration `013_tg_outreach.sql`).

## Env

| Var | Default | Role |
|-----|---------|------|
| `TG_OUTREACH_SEND_MODE` | `log` | `log` marks sent; `mailto` returns URL; `smtp` rejected until wired |

## Routes

| Method | Path | Notes |
|--------|------|-------|
| GET | `/tg/outreach` | list drafts (`?status=&limit=`) |
| POST | `/tg/outreach/drafts` | body `{ messageIds?, limit? }` |
| POST | `/tg/outreach/drafts/:id/approve` | draft → approved |
| POST | `/tg/outreach/drafts/:id/send` | approved → sent |

## Security

- JWT required; rows scoped by `user_id`.
- No auto TG DM; no SMTP secrets in git.
- Human approve required before send.
