# StreamHub — Phase 1 schema

This package contains the Phase 1 architecture and Prisma schema only. It is not an application and does not configure or modify the existing AURORA site, its database, or MyTube prototype. The package pins Prisma 6.19.0; the datasource URL syntax matches Prisma 6. Validate using Node.js, npm and a syntactically valid PostgreSQL URL:

```sh
npm ci
cp .env.example .env
npm run validate
```

Prisma validation does not connect to PostgreSQL. It checks schema syntax and relations; it does not prove migrations, security, performance or production readiness. Do not run migrations against an existing database before a reviewed migration and backup.

Design decisions and limitations:
- Channel ownership is one user to many channels. Only the service enforces that a trailer belongs to its channel.
- Only one reaction per user/video and one subscription per user/channel are enforced. Multiple playlist entries for the same video are allowed. Reordering playlist positions needs a collision-safe transaction.
- A report has optional video and comment targets. A reviewed SQL migration must add an XOR check requiring exactly one target, and validate that replies and pinned comments belong to the correct video; Prisma cannot express all these rules. Enforcement of at most one pinned comment per video needs a partial unique index.
- Counter aggregation, unique-view deduplication, normalized handles/emails, numeric range constraints and signed media access are application/database migration work, not provided by this schema.
- This is a foundation for later modules, not complete persistence for all requested features. Missing structures include strikes/claims, captions processing jobs, media upload sessions, notification delivery, collaborative playlist roles, polls, channel moderation roles, chat, ads, payments, analytics rollups and audit records. Add them in their implementation phases. No fake revenue records are seeded.
- A channel's links and notification payload are JSON; API validation is mandatory. Storage keys are references, not public URLs or secrets.
- Individual View rows can grow rapidly. Partitioning/retention and privacy limits must be designed before production.
- Session refresh hash storage alone does not provide replay detection: implementation needs transactional rotation plus a retained consumed-token/family trail.

## Phase 2 work in progress — not production-ready

This checkpoint adds NestJS API routes for registration, email verification, password login, token rotation, current/all-device logout, password reset and current-user lookup. Email delivery uses BullMQ and SMTP. Google OAuth and role guards have been added but real integration testing remains incomplete; Swagger success-response schemas still need work. The auth code has not had a security audit. Do not expose this checkpoint publicly or use real account data.

Node 22+, Docker Compose and ports 3000, 5432, 6379, 1025 and 8025 are needed. These commands target a **new disposable local PostgreSQL database**, not the existing AURORA database. The initial migration is a baseline generated from Phase 1; never apply it to an existing schema without a reviewed baseline procedure.

```sh
cp .env.example .env
npm ci
npm run generate
npm run build
npm test
docker compose up -d postgres redis mailpit
npx prisma migrate deploy
npm start
```

Open `http://localhost:3000/api/docs`, `/api/v1/health/live` and `/api/v1/health/ready`. Mailpit is at `http://localhost:8025`. `APP_ORIGIN` must match the requesting web origin exactly; all auth POSTs require its Origin header. Email links reference future frontend pages and carry the token in the fragment; a compatible frontend must read the fragment and submit it over POST. The app has no such frontend in this phase. Swagger includes auth request schemas but does not yet contain complete success-response schemas.

`docker compose up --build` starts the API and dependencies; migrations must be run separately. Docker, PostgreSQL, Redis and SMTP were unavailable in the execution environment and end-to-end flows remain untested. Email queue jobs contain verification/reset tokens in Redis until processed or expired; restrict Redis access, configure appropriate transport security and job retention, and review this design before deployment.

`src/auth/crypto.ts` provides password/token operations; `src/auth/refresh.ts` uses a transaction and records consumed tokens. Unit tests mock the database. PostgreSQL concurrency, reuse races, mail retries and actual session revocation have not been verified. Request-based throttling and Origin checks are implemented, but a full security and account-enumeration review is still required.

### Google OAuth configuration

In Google Cloud create a Web application OAuth client. Register the exact callback `http://localhost:3000/api/v1/auth/google/callback` for local development (use your HTTPS API origin in production). Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `API_ORIGIN` and `APP_ORIGIN` in `.env`, then start the API. Open `/api/v1/auth/google` in the browser. The callback redirects to `APP_ORIGIN/auth/callback`; a future frontend must invoke `/api/v1/auth/refresh` from that origin. Never put the client secret in browser code. This flow has not been tested with a real Google account. `API_ORIGIN` may be omitted only when Google login is disabled; if supplied in production it must be an HTTPS origin.

Refresh and OAuth cookies use SameSite Strict/Lax respectively. Deploy frontend and API on appropriately aligned sites or implement and audit an alternative cross-site cookie/CSRF strategy. OAuth state and email jobs are held in Redis; do not expose Redis and review encrypted transport, retention and abuse handling before production. Registration and mail queue delivery are not one atomic transaction, and verification resend and Google-linking race handling still need production hardening.

### HTTP tests in this checkpoint

`npm test` builds the API and runs unit tests plus a Supertest HTTP scenario for register, verify, login, refresh/replay, reset, logout and logout-all. The scenario uses an in-memory stand-in for Prisma and Redis and captures outgoing mail; it is **not** a PostgreSQL/Redis/SMTP integration test. OAuth state/PKCE and role guard tests are mocked too. Production remains blocked on real-service integration, concurrency testing, a security review, verification resend/outbox design and live Google configuration.
