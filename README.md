# AURORA

AURORA is an early-stage, privacy-focused music library project. This first milestone is a local listening preview built with Next.js and TypeScript.

## What works now

- Add audio files from your device after confirming your rights to the recordings.
- Search the in-memory collection; play, pause, seek, skip, adjust volume, and remove tracks.
- Audio remains in the browser. Files and the library are not stored or uploaded and are cleared on refresh. Browser format support varies.

## Run locally

Requires Node.js 20.9 or newer. Run `npm install`, then `npm run dev`, and open http://localhost:3000. `npm run build` makes a production bundle of the preview; `npm run typecheck` checks TypeScript.

## Project status

This is **not a production-ready streaming service**. Accounts, secure uploads, storage, a database, playlists, streaming authorization, offline persistence, moderation and the other features described in the project brief are not implemented yet. Do not deploy this preview as a service holding user data. Future milestones must include server-side ownership validation, access control, security testing and a rights-holder reporting process.

No sample audio or copyrighted music is included. Only add recordings you own or are authorized to use.
