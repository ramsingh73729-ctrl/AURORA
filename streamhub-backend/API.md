# StreamHub API — Phase 2 work in progress

Successes use `{ "data": ... }`; failures use `{ "error": { "code": "...", "message": "..." } }`. Paths begin `/api/v1`. Auth endpoints share an IP-based Redis rate limit of 20 requests per minute, including `GET /auth/me`. Auth POSTs require an `Origin` exactly matching `APP_ORIGIN`. This is an early implementation and has not passed a security review or integration test.

| Method and path | Body | Auth | Success |
|---|---|---|---|
| GET `/health/live` | none | public | 200 `{data:{status:"ok"}}` |
| GET `/health/ready` | none | public | 200 `{data:{status:"ok",database:"ok",redis:"ok"}}`; 503 on dependency failure |
| GET `/auth/google` | none | public | 302 to Google; state cookie and PKCE |
| GET `/auth/google/callback` | query: `state`, `code` | state cookie | 302 to frontend callback; refresh cookie |
| POST `/auth/register` | `{email,password,displayName}` | public | 202 `{data:{message}}` |
| POST `/auth/verify-email` | `{token}` | public | 200 `{data:{message}}` |
| POST `/auth/login` | `{email,password}` | public | 200 `{data:{accessToken,user}}` and refresh cookie |
| POST `/auth/refresh` | none | refresh cookie | 200 `{data:{accessToken,user}}` and rotated refresh cookie |
| POST `/auth/logout` | none | refresh cookie | 200 `{data:{message}}` |
| POST `/auth/logout-all` | none | bearer token | 200 `{data:{message}}` |
| POST `/auth/forgot-password` | `{email}` | public | 202 `{data:{message}}` |
| POST `/auth/reset-password` | `{token,password}` | public | 200 `{data:{message}}` |
| GET `/auth/me` | none | bearer token | 200 `{data:{user}}` |

Email is trimmed, normalized to lowercase and validated; password length is 12–256 characters, display name 1–80 characters, and opaque tokens 32–256 characters. Unknown body properties are rejected. Expected error statuses include 400 (invalid input or token), 401 (invalid credentials/session), 403 (invalid Origin), 429 (rate limit) and 503 (health dependency unavailable). An error example is `{ "error": { "code": "REQUEST_ERROR", "message": "Invalid request" } }`.

Swagger is `/api/docs`; generated documentation includes auth request schemas and common error examples, and representative success/error responses. Google OAuth and role guards are implemented but have not been verified against real Google, PostgreSQL, Redis or SMTP. Test mail URLs point to future frontend routes and cannot complete the flow through a UI yet.
