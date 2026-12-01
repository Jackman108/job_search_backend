# tg-outreach

TG outreach 2B: email drafts from `tg_message.contact_email` → approve → send (`log`|`mailto`|`smtp`). TG DM later (opt-in only).

## Public API

- `register(app)` — mount routes
- `buildOutreachDraftText` — subject/body helper
- `readSmtpConfig` / `sendSmtpMail` — SMTP helpers

## Tables

`tg_outreach` (migration `013_tg_outreach.sql`).

## Env

| Var | Default | Role |
|-----|---------|------|
| `TG_OUTREACH_SEND_MODE` | `log` | `log` · `mailto` · `smtp` |
| `SMTP_HOST` | — | required for smtp |
| `SMTP_PORT` | `587` | |
| `SMTP_SECURE` | `false` | `true` or port `465` |
| `SMTP_USER` / `SMTP_PASS` | — | auth |
| `SMTP_FROM` | `SMTP_USER` | From: header |

## Routes

| Method | Path | Notes |
|--------|------|-------|
| GET | `/tg/outreach` | list drafts (`?status=&limit=`) |
| POST | `/tg/outreach/drafts` | body `{ messageIds?, limit? }` |
| POST | `/tg/outreach/drafts/:id/approve` | draft → approved |
| POST | `/tg/outreach/drafts/:id/send` | approved → sent (or `failed` on SMTP error) |

## Security

- JWT required; rows scoped by `user_id`.
- No auto TG DM; SMTP secrets only in env (never git).
- Human approve required before send.
