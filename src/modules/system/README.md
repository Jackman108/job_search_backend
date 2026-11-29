# system

Cross-cutting HTTP surface: liveness probes and OpenAPI UI. No domain tables.

## Public API

- `register(app)` — mount `GET /health`, `GET /config` and `/api-docs`
- `buildHealthPayload(service)`, `HEALTH_HTTP_PATH`, `HEALTH_WS_PATH`
- `getFeatureFlags()`, `isFeatureEnabled(feature)`, `parseFeatureFlags(raw)`, `OPTIONAL_FEATURES`
- `swaggerRouter`, `SWAGGER_MOUNT`

## Tables

None.

## Env

- `FEATURES_ENABLED` (optional): comma list of `superjob avito jsjob telegram tgOutreach learning crypto` or `all`. Unset = launch scope (HH core only). Composition root skips `register()` of disabled board modules.

## Routes

| Method | Path        | Auth                                                 |
| ------ | ----------- | ---------------------------------------------------- |
| GET    | `/health`   | no (liveness, no DB)                                 |
| GET    | `/config`   | no — `{ features: { <flag>: boolean } }`, no secrets |
| GET    | `/api-docs` | no when enabled (Swagger UI)                         |

WS liveness uses the same `/health` path via `server/wsHealth.ts` + `buildHealthPayload`.

## Security

- Health is intentionally public (no JWT, no secrets in payload).
- `/api-docs`: **off in production** unless `SWAGGER_ENABLED=1` (ideal-gap I10).
- Do not attach DB or credential checks to `/health` — keep it safe for compose/k8s probes.
