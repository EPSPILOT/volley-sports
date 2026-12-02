# VOLLEY SPORTS — MVP 0.1.0

A first front-end prototype for the VOLLEY STAT + VOLLEY STREAM + VOLLEY TV product family.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

To create a production front-end build:

```bash
npm run build
npm run preview
```

## What works in this prototype

- Navigation between Overview, Match Center, VOLLEY STAT, VOLLEY STREAM and VOLLEY TV.
- Demo match scoreboard shared between the scoring, stream preview and audience views.
- Manual point entry and undo.
- Browser camera/microphone permission test and local preview.
- A demo broadcast state and audience-side preview layout.
- Responsive desktop and mobile layout.

## Important: what is not implemented yet

This is a front-end MVP prototype, **not a production streaming service**.

- No user accounts, multi-tenant database or server-side persistence.
- No real video ingest, transcoding, adaptive bitrate streaming, CDN or public playback.
- The Start button only toggles a local demonstration state. It does not publish video.
- No instant replay buffer or video archive yet.
- Match data is currently in browser memory and resets on refresh.

## Next engineering milestones

1. Backend foundation: NestJS + PostgreSQL + Prisma, authentication, tenant isolation and RBAC.
2. Match/statistics API with event history, undo/correction and WebSocket score updates.
3. VOLLEY CLOUD video pipeline: secure ingest (RTMPS/SRT), transcoding to HLS, object storage and CDN delivery.
4. VOLLEY STREAM desktop control application and replay buffer.
5. VOLLEY TV public match catalogue, live player, archive and club channels.
6. Offline scouting queue, conflict-safe synchronization, audit logs and backups.

## Product principles

- Human-first: manual scouting must work without AI.
- One match record feeds statistics, broadcast graphics and the public audience view.
- French and English are the initial product languages.
- Clubs control their own match broadcasts and publication permissions.
