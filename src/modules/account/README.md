# account

L1 subject-access export and full account erase (BY 99-Z). Backend orchestrates orphan SQL + job files, then `DELETE FROM users` (Prisma cascades auth-owned rows).

## Public API

- `register(app)` — mount account routes
- `exportAccount(userId)` — JSON pack without passwords/tokens
- `deleteAccount(userId)` — cancel jobs, wipe orphan tables, delete user

## Tables

- Reads/writes many user-scoped tables; erase covers orphan board tables plus Prisma-cascaded `profiles`, `resumes`, `vacancy_*`, `payments`, `subscriptions`, `consents`, `tokens`.
- File store: `.hh-jobs` job JSON for the user.

## Env

None required today.

## Routes

| Method | Path | Auth |
|--------|------|------|
| GET | `/account/export` | yes |
| DELETE | `/account` | yes |

`DELETE /profile` remains profile-row only — not full erase.

## Security

- JWT required (`req.userId`); export/delete scoped to caller only.
- Export strips keys matching `/password|secret|token|hash/i`; HH credentials export email only.
- Delete cancels running jobs before SQL wipe.
