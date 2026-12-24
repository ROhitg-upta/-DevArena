# DevArena - Viva & Oral Presentation Guide

A plain-English guide to help you explain **DevArena** clearly during a viva or project presentation. Every technical term is explained in one short line.

---

## 1. Project in One Line

DevArena is a full-stack hackathon management platform that helps organizers, participants, judges, and admins run events from registration to final leaderboard in one place.

---

## 2. The Problem

Most student hackathons run on disconnected tools like spreadsheets, web forms, email threads, and chat groups.

- **Spreadsheets lose accuracy:** Two people editing the same sheet can overwrite team names or duplicate registrations.
- **Forms cannot enforce rules:** A form alone cannot stop a participant from joining two teams or submitting after the deadline.
- **Chat groups get messy:** Important organizer announcements get buried under hundreds of casual team messages.
- **Manual judging is slow:** Collecting scores from multiple judges and breaking ties by hand causes delays and mistakes.

DevArena replaces those loose tools with one database-backed web app where every rule is checked automatically by the server.

---

## 3. Main User Roles

DevArena has four roles. Each role sees only the tools and pages meant for them.

- **Organizer:** Creates hackathons, edits details, uploads event banners, publishes or cancels events, sets judging rubrics, assigns judges, posts announcements, views all teams and submissions, publishes results, exports the CSV leaderboard, and checks event analytics.
- **Participant:** Browses public hackathons, registers for events, creates or joins a team using a 6-character invite code, chats with teammates in real time, saves project drafts, uploads project media, submits before the deadline, and checks published results.
- **Judge:** Views only the hackathon submissions assigned to them, saves score drafts, submits final weighted scores with feedback, and cannot score a team they belong to.
- **Admin:** Has full access across the platform, including user search, role changes (cannot remove the last admin), account activation or deactivation, hackathon moderation, project disqualification with a reason, reopening locked scores, and viewing audit logs.

Note: Public sign-up only allows choosing **Participant** or **Organizer**. Judge and Admin roles are assigned safely by authorized users or seed scripts.

---

## 4. End-to-End User Flow

1. **Register and sign in:** A user creates an account (Participant or Organizer) and logs in. The server issues a short-lived access token and a secure refresh cookie.
2. **Create and publish an event:** An organizer creates a hackathon draft with title, theme, dates, team size limits, rules, and prize pool. They upload a banner image and publish the event.
3. **Register for the event:** A participant opens the event detail page and clicks Register. The server checks that the event is published, the deadline has not passed, and the user is not already registered.
4. **Form a team:** The participant creates a team (getting a unique 6-character invite code) or joins an existing team with a code. Atomic database updates stop a team from exceeding its max size.
5. **Submit a project:** Before the deadline, the team leader uses the multi-step workspace to save drafts, enter GitHub and live demo links, upload a thumbnail and up to 5 screenshots, and submit the final project.
6. **Judge scores the project:** An organizer builds a weighted rubric (weights must add up to 100) and assigns judges. Each judge scores assigned submissions using sliders or number boxes and submits final scores.
7. **Leaderboard updates:** After judging, the organizer publishes results. DevArena averages the submitted scores, breaks ties automatically, reveals the public podium and ranked table, and allows CSV export.

---

## 5. Technology Stack

Each term below is explained with what it does and why it was chosen.

| Group | Technology | What It Does & Why It Was Chosen |
| :--- | :--- | :--- |
| Frontend | React 19 | Builds interactive UI screens from reusable components with a large ecosystem. |
| Frontend | Vite 8 | Fast dev server and production bundler that splits pages into smaller chunks. |
| Frontend | Tailwind CSS v4 | Utility classes paired with CSS variables for consistent spacing, colors, and dark mode. |
| Frontend | Radix UI / shadcn pattern | Accessible dialogs, dropdowns, tabs, and tooltips that support keyboard focus out of the box. |
| Frontend | React Router 7 | Handles client-side page navigation and protected role routes without reloading the browser. |
| Frontend | Axios | Sends HTTP requests to the backend and uses interceptors to refresh expired tokens automatically. |
| Frontend | Recharts | Draws organizer analytics charts such as timelines, bars, and progress rings. |
| Frontend | Motion (Framer Motion) | Smooth, lightweight animations that automatically respect reduced-motion settings. |
| Frontend | Lucide React | Clean, consistent SVG icon library used everywhere instead of emojis. |
| Backend | Node.js 20+ | Runs JavaScript on the server so frontend and backend share one language. |
| Backend | Express 5 | Handles REST routes, middleware pipelines, error handling, and JSON responses. |
| Backend | Zod 4 | Validates request bodies, queries, params, and environment variables before logic runs. |
| Backend | JWT & bcryptjs | JWT proves who is logged in; bcryptjs scrambles passwords safely before storing them. |
| Database | MongoDB & Mongoose 9 | Stores flexible JSON-like documents with schemas, validation rules, and fast indexes. |
| Real-Time | Socket.io 4 | Keeps a two-way live connection for team chat, typing status, online dots, and notifications. |
| Storage | Multer & Cloudinary | Multer reads uploaded files in memory; Cloudinary stores and serves resized images via CDN. |
| Security | Helmet, CORS, Rate Limit | Sets safe HTTP headers, restricts allowed websites, and blocks request spam. |
| Deployment | Vercel & Render | Vercel hosts the static React frontend; Render runs the Node.js API and Socket.io server. |

---

## 6. How the Code Is Organized

DevArena splits into two main folders: `client/` for the browser app and `server/` for the backend API.

### Client (`client/src/`)
- **pages/:** Full screens mapped to URLs, such as `HomePage.jsx`, `HackathonsPage.jsx`, `HackathonDetailPage.jsx`, `MyTeamPage.jsx`, `SubmissionWorkspacePage.jsx`, `JudgeDashboardPage.jsx`, `LeaderboardPage.jsx`, and `AdminDashboardPage.jsx`.
- **components/:** Reusable building blocks grouped by feature (`ui/`, `layout/`, `hackathons/`, `teams/`, `submissions/`, `judging/`, `announcements/`, `notifications/`, `analytics/`, `auth/`, `brand/`).
- **context/:** Shared app state available anywhere: `AuthContext` (logged-in user), `SocketContext` (live connection), `ThemeContext` (light/dark mode), and `ToastContext` (popup messages).
- **api/ and lib/:** Domain wrappers around Axios (with automatic token refresh), the lazy Socket.io client, and Cloudinary URL helpers.
- **sections/:** The 18 modular sections used by the dedicated `/` landing page, each scoped with its own CSS rules so styles never leak.

### Server (`server/src/`)
The backend follows a clean layered pattern: **routes -> validator -> controller -> service -> models**.

- **routes/:** Maps URL paths like `/api/v1/hackathons` to middleware and controller functions. No business logic lives here.
- **validators/:** Zod schemas that check incoming data before it reaches any database code.
- **controllers/:** Reads request inputs, calls the right service, and returns a standard JSON shape: `{ success, message, data }`.
- **services/:** Holds the actual business rules (ownership checks, deadlines, weighted score math, tie-breaking, notifications).
- **models/:** Mongoose schemas for `User`, `RefreshToken`, `Hackathon`, `Registration`, `Team`, `Submission`, `Rubric`, `JudgeAssignment`, `Score`, `Announcement`, `Message`, `Notification`, and `AuditLog`.
- **middlewares/:** Reusable guards that run before controllers: auth check, role check, Zod validation, input sanitization, file upload filter, request ID tagging, rate limits, and global error handling.
- **sockets/:** Handles authenticated Socket.io connections, room checks, chat rate limiting, online presence, typing status, and live notifications.

---

## 7. UI and Design Explanation

- **Design goal:** DevArena is built to feel like a clean, trustworthy SaaS product rather than a basic college template.
- **Visual reference:** Family.co and 21st.dev were used purely for layout rhythm, generous spacing, and motion inspiration. No brand copy or content from those sites is claimed as ours.
- **Brand color:** **Signal Ember** (`#C93812` in light mode, `#FF6B3D` in dark mode). It stands out from generic purple or corporate-blue templates and conveys energy, live timers, and competition.
- **Fonts:** **Space Grotesk** for display headings, **Inter** for clean body text, and **JetBrains Mono** for countdown timers, invite codes, ranks, and scores (using tabular numbers so digits stay aligned).
- **Surfaces:** Pure white (`#FFFFFF`) page background and card surfaces in light mode, warm obsidian (`#11100E` canvas, `#191715` cards) in dark mode, separated by subtle `1px` hairline borders.
- **Glass navbar:** The sticky top navigation bar uses a translucent backdrop blur when supported and falls back to a solid surface when blur is unavailable or reduced transparency is requested.
- **Kinetic hero typography with pause control:** Reusable motion components (`HeroWordReveal`, `RotatingAccentPhrase` with a visible Play/Pause button, and `ScrollSectionLabel`) live in `client/src/components/ui/kinetic-text.jsx` and are demonstrated on the dev-only `/design-system` page. The live `/` landing hero currently displays a calm static headline paired with gentle floating SVG art that stops automatically when reduced motion is enabled.
- **Dual shell:** Public pages use a top navbar and footer (`PublicShell`, with a dedicated landing header and footer on `/`). Logged-in workspace pages use a collapsible left sidebar with a top bar and a `Cmd/Ctrl+K` command palette (`DashboardShell`).
- **Data states:** Every data-driven screen includes loading skeletons, clear empty states, and retryable error cards instead of blank screens.
- **Responsive breakpoints:** Designed mobile-first with no horizontal scrolling from `360px` phones through `768px` tablets to `1440px` desktops. Tables convert to stacked cards on mobile screens.
- **Accessibility:** Includes a `SkipToContent` link, visible ember focus rings, keyboard-navigable Radix dialogs and command palette, proper ARIA labels, WCAG AA contrast targets, and full `prefers-reduced-motion` support.

---

## 8. API Keys and Environment Variables

Environment variables are settings stored outside the code so secrets are never pushed to GitHub.

| Service | Variable Name | Where It Comes From |
| :--- | :--- | :--- |
| Server Runtime | `NODE_ENV`, `PORT` | Set manually locally or automatically by Render (`NODE_ENV=production`). |
| CORS Allowlist | `CLIENT_URL` | Your frontend origin (local Vite URL or exact Vercel URL with no trailing slash). |
| MongoDB Atlas | `MONGODB_URI` | Atlas Dashboard -> Clusters -> Connect -> Drivers (include `/devarena` database name). |
| JWT Auth | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Randomly generated 32+ character strings using Node `crypto.randomBytes`. |
| JWT Expiry | `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | Configured lifetimes (`15m` for access token, `7d` for refresh token). |
| Cloudinary | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary Dashboard -> Settings -> Access Keys / API Keys. |
| Rate Limiting | `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS` | Optional limits (defaults: `900000` ms / `100` requests per IP). |
| Seed Scripts | `SEED_DEMO_PASSWORD`, `SEED_ORGANIZER_EMAIL`, `SEED_ORGANIZER_PASSWORD`, `ALLOW_DEMO_SEED` | Optional local-only variables used when running seed scripts. |
| Render Blueprint | All server vars above | Configured inside Render Dashboard or via `render.yaml` (`sync: false` for secrets). |
| Vercel Frontend | `VITE_API_BASE_URL` | Public Render API URL ending with `/api/v1`. |
| Vercel Frontend | `VITE_SOCKET_URL` | Public Render root origin without `/api/v1`. |
| Vercel Frontend | `VITE_APP_NAME` | Optional public app display name (`DevArena`). |

**Important rule:** Real secrets stay strictly on the server inside `.env` (gitignored) or Render's environment dashboard. Only non-secret public URLs starting with `VITE_` go into Vercel, because frontend code is visible inside every user's browser.

---

## 9. Security

Each security control is active in the real codebase:

- **Password hashing:** `bcryptjs` with 12 salt rounds hashes passwords before saving so plain passwords are never stored.
- **JWT verification:** Short-lived 15-minute access tokens stay in React memory (not `localStorage`) and are checked on every protected request and Socket.io handshake.
- **Rotating refresh cookies:** 7-day refresh tokens live in `httpOnly` cookies (`sameSite=none` and `secure` in production); reusing an old token revokes the user's sessions.
- **Server-side role guards:** `requireRole` middleware and service-layer ownership checks block unauthorized calls even if someone bypasses the UI.
- **CORS allowlist:** Express and Socket.io accept requests only from origins listed in `CLIENT_URL`, rejecting unknown websites.
- **Helmet headers:** Adds secure HTTP headers including a Content Security Policy (CSP) to reduce common browser attacks.
- **Rate limiting:** Global limit of 100 requests per 15 minutes per IP, stricter limits on login/register/writes/scoring, and 10 messages per 10 seconds in team chat.
- **Input validation and sanitization:** Zod validates every payload, and a custom Express 5-safe sanitizer strips MongoDB operator keys (`$` and `.`) and prototype keys in place.
- **Safe uploads and logs:** Image uploads check both extension/MIME type and binary magic bytes before streaming to Cloudinary, and admin actions write to an `AuditLog` with a 180-day TTL.

---

## 10. Deployment

The project includes deployment blueprints for a split cloud architecture:

- **Database (MongoDB Atlas):** Stores all 13 collections with indexes. Allow outbound connections from Render and copy the cluster connection URI into `MONGODB_URI`.
- **Backend (Render via `render.yaml`):** Deploys `rootDir: server` with `npm ci` and `npm start`. `healthCheckPath` points to `/api/v1/health`. Secrets (`MONGODB_URI`, `CLIENT_URL`, `CLOUDINARY_*`) are entered in the Render dashboard; JWT secrets use `generateValue: true`.
- **Frontend (Vercel via `client/vercel.json`):** Import the repository with **Root Directory** set to `client`. `client/vercel.json` adds SPA rewrites so refreshed routes load `index.html`, plus cache and security headers.
- **Images (Cloudinary):** Stores avatars (max 2 MB), hackathon banners (max 3 MB), project thumbnails (max 3 MB), and screenshots (up to 5, max 3 MB each).

### Required Deployment Environment Variables (Names Only)
- **Render (Backend):** `NODE_ENV`, `PORT`, `CLIENT_URL`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS`.
- **Vercel (Frontend):** `VITE_API_BASE_URL` (must include `/api/v1`), `VITE_SOCKET_URL` (root origin only, no `/api/v1`), `VITE_APP_NAME` (optional).

### Health Endpoint (`GET /api/v1/health`)
Render calls this URL to confirm the backend is alive. Rate limiting skips this endpoint. A healthy JSON response returns `status: "ok"` inside `{ success, message, data }` with these fields in `data`:

- `service`: `"DevArena API"`
- `status`: `"ok"` (or `"degraded"` if MongoDB is disconnected)
- `environment`: `"production"` or `"development"`
- `timestamp` and `uptimeSeconds`
- `database`: `"connected"` when MongoDB is ready
- `cloudinaryConfigured`: `true` when all three Cloudinary variables are set

### Fixing the CORS / Network Error
If the frontend shows a CORS or Network Error after deploying, check `CLIENT_URL` on Render. It must **exactly** match your Vercel URL (including `https://`) with **no trailing slash** (for example `https://your-app.vercel.app`, not `https://your-app.vercel.app/`). Redeploy Render after saving it.

---

## 11. Demo Seed Data

A fresh database has no events to browse, which makes testing and demos look empty. DevArena provides two safe seed scripts:

- **`npm --prefix server run seed` (`server/src/scripts/seed.js`):** Creates demo accounts across all four roles plus one complete published event (`DevArena Global Buildfest 2027`) with teams, submissions, rubric, scores, and a pinned announcement.
- **`npm --prefix server run seed:demo` (`server/seed/demoHackathons.js`):** Seeds 5 realistic published events (`ai-build-sprint`, `open-source-frontier`, `design-systems-challenge`, `web3-builders-jam`, `climate-tech-hack`) and updates the existing Buildfest banner path to local `1600x900` WebP images under `client/public/images/hackathons/`.

**How idempotency works:** Idempotent means running the script many times gives the same result with zero duplicates. The demo script calls MongoDB `updateOne` filtered by `{ slug }` with `{ upsert: true }` and puts event details inside `$setOnInsert`. That inserts a missing event once and never overwrites edited titles, rules, or dates on reruns. Only the `banner` field uses `$set` so existing events still receive their image paths.

**Why it is blocked in production:** `demoHackathons.js` checks `NODE_ENV === "production"` and immediately exits with an error unless `ALLOW_DEMO_SEED === "true"` is set explicitly. This prevents anyone from accidentally polluting a live database with demo records.

---

## 12. Teacher Questions and Answers

### 1. Why did you choose the MERN stack?
MERN lets me use JavaScript across the entire app, from React components to Express APIs and MongoDB queries. That cuts down context switching and makes sharing validation ideas and JSON data structures very simple. Each piece also has strong documentation and free hosting options like Vercel, Render, and MongoDB Atlas.

### 2. Why did you use MongoDB instead of a SQL database?
Hackathon data includes nested structures like rubric criteria arrays, team member lists, project screenshots, and flexible audit-log metadata. MongoDB stores those cleanly as documents while Mongoose still enforces strict schemas, enums, and validation rules. We also added unique compound indexes—such as `(user, hackathon)` and `(submission, judge)`—so critical constraints stay strictly enforced.

### 3. How does login work securely?
When a user logs in, the server compares the password against the bcrypt hash (12 rounds) and uses a dummy hash when an email does not exist so timing does not leak accounts. On success, it returns a 15-minute JWT access token stored only in memory and sets a 7-day refresh token inside an `httpOnly` cookie. If the access token expires, Axios intercepts the 401 response, silently refreshes the cookie once, and replays the request.

### 4. How does role protection work?
Hiding buttons in React is only for user experience, not real security. Every protected backend route runs `requireAuth` to verify the JWT and `requireRole` to check whether the user's role is allowed (admin bypasses role restrictions). Services also verify ownership—for example, only a team leader can submit a project and only the event's organizer can edit or publish it.

### 5. What is CORS and why does it matter?
CORS (Cross-Origin Resource Sharing) is a browser rule that blocks a website on one domain from calling an API on another domain unless the server explicitly permits it. Because DevArena's frontend runs on Vercel and the backend runs on Render, they are different origins. Our backend reads `CLIENT_URL`, strips any trailing slash, and rejects unknown origins while allowing credentials for cookies.

### 6. Where are API keys and secrets stored?
Secrets like `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `CLOUDINARY_API_SECRET` live only in `server/.env` locally (ignored by Git) and inside Render's environment variables in production. The backend validates them on startup with Zod and refuses to boot in production if required secrets are missing or too short. Only non-secret URLs prefixed with `VITE_` are placed on Vercel for the browser.

### 7. How are images uploaded safely?
Files are uploaded through Multer using memory storage instead of writing temp files to disk. The server checks file size limits (2 MB for avatars, 3 MB for banners/projects), file extension, MIME type, and actual binary magic bytes to reject disguised files. Valid buffers stream directly to Cloudinary, and old replaced images or orphan uploads are deleted automatically.

### 8. How does real-time chat work?
DevArena uses Socket.io with an authentication middleware that checks the user's JWT during the WebSocket handshake. Users can join a `team:<id>` room only if the database confirms they are a current member, and membership is re-checked on every message send. We also enforce a 10-messages-per-10-seconds rate limit, broadcast throttled typing indicators and online presence, and sync missed messages after reconnect.

### 9. How is the leaderboard calculated?
Each judge score stores a `weightedTotal` calculated as the sum of `(value / maxScore) * weight` across all rubric criteria, where weights must add up to 100. The leaderboard aggregates only non-disqualified submitted projects with submitted scores and averages their weighted totals rounded to two decimals. Ties break first by higher number of judges who scored the project, then by earlier submission timestamp, and rankings stay hidden until the organizer publishes results.

### 10. How was the UI designed?
We documented design tokens first so the app looks cohesive instead of template-generated. It uses pure white cards and backgrounds in light mode, warm obsidian in dark mode, `1px` hairline borders, Signal Ember (`#C93812` / `#FF6B3D`) accents, and three purposeful fonts (Space Grotesk, Inter, JetBrains Mono). Layout and spacing took inspiration from Family.co and 21st.dev, while all app screens follow one shared token system.

### 11. What makes the application accessible?
Every interactive primitive uses Radix UI patterns for keyboard focus management and Escape-to-close dialogs. We include a `SkipToContent` link, visible ember focus rings, ARIA labels, semantic status badges, and WCAG AA contrast targets on light and dark surfaces. Animations—including the floating hero SVG and rotating phrase preview—automatically stop when `prefers-reduced-motion` is turned on.

### 12. What was the hardest bug you faced?
Two tricky bugs stood out. First, Express 5 makes `req.query` a read-only getter, which breaks traditional Mongo-sanitize packages, so we wrote a custom in-place sanitizer that strips `$`, `.`, and prototype keys safely. Second, silent MongoDB Atlas connection failures and Vite Socket.io dev proxy issues initially masked root causes; surfacing masked connection error logs and adding the dev proxy fixed both cleanly.

### 13. How does deployment work?
The repo is deployed as three connected cloud services: MongoDB Atlas for the database, Render for the Node.js/Socket.io server using `render.yaml`, and Vercel for the React static build with root directory `client`. Cloudinary hosts all uploaded media. Render checks `/api/v1/health`, and `CLIENT_URL` on Render links back to the exact Vercel origin so cross-site refresh cookies work.

### 14. What happens if the backend is down or unreachable?
The frontend never crashes into a blank white screen because pages are wrapped in a React `ErrorBoundary` and use explicit error states. Data screens show a friendly retry card with a clear message instead of infinite spinners, and the `ConnectionStatus` badge shows when Socket.io is reconnecting. Meanwhile, Render monitors `/api/v1/health`, which reports `"degraded"` if MongoDB disconnects.

### 15. What is the future scope?
Planned improvements that are not built yet include OAuth sign-in (GitHub and Google), outbound email delivery for account verification and self-service password reset, multi-round judging brackets with sponsor tracks, a Redis adapter for Socket.io to scale across multiple server instances, and automated Playwright end-to-end tests in GitHub Actions.

---

## 13. Two-Minute Demo Script

| Time | Action | What to Say |
| :--- | :--- | :--- |
| 0:00 - 0:15 | Open `/` (Landing Page) | "DevArena replaces messy spreadsheets, forms, and chat groups for hackathons with one structured web app." |
| 0:15 - 0:30 | Scroll hero -> Click **Explore Hackathons** (`/hackathons`) | "Anyone can browse live and upcoming events, filter by category or mode, search safely, and switch themes." |
| 0:30 - 0:45 | Click **AI Build Sprint** (`/hackathons/ai-build-sprint`) | "Each event shows its banner, live countdown timer, sticky registration panel, tabs for rules, prizes, schedule, announcements, and leaderboard." |
| 0:45 - 1:00 | Click **Sign in** (`/login`) as Participant -> Open **My Team** (`/teams`) | "Auth uses bcrypt plus JWT access tokens in memory and rotating httpOnly refresh cookies. Inside My Team, members use a 6-character invite code and live Socket.io chat." |
| 1:00 - 1:15 | Open **Submissions** (`/submissions/new`) | "The team leader saves drafts with auto-save, validates GitHub and demo links, and uploads Cloudinary media before the deadline locks editing." |
| 1:15 - 1:30 | Switch to **Judge** account -> Open **Judging Queue** (`/judge`) | "Judges only see assigned submissions and cannot score their own team. Sliders and number boxes compute the weighted total live." |
| 1:30 - 1:45 | Open **Leaderboard** (`/hackathons/:id/leaderboard`) | "Once published, DevArena displays the top-three podium, criteria breakdown, tie-breaking rules, and CSV export." |
| 1:45 - 2:00 | Switch to **Admin** (`/admin`) or **Analytics** (`/dashboard/hackathons/:id/analytics`) | "Organizers track progress with Recharts analytics, and admins govern roles safely with full 180-day audit logs." |

---

## 14. If You Forget Everything

DevArena is a complete hackathon platform built with React, Express, MongoDB, Socket.io, and Cloudinary that takes a hackathon from idea to final rankings in one secure web app. Organizers publish events and weighted rubrics, participants register and form teams with invite codes to chat live and submit projects, judges score only assigned teams without conflicts, and admins protect the platform with audit logs. Everything uses strict server-side validation, hashed passwords, short-lived JWTs with rotating cookies, and a clean pure-white-and-ember interface ready for Vercel, Render, and MongoDB Atlas.
