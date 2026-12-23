# DevArena

> Production-grade MERN hackathon management platform featuring role-based access control, atomic team formation, Cloudinary media pipelines, weighted rubric judging, real-time Socket.io chat & announcements, organizer analytics, and an audited admin console.

- **Live Deployment:** _Pending Atlas / Render / Vercel provisioning — replace with your live Vercel URL once deployed via [render.yaml](./render.yaml) and [client/vercel.json](./client/vercel.json)._
- **API Health Endpoint:** `<RENDER_URL>/api/v1/health`
- **GitHub Repository:** https://github.com/ROhitg-upta/-DevArena

---

## Demo Credentials

Seed demo accounts and a complete published hackathon (`DevArena Global Buildfest 2027` with 2 locked teams, 2 submitted projects, weighted rubric, judge assignment, submitted scores, and a pinned announcement) using:

```bash
npm --prefix server run seed
```

Default password (override via `SEED_DEMO_PASSWORD`): **`DevArena@2026`**

| Role | Email | Password | Seeded State |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@devarena.dev` | `DevArena@2026` | Full platform console & audit log access |
| **Organizer** | `organizer@devarena.dev` | `DevArena@2026` | Owns *DevArena Global Buildfest 2027* |
| **Judge** | `judge@devarena.dev` | `DevArena@2026` | Assigned to score both seeded projects |
| **Participant (Team A Leader)** | `alex@devarena.dev` | `DevArena@2026` | Leads **PulseLabs** (`PLSLB1`) |
| **Participant (Team B Leader)** | `sam@devarena.dev` | `DevArena@2026` | Leads **OrbitSync** (`ORBTS2`) |

---

## Screenshots & Key Flows

Capture and place production screenshots under `docs/screenshots/` after deploying:

- `docs/screenshots/hackathons.png` — Public hackathon discovery with search, filters, and pagination
- `docs/screenshots/team-chat.png` — Team lobby with invite codes, live presence dots, and real-time chat
- `docs/screenshots/judging.png` — Judge scoring workspace with synced sliders and weighted total preview
- `docs/screenshots/leaderboard.png` — Public podium and ranked leaderboard with CSV export
- `docs/screenshots/analytics.png` — Organizer Recharts dashboard (timeline, progress rings, distributions)
- `docs/screenshots/admin.png` — Admin console (KPI cards, user governance, moderation, audit logs)

---

## Features

- **Authentication & Profiles:** bcrypt (12 rounds), JWT access tokens kept in memory (15 min), rotating `httpOnly` refresh cookies (7 days) with reuse detection & family revocation, RBAC (`admin`, `organizer`, `participant`, `judge`), Cloudinary avatar replacement (2 MB max, magic-byte validation).
- **Hackathon Management:** Auto-slug generation with collision suffixes, draft/published/cancelled/completed lifecycle, strict date invariants, publish readiness checks, Cloudinary banner upload (3 MB max), regex-escaped search/filters/sort/pagination.
- **Registrations & Teams:** Unique user+hackathon registration, atomic MongoDB member-count guards preventing race conditions on join, 6-char uppercase invite codes with regeneration, lock/leave/remove/transfer leadership, organizer team overview table.
- **Project Submissions:** Multi-step auto-saving workspace wizard, completeness meter, strict deadline read-only lock, GitHub repo URL validation, Cloudinary thumbnail replacement + max-5 screenshot gallery with orphan cleanup, public project detail view, admin disqualification with reason.
- **Judging & Leaderboard:** Custom weighted rubrics (sum = 100, locked after first submitted score), judge assignments with conflict-of-interest checks, synced slider/numeric scoring workspace, deterministic tie-breaking (`avg DESC` → `judgesCount DESC` → `submittedAt ASC`), gated result publishing, formula-safe CSV export.
- **Real-Time Announcements, Chat & Notifications:** Authenticated Socket.io handshake, room-level membership checks (`user:{id}`, `team:{id}`, `hackathon:{id}`), `10 msg / 10s` per-user rate limit, typing indicator, live presence, immediate room kick on removal, cursor pagination + `?after=` reconnect sync, optimistic send/retry, persisted 90-day TTL notifications with live unread bell badge.
- **Admin Panel & Analytics:** Audited admin console (`AuditLog` with 180-day TTL) protecting the last active admin, session revocation on deactivation, typed-reason destructive confirmations, hackathon moderation, and Recharts organizer analytics (registrations timeline, score distribution, top tech stacks, submission & judging progress rings).
- **Production Hardening:** Express 5-safe Mongo operator sanitizer, Helmet CSP + CORP, strict `CLIENT_URL` CORS allowlist (REST & Socket.io), `compression`, `trust proxy`, `X-Request-Id` + structured JSON logs, DB-aware `/api/v1/health`, graceful shutdown (Socket.io → HTTP → Mongoose), route-level `React.lazy` code splitting (main entry `42.8 kB` gzip), `ErrorBoundary`, Cloudinary responsive URL transforms.

---

## Tech Stack

- **Frontend:** React 19, Vite 8 (Rolldown), Tailwind CSS v4, shadcn/ui (Radix primitives), React Router 7, Axios, Socket.io Client, Recharts, Lucide Icons
- **Backend:** Node.js 20+, Express 5, MongoDB + Mongoose 9, Zod 4, JWT, bcryptjs, Multer, Cloudinary, Socket.io 4, Helmet, Compression, Express Rate Limit

---

## Architecture

```mermaid
flowchart LR
  Client["React 19 + Vite (Vercel)"]
  API["Express 5 REST API (Render)"]
  WS["Socket.io Server (Render)"]
  DB["MongoDB Atlas (Mongoose 9)"]
  CDN["Cloudinary CDN"]

  Client -->|"HTTPS + Bearer JWT + Refresh Cookie"| API
  Client <-->|"WSS + JWT Handshake"| WS
  API -->|"routes -> validator -> controller -> service -> models"| DB
  WS --> DB
  API -->|"Magic-byte validated image streams"| CDN
```

---

## Folder Structure

```text
DevArena/
├── client/                     # React 19 + Vite + Tailwind v4 frontend
│   ├── vercel.json             # SPA rewrites, security & immutable cache headers
│   └── src/
│       ├── api/                # Domain Axios API wrappers
│       ├── components/         # UI primitives, layout, chat, announcements, analytics
│       ├── context/            # AuthContext, SocketContext, ToastContext
│       ├── lib/                # Axios refresh queue, Socket.io client, Cloudinary transforms
│       └── pages/              # Lazy-loaded route pages
├── server/                     # Express 5 layered backend
│   └── src/
│       ├── config/             # Zod env validation, MongoDB, Cloudinary, Socket.io
│       ├── controllers/        # HTTP request/response handlers
│       ├── middlewares/        # Auth, RBAC, Zod validation, sanitize, requestId, error handler
│       ├── models/             # Mongoose schemas & hot-path indexes
│       ├── routes/             # REST routers mounted under /api/v1
│       ├── scripts/seed.js     # Idempotent demo data seeder
│       ├── services/           # Business logic & database operations
│       ├── sockets/            # Auth handshake, rooms, chat rate limiting, notifications
│       ├── utils/              # ApiError, ApiResponse, cookies, structured logger
│       └── validators/         # Zod request schemas
└── render.yaml                 # Render web service blueprint
```

---

## Environment Variables

### Server (`server/.env`)

| Variable | Required in Prod | Default / Example | Purpose |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Yes | `development` / `production` | Controls cookie flags (`sameSite=none; secure`), logging, and health checks |
| `PORT` | No | `5000` | HTTP server port |
| `CLIENT_URL` | Yes | `http://localhost:5173` | Comma-separated CORS origin allowlist (no wildcard `*` in prod) |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/devarena` | MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET` | Yes (32+ chars) | — | Signs 15-minute access tokens |
| `JWT_REFRESH_SECRET` | Yes (32+ chars) | — | Signs 7-day rotating refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | No | `15m` | Access token lifetime |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token lifetime |
| `CLOUDINARY_CLOUD_NAME` | For uploads | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For uploads | — | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For uploads | — | Cloudinary API secret |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Global rate-limit window (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | No | `100` | Max requests per IP per window (skips `/api/v1/health`) |
| `SEED_DEMO_PASSWORD` | No | `DevArena@2026` | Password used by `npm --prefix server run seed` |

### Client (`client/.env`)

| Variable | Required in Prod | Example | Purpose |
| :--- | :---: | :--- | :--- |
| `VITE_API_BASE_URL` | Yes | `https://devarena-api.onrender.com/api/v1` | REST API base URL |
| `VITE_SOCKET_URL` | Yes | `https://devarena-api.onrender.com` | Socket.io server origin (no `/api/v1` suffix) |
| `VITE_APP_NAME` | No | `DevArena` | App display name |

---

## Local Setup

```bash
# 1. Install root, server, and client dependencies
npm run install:all

# 2. Configure environment variables
cp server/.env.example server/.env
cp client/.env.example client/.env

# 3. (Optional) Seed demo users, hackathon, teams, projects, rubric, and scores
npm --prefix server run seed

# 4. Run development servers (two terminals)
npm run dev:server
npm run dev:client

# 5. Syntax check server + production build client
npm run build
```

---

## API Endpoint Summary (`/api/v1`)

All JSON responses follow `{ success, message, data }` (leaderboard CSV returns `text/csv`).

| Group | Endpoints |
| :--- | :--- |
| **Health** | `GET /health` |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| **Profile** | `GET /users/me`, `PATCH /users/me`, `PATCH /users/me/avatar` |
| **Hackathons** | `GET /hackathons`, `GET /hackathons/mine`, `GET /hackathons/:slug`, `POST /hackathons`, `PATCH /hackathons/:id`, `PATCH /hackathons/:id/publish`, `PATCH /hackathons/:id/cancel`, `PATCH /hackathons/:id/banner`, `DELETE /hackathons/:id` |
| **Teams & Registrations** | `POST/DELETE /hackathons/:hackathonId/register`, `GET /hackathons/:hackathonId/registrations/me`, `GET /hackathons/:hackathonId/teams`, `POST /teams`, `GET /teams/me`, `GET /teams/:id`, `POST /teams/join`, `POST /teams/:id/leave`, `PATCH /teams/:id/lock`, `PATCH /teams/:id/transfer-leader`, `DELETE /teams/:id/members/:userId`, `POST /teams/:id/regenerate-invite` |
| **Submissions** | `POST /submissions`, `GET /submissions/me`, `GET /submissions/:id`, `PATCH /submissions/:id`, `POST /submissions/:id/submit`, `POST /submissions/:id/thumbnail`, `POST /submissions/:id/screenshots`, `DELETE /submissions/:id/screenshots/:publicId`, `GET /hackathons/:hackathonId/submissions`, `PATCH /submissions/:id/disqualify` |
| **Judging & Leaderboard** | `GET/PUT /hackathons/:hackathonId/rubric`, `GET/POST /hackathons/:hackathonId/judges`, `DELETE /hackathons/:hackathonId/judges/:judgeId`, `GET /judge/assignments`, `GET /judge/submissions/:submissionId`, `POST /judge/submissions/:submissionId/score`, `PATCH /judge/scores/:scoreId/submit`, `PATCH /judge/scores/:scoreId/reopen`, `GET /hackathons/:hackathonId/leaderboard`, `PATCH /hackathons/:hackathonId/results/publish`, `GET /hackathons/:hackathonId/leaderboard/export` |
| **Real-Time & Notifications** | `GET/POST /hackathons/:hackathonId/announcements`, `PATCH/DELETE /announcements/:id`, `GET /teams/:teamId/messages`, `PATCH/DELETE /messages/:id`, `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` |
| **Admin & Analytics** | `GET /admin/stats`, `GET /admin/users`, `PATCH /admin/users/:id/role`, `PATCH /admin/users/:id/status`, `GET /admin/hackathons`, `GET /admin/audit-logs`, `GET /hackathons/:id/analytics` |

---

## Deployment Guide (Atlas → Render → Vercel)

1. **MongoDB Atlas:** Create a cluster, add a database user, allow Render's outbound network access (or `0.0.0.0/0` with strong credentials), and copy the `MONGODB_URI`.
2. **Render (Backend):** Connect this repository using [`render.yaml`](./render.yaml) (`rootDir: server`, `healthCheckPath: /api/v1/health`). Set `MONGODB_URI`, `CLOUDINARY_*`, and initially set `CLIENT_URL` to a placeholder until Vercel deploys.
3. **Vercel (Frontend):** Import this repository with **Root Directory = `client`**. Vercel picks up [`client/vercel.json`](./client/vercel.json). Set:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`
   - `VITE_SOCKET_URL=https://<your-render-service>.onrender.com`
4. **Cross-Origin Cookie Link:** Update `CLIENT_URL` on Render to your exact Vercel URL (`https://<your-app>.vercel.app`, no trailing slash) and redeploy Render.
5. **Seed & Verify:** Run `MONGODB_URI=<atlas-uri> npm --prefix server run seed`, then verify login, refresh cookie persistence across reload, avatar/banner upload on Cloudinary, live Socket.io team chat, leaderboard publishing, and the admin console.

---

## Commit History Highlights

Built iteratively across 8 modules with **66 atomic conventional commits** on `main`:
- **M1 Foundation:** Project scaffold, Zod env validation, Express 5 + Vite + Tailwind v4
- **M2 Auth & Profiles:** Bcrypt(12), rotating JWT refresh cookies with reuse detection, Cloudinary avatars
- **M3 Hackathons:** Slug collision handling, lifecycle transitions, search/filter/sort/pagination
- **M4 Teams & Registrations:** Atomic member-count join guards, invite codes, responsive bottom-sheet modals
- **M5 Submissions:** Auto-save wizard, deadline lock, thumbnail & screenshot gallery with orphan cleanup
- **M6 Judging & Leaderboard:** Weighted rubrics, conflict-of-interest guards, tie-breaking & CSV export
- **M7 Real-Time (Socket.io):** Auth handshake, team chat rate limits, reconnect sync, live notifications
- **M8 Admin, Analytics & Hardening:** Audit logs, Recharts analytics, route-level splitting (`42.8 kB` gzip entry), security hardening, deploy configs & docs

---

## Future Scope

- OAuth login (GitHub / Google) & email verification flows (Resend / SES)
- Multi-round judging brackets and custom sponsor tracks
- Redis Socket.io adapter for multi-instance horizontal scaling
- Automated Playwright end-to-end tests in GitHub Actions CI
