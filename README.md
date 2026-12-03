# AURORA

AURORA is an early-stage, privacy-focused personal music library. This version is a browser-local player, built with Next.js and TypeScript.

## Available now

- Import audio you own or are authorized to use. Audio and library information are stored in this browser's IndexedDB and persist on this device until site data is cleared or the browser evicts it. Storage quotas and supported formats vary by browser.
- Search by title, like tracks, create and delete playlists, add or remove tracks and change their order. The selected library or playlist is the playback queue.
- Play, pause, seek, previous/next, shuffle, repeat, volume, speed, bass control and a sleep timer. Keyboard shortcuts are listed in playback settings.
- Add personal lyrics, view a local most-played list, and switch between dark, light and AMOLED themes.
- Edit title, artist, album, genre and mood; search these fields and saved lyrics. Smart views filter user-assigned moods or sort by plays and date.
- Use the 10-band equalizer and presets; check for byte-identical files via local SHA-256.
- View the current collection queue and control playback from supported system media controls.
- Install the app on compatible browsers. In production, a service worker caches the public shell and static assets for offline reopening after an online visit. Audio remains locally stored in IndexedDB. Browser support and storage eviction vary.
- Export or restore playlists and metadata as JSON. Audio is not included; restore matches existing tracks by local ID and will not recreate missing files.

## Run locally

Requires Node.js 20.9 or newer. Run `npm install`, then `npm run dev`, and open http://localhost:3000. `npm run build` makes a production bundle of this preview; `npm run typecheck` checks TypeScript.

## Install for offline use

Use a production build on `localhost` or a trusted HTTPS host. Open the app while online on each device, wait for “Offline app ready”, and import authorized audio on that device. A mobile phone cannot access a laptop’s `localhost`; it needs its own HTTPS URL or a local HTTPS server reachable from that phone. On Android, use your browser’s Install app / Add to Home screen option. On iPhone, open in Safari and use Share → Add to Home Screen. On desktop, use your browser’s install option. Keep the installation and browser site data; clearing data deletes imported music.

After installation and import, disconnect the device and check that the installed app opens and plays your files. Browser storage limits, eviction, codec support and installation behavior vary by device. The Check storage button requests persistent storage where supported, but the browser can decline. Device libraries are separate and do not sync. Development mode does not register the offline worker.

## Important limitations

This is **not a production-ready streaming service**. There are no accounts, remote database, cloud upload or streaming, cross-device sync, multi-user playlists, secure offline download, rights-holder reports, moderation dashboard, visualizer, synced lyrics, or a server-backed offline download manager. Do not deploy this preview as a service handling user data.

Only add recordings and lyrics you own or are authorized to use. No sample audio or copyrighted music is included.

## Database foundation (not connected to the live app)

`prisma/schema.prisma` and the initial SQL migration define an initial PostgreSQL schema for users, tracks, playlists, listening history, sessions and reports. The migration enables row-level security and deliberately defines no public client policies. The browser app still uses IndexedDB; these tables do not implement login, cloud playback, audio storage, or sync.

For Supabase, use a separate development project or inspect existing objects before applying the migration. The migration creates objects in the PostgreSQL `public` schema and may conflict with existing names. Do not expose privileged database credentials in frontend code, the repository, or chat. Use the connection strings supplied by the provider, configure `DATABASE_URL` and `DIRECT_URL` locally in `.env`, and use `npm run db:deploy` only after reviewing the target and migration. Use the migration-compatible direct/session connection provided by Supabase; network and IPv6 compatibility depend on the deployment. Never point local commands at production without reviewing the target and backing up data. No anonymous or authenticated access policies are supplied; secure authentication and explicit RLS policies must be implemented and tested before exposing database APIs to clients.

`compose.yaml` provides a disposable development PostgreSQL service with local-only example credentials. It is not a production configuration. Real credentials belong in environment variables or a secrets manager.


### Existing AURORA Supabase project

The initial schema was applied to the AURORA Supabase project using the Supabase migration system (`aurora_initial_schema`, version `20261203223727`). This did not create a Prisma migration history entry. Do not run `prisma migrate deploy` against that database until Prisma migration history has been reconciled; otherwise Prisma may attempt to create the same objects again. Authentication, authorization policies, application connectivity and storage are not configured yet. The existing tables have RLS enabled with no policies, so API access is denied by default. Keep production and development environments separate.
