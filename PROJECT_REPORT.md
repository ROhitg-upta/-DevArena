# DevArena — Project & Deployment Report

> Generated from repository source. Contains **no real secrets** — all environment values shown below are placeholders only.

---

## A. File Tree

Top-level layout (excluding `node_modules/`, `dist/`, `.git/`):

```text
DevArena/
├── client/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── components.json
│   ├── index.html
│   ├── jsconfig.json
│   ├── package-lock.json
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── src/
│   ├── .env.example
│   ├── package-lock.json
│   └── package.json
├── .gitignore
├── package.json
├── PROJECT_REPORT.md
├── README.md
└── render.yaml
```

### `server/src/` (3 levels deep)

```text
DevArena/server/src/
├── config/
│   ├── cloudinary.js
│   ├── db.js
│   ├── env.js
│   └── socket.js
├── controllers/
│   ├── admin.controller.js
│   ├── analytics.controller.js
│   ├── announcement.controller.js
│   ├── auth.controller.js
│   ├── chat.controller.js
│   ├── hackathon.controller.js
│   ├── health.controller.js
│   ├── judging.controller.js
│   ├── leaderboard.controller.js
│   ├── notification.controller.js
│   ├── profile.controller.js
│   ├── registration.controller.js
│   ├── rubric.controller.js
│   ├── submission.controller.js
│   └── team.controller.js
├── middlewares/
│   ├── auth.middleware.js
│   ├── error.middleware.js
│   ├── rateLimit.middleware.js
│   ├── requestId.middleware.js
│   ├── role.middleware.js
│   ├── sanitize.middleware.js
│   ├── upload.middleware.js
│   └── validate.middleware.js
├── models/
│   ├── Announcement.js
│   ├── AuditLog.js
│   ├── Hackathon.js
│   ├── JudgeAssignment.js
│   ├── Message.js
│   ├── Notification.js
│   ├── RefreshToken.js
│   ├── Registration.js
│   ├── Rubric.js
│   ├── Score.js
│   ├── Submission.js
│   ├── Team.js
│   └── User.js
├── routes/
│   ├── admin.routes.js
│   ├── analytics.routes.js
│   ├── announcement.routes.js
│   ├── auth.routes.js
│   ├── chat.routes.js
│   ├── hackathon.routes.js
│   ├── health.routes.js
│   ├── index.js
│   ├── judging.routes.js
│   ├── leaderboard.routes.js
│   ├── notification.routes.js
│   ├── profile.routes.js
│   ├── registration.routes.js
│   ├── rubric.routes.js
│   ├── submission.routes.js
│   └── team.routes.js
├── scripts/
│   ├── checkCloudinary.js
│   ├── predeploy.js
│   └── seed.js
├── services/
│   ├── admin.service.js
│   ├── analytics.service.js
│   ├── announcement.service.js
│   ├── audit.service.js
│   ├── auth.service.js
│   ├── chat.service.js
│   ├── hackathon.service.js
│   ├── health.service.js
│   ├── judging.service.js
│   ├── leaderboard.service.js
│   ├── notification.service.js
│   ├── profile.service.js
│   ├── registration.service.js
│   ├── rubric.service.js
│   ├── submission.service.js
│   ├── team.service.js
│   └── token.service.js
├── sockets/
│   ├── auth.js
│   ├── chat.js
│   ├── index.js
│   └── notifications.js
├── utils/
│   ├── apiError.js
│   ├── apiResponse.js
│   ├── asyncHandler.js
│   ├── cloudinaryUpload.js
│   ├── cookie.js
│   └── logger.js
├── validators/
│   ├── admin.validator.js
│   ├── analytics.validator.js
│   ├── announcement.validator.js
│   ├── auth.validator.js
│   ├── hackathon.validator.js
│   ├── health.validator.js
│   ├── judging.validator.js
│   ├── message.validator.js
│   ├── notification.validator.js
│   ├── profile.validator.js
│   ├── registration.validator.js
│   ├── rubric.validator.js
│   ├── submission.validator.js
│   └── team.validator.js
├── app.js
└── server.js
```

### `client/src/` (3 levels deep)

```text
DevArena/client/src/
├── api/
│   ├── admin.api.js
│   ├── analytics.api.js
│   ├── announcement.api.js
│   ├── auth.api.js
│   ├── chat.api.js
│   ├── hackathon.api.js
│   ├── health.api.js
│   ├── judging.api.js
│   ├── notification.api.js
│   ├── profile.api.js
│   ├── registration.api.js
│   ├── submission.api.js
│   └── team.api.js
├── components/
│   ├── analytics/
│   │   └── ProgressRing.jsx
│   ├── announcements/
│   │   └── AnnouncementsFeed.jsx
│   ├── auth/
│   │   ├── GuestRoute.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── RoleGuard.jsx
│   ├── hackathons/
│   │   ├── ConfirmDialog.jsx
│   │   ├── CountdownTimer.jsx
│   │   ├── EmptyState.jsx
│   │   ├── HackathonCard.jsx
│   │   ├── HackathonCardSkeleton.jsx
│   │   ├── HackathonForm.jsx
│   │   ├── Pagination.jsx
│   │   └── StatusBadge.jsx
│   ├── judging/
│   │   └── LeaderboardView.jsx
│   ├── layout/
│   │   ├── AppLayout.jsx
│   │   ├── ConnectionStatus.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── Footer.jsx
│   │   └── Navbar.jsx
│   ├── notifications/
│   │   └── NotificationBell.jsx
│   ├── submissions/
│   │   ├── CompletenessMeter.jsx
│   │   ├── ProjectPreviewCard.jsx
│   │   ├── ScreenshotGallery.jsx
│   │   ├── TeamSubmissionCard.jsx
│   │   └── ThumbnailUploader.jsx
│   ├── teams/
│   │   ├── CreateTeamDialog.jsx
│   │   ├── InviteCodeCard.jsx
│   │   ├── JoinTeamDialog.jsx
│   │   ├── RegistrationPanel.jsx
│   │   ├── TeamCapacityBar.jsx
│   │   ├── TeamChatPanel.jsx
│   │   └── TransferLeaderDialog.jsx
│   └── ui/
│       ├── avatar.jsx
│       ├── badge.jsx
│       ├── button.jsx
│       ├── card.jsx
│       ├── dropdown-menu.jsx
│       ├── input.jsx
│       ├── label.jsx
│       ├── responsive-modal.jsx
│       └── textarea.jsx
├── context/
│   ├── AuthContext.jsx
│   ├── SocketContext.jsx
│   └── ToastContext.jsx
├── hooks/
│   └── useAuth.js
├── lib/
│   ├── axios.js
│   ├── cloudinaryUrl.js
│   ├── socket.js
│   └── utils.js
├── pages/
│   ├── AdminDashboardPage.jsx
│   ├── CreateHackathonPage.jsx
│   ├── EditHackathonPage.jsx
│   ├── HackathonDetailPage.jsx
│   ├── HackathonsPage.jsx
│   ├── HomePage.jsx
│   ├── JudgeDashboardPage.jsx
│   ├── JudgeManagementPage.jsx
│   ├── LeaderboardPage.jsx
│   ├── LoginPage.jsx
│   ├── MyTeamPage.jsx
│   ├── NotFoundPage.jsx
│   ├── NotificationsPage.jsx
│   ├── OrganizerAnalyticsPage.jsx
│   ├── OrganizerDashboardPage.jsx
│   ├── OrganizerResultsPage.jsx
│   ├── OrganizerSubmissionsPage.jsx
│   ├── OrganizerTeamsPage.jsx
│   ├── ProfilePage.jsx
│   ├── ProjectDetailPage.jsx
│   ├── RegisterPage.jsx
│   ├── RubricBuilderPage.jsx
│   ├── ScoringWorkspacePage.jsx
│   └── SubmissionWorkspacePage.jsx
├── routes/
├── App.jsx
├── index.css
└── main.jsx
```

---

## B. Backend API Routes (`/api/v1`)

> Note: `requireRole(...)` always permits `admin` in addition to the listed role(s). Service-layer checks enforce ownership/membership where noted.

| Method | Path | Auth / Role Required |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public (checks DB state; `503` if DB disconnected with `MONGODB_URI` set) |
| `POST` | `/api/v1/auth/register` | Public (rate limited) |
| `POST` | `/api/v1/auth/login` | Public (rate limited) |
| `POST` | `/api/v1/auth/refresh` | Refresh cookie (`httpOnly`) |
| `POST` | `/api/v1/auth/logout` | Public / cookie |
| `GET` | `/api/v1/auth/me` | Auth (`requireAuth`) |
| `GET` | `/api/v1/users/me` | Auth |
| `PATCH` | `/api/v1/users/me` | Auth |
| `PATCH` | `/api/v1/users/me/avatar` | Auth (multipart `avatar`, max 2 MB) |
| `GET` | `/api/v1/hackathons` | Public (excludes drafts) |
| `GET` | `/api/v1/hackathons/mine` | Auth + `organizer` / `admin` |
| `GET` | `/api/v1/hackathons/:slug` | Optional Auth (drafts owner/admin only) |
| `POST` | `/api/v1/hackathons` | Auth + `organizer` / `admin` (rate limited) |
| `PATCH` | `/api/v1/hackathons/:id` | Auth + `organizer` (owner) / `admin` (rate limited) |
| `PATCH` | `/api/v1/hackathons/:id/publish` | Auth + `organizer` (owner) / `admin` (rate limited) |
| `PATCH` | `/api/v1/hackathons/:id/cancel` | Auth + `organizer` (owner) / `admin` (rate limited) |
| `PATCH` | `/api/v1/hackathons/:id/banner` | Auth + `organizer` (owner) / `admin` (multipart `banner`, max 3 MB) |
| `DELETE` | `/api/v1/hackathons/:id` | Auth + `organizer` (owner) / `admin` (blocked if registrations exist) |
| `POST` | `/api/v1/hackathons/:hackathonId/register` | Auth |
| `DELETE` | `/api/v1/hackathons/:hackathonId/register` | Auth |
| `GET` | `/api/v1/hackathons/:hackathonId/registrations/me` | Auth |
| `GET` | `/api/v1/hackathons/:hackathonId/teams` | Auth + `organizer` / `admin` |
| `POST` | `/api/v1/teams` | Auth (rate limited) |
| `GET` | `/api/v1/teams/me` | Auth |
| `GET` | `/api/v1/teams/:id` | Auth (member / organizer / admin) |
| `POST` | `/api/v1/teams/join` | Auth (rate limited) |
| `POST` | `/api/v1/teams/:id/leave` | Auth (rate limited) |
| `PATCH` | `/api/v1/teams/:id/lock` | Auth (leader / admin; rate limited) |
| `PATCH` | `/api/v1/teams/:id/transfer-leader` | Auth (leader / admin; rate limited) |
| `DELETE` | `/api/v1/teams/:id/members/:userId` | Auth (leader / admin; rate limited) |
| `POST` | `/api/v1/teams/:id/regenerate-invite` | Auth (leader / admin; rate limited) |
| `GET` | `/api/v1/submissions/me` | Auth |
| `POST` | `/api/v1/submissions` | Auth (team leader) |
| `GET` | `/api/v1/submissions/:id` | Optional Auth (drafts/disqualified restricted) |
| `PATCH` | `/api/v1/submissions/:id` | Auth (team leader; before deadline) |
| `POST` | `/api/v1/submissions/:id/submit` | Auth (team leader; before deadline) |
| `POST` | `/api/v1/submissions/:id/thumbnail` | Auth (team leader; max 3 MB) |
| `POST` | `/api/v1/submissions/:id/screenshots` | Auth (team leader; max 5 × 3 MB) |
| `DELETE` | `/api/v1/submissions/:id/screenshots/:publicId` | Auth (team leader) |
| `PATCH` | `/api/v1/submissions/:id/disqualify` | Auth + `admin` only |
| `GET` | `/api/v1/hackathons/:hackathonId/submissions` | Auth + `organizer` / `admin` |
| `GET` | `/api/v1/hackathons/:hackathonId/rubric` | Optional Auth |
| `PUT` | `/api/v1/hackathons/:hackathonId/rubric` | Auth + `organizer` (owner) / `admin` (locked after first score) |
| `GET` | `/api/v1/hackathons/:hackathonId/judges` | Auth + `organizer` (owner) / `admin` |
| `POST` | `/api/v1/hackathons/:hackathonId/judges` | Auth + `organizer` (owner) / `admin` |
| `DELETE` | `/api/v1/hackathons/:hackathonId/judges/:judgeId` | Auth + `organizer` (owner) / `admin` |
| `GET` | `/api/v1/judge/assignments` | Auth + `judge` / `admin` |
| `GET` | `/api/v1/judge/submissions/:submissionId` | Auth + `judge` (assigned) / `admin` |
| `POST` | `/api/v1/judge/submissions/:submissionId/score` | Auth + `judge` (assigned; rate limited) |
| `PATCH` | `/api/v1/judge/scores/:scoreId/submit` | Auth + `judge` (owner; rate limited) |
| `PATCH` | `/api/v1/judge/scores/:scoreId/reopen` | Auth + `admin` only |
| `GET` | `/api/v1/hackathons/:hackathonId/leaderboard` | Optional Auth (hidden until results published unless organizer/admin) |
| `PATCH` | `/api/v1/hackathons/:hackathonId/results/publish` | Auth + `organizer` (owner) / `admin` |
| `GET` | `/api/v1/hackathons/:hackathonId/leaderboard/export` | Auth + `organizer` (owner) / `admin` (CSV) |
| `GET` | `/api/v1/hackathons/:hackathonId/announcements` | Optional Auth (drafts owner/admin only) |
| `POST` | `/api/v1/hackathons/:hackathonId/announcements` | Auth + `organizer` (owner) / `admin` |
| `PATCH` | `/api/v1/announcements/:id` | Auth + `organizer` (owner) / `admin` |
| `DELETE` | `/api/v1/announcements/:id` | Auth + `organizer` (owner) / `admin` |
| `GET` | `/api/v1/teams/:teamId/messages` | Auth (current team member only) |
| `PATCH` | `/api/v1/messages/:id` | Auth (sender only, within 10 min) |
| `DELETE` | `/api/v1/messages/:id` | Auth (sender only, soft-delete) |
| `GET` | `/api/v1/notifications` | Auth (own notifications) |
| `GET` | `/api/v1/notifications/unread-count` | Auth (own count) |
| `PATCH` | `/api/v1/notifications/read-all` | Auth (own notifications) |
| `PATCH` | `/api/v1/notifications/:id/read` | Auth (own notification) |
| `GET` | `/api/v1/hackathons/:id/analytics` | Auth + `organizer` (owner) / `admin` |
| `GET` | `/api/v1/admin/stats` | Auth + `admin` only |
| `GET` | `/api/v1/admin/users` | Auth + `admin` only |
| `PATCH` | `/api/v1/admin/users/:id/role` | Auth + `admin` only |
| `PATCH` | `/api/v1/admin/users/:id/status` | Auth + `admin` only |
| `GET` | `/api/v1/admin/hackathons` | Auth + `admin` only |
| `GET` | `/api/v1/admin/audit-logs` | Auth + `admin` only |

---

## C. Frontend Routes (`client/src/App.jsx`)

All page components are code-split via `React.lazy` + `Suspense`, wrapped in `<ErrorBoundary>`.

| Path | Component | Route / Role Guard |
| :--- | :--- | :--- |
| `/` | `HomePage` | Public |
| `/hackathons` | `HackathonsPage` | Public |
| `/hackathons/:slug` | `HackathonDetailPage` | Public |
| `/hackathons/:hackathonId/leaderboard` | `LeaderboardPage` | Public (gated by API until published) |
| `/projects/:id` | `ProjectDetailPage` | Public (submitted only) |
| `/login` | `LoginPage` | `GuestRoute` |
| `/register` | `RegisterPage` | `GuestRoute` |
| `/profile` | `ProfilePage` | `ProtectedRoute` (any authenticated user) |
| `/notifications` | `NotificationsPage` | `ProtectedRoute` |
| `/teams` | `MyTeamPage` | `ProtectedRoute` |
| `/submissions/new` | `SubmissionWorkspacePage` | `ProtectedRoute` |
| `/submissions/:id/edit` | `SubmissionWorkspacePage` | `ProtectedRoute` |
| `/dashboard/hackathons` | `OrganizerDashboardPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/dashboard/hackathons/new` | `CreateHackathonPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/dashboard/hackathons/:slug/edit` | `EditHackathonPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/dashboard/hackathons/:hackathonId/teams` | `OrganizerTeamsPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/dashboard/hackathons/:hackathonId/submissions` | `OrganizerSubmissionsPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/dashboard/hackathons/:hackathonId/rubric` | `RubricBuilderPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/dashboard/hackathons/:hackathonId/judges` | `JudgeManagementPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/dashboard/hackathons/:hackathonId/results` | `OrganizerResultsPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/dashboard/hackathons/:hackathonId/analytics` | `OrganizerAnalyticsPage` | `ProtectedRoute` + `RoleGuard(['organizer'])` |
| `/judge` | `JudgeDashboardPage` | `ProtectedRoute` + `RoleGuard(['judge'])` |
| `/judge/submissions/:submissionId` | `ScoringWorkspacePage` | `ProtectedRoute` + `RoleGuard(['judge'])` |
| `/admin` | `AdminDashboardPage` | `ProtectedRoute` + `RoleGuard(['admin'])` |
| `*` | `NotFoundPage` | Public fallback |

*(Note: `RoleGuard` grants `admin` access to all guarded routes.)*

---

## D. Environment Variables (Placeholders Only)

### Server (`server/.env`)

| Variable | Required | Where to Get It | Example Placeholder |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Optional (default `development`) | Set manually (`production` on Render) | `development` |
| `PORT` | Optional (default `5000`) | Render injects automatically or set manually | `5000` |
| `CLIENT_URL` | Required in prod | Local URL or deployed Vercel origin (no trailing slash) | `http://localhost:5173` |
| `MONGODB_URI` | Required in prod | MongoDB Atlas → Clusters → Connect → Drivers | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/devarena?retryWrites=true&w=majority` |
| `JWT_ACCESS_SECRET` | Required in prod (32+ chars) | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` or Render `generateValue` | `replace_with_a_strong_access_secret_min_32_chars` |
| `JWT_REFRESH_SECRET` | Required in prod (32+ chars) | Distinct random secret (same generator or Render `generateValue`) | `replace_with_a_strong_refresh_secret_min_32_chars` |
| `JWT_ACCESS_EXPIRES_IN` | Optional (default `15m`) | Token config | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Optional (default `7d`) | Token config | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Required for uploads | Cloudinary Dashboard → Cloud Name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Required for uploads | Cloudinary Dashboard → Go to API Keys | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Required for uploads | Cloudinary Dashboard → Go to API Keys | `your_api_secret` |
| `RATE_LIMIT_WINDOW_MS` | Optional (default `900000`) | 15-minute window in ms | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | Optional (default `100`) | Max requests per IP per window (skips `/api/v1/health`) | `100` |
| `SEED_DEMO_PASSWORD` | Optional | Used only by `npm --prefix server run seed` | `replace_with_demo_seed_password` |

### Client (`client/.env`)

| Variable | Required | Where to Get It | Example Placeholder |
| :--- | :---: | :--- | :--- |
| `VITE_API_BASE_URL` | Required in prod | Render URL **including `/api/v1`** | `https://<your-render-service>.onrender.com/api/v1` |
| `VITE_SOCKET_URL` | Required in prod | Render root origin (**no `/api/v1`**) | `https://<your-render-service>.onrender.com` |
| `VITE_APP_NAME` | Optional | App branding | `DevArena` |

---

## E. Database Collections & Key Indexes

| Collection (Model) | Key Indexes & Constraints |
| :--- | :--- |
| `users` (`User`) | `email` (unique), `role`, `{ role: 1, isActive: 1 }` |
| `refreshtokens` (`RefreshToken`) | `tokenHash` (unique), `user`, `familyId`, `{ user: 1, revokedAt: 1 }`, `expiresAt` (TTL `0s`) |
| `hackathons` (`Hackathon`) | `slug` (unique), `mode`, `organizer`, `status`, `resultsPublished`, `{ status: 1, startDate: 1 }`, `{ organizer: 1, createdAt: -1 }`, `tags`, `{ prizePool: -1, createdAt: -1 }` |
| `registrations` (`Registration`) | `user`, `hackathon`, `status`, `{ user: 1, hackathon: 1 }` (unique), `{ hackathon: 1, status: 1 }` |
| `teams` (`Team`) | `inviteCode` (unique), `hackathon`, `leader`, `status`, `{ hackathon: 1, nameLower: 1 }` (unique), `{ hackathon: 1, 'members.user': 1 }` |
| `submissions` (`Submission`) | `hackathon`, `team`, `status`, `{ team: 1, hackathon: 1 }` (unique), `{ hackathon: 1, status: 1, submittedAt: -1 }` |
| `rubrics` (`Rubric`) | `hackathon` (unique), `isPublished` |
| `judgeassignments` (`JudgeAssignment`) | `hackathon`, `judge`, `status`, `{ hackathon: 1, judge: 1 }` (unique) |
| `scores` (`Score`) | `hackathon`, `submission`, `judge`, `status`, `{ submission: 1, judge: 1 }` (unique), `{ hackathon: 1, status: 1 }` |
| `announcements` (`Announcement`) | `hackathon`, `pinned`, `{ hackathon: 1, pinned: -1, createdAt: -1 }` |
| `messages` (`Message`) | `team`, `{ team: 1, createdAt: 1 }`, `{ team: 1, _id: -1 }` |
| `notifications` (`Notification`) | `user`, `type`, `{ user: 1, readAt: 1, createdAt: -1 }`, `createdAt` (TTL **90 days**) |
| `auditlogs` (`AuditLog`) | `actor`, `action`, `entityType`, `{ createdAt: -1 }`, `{ action: 1, createdAt: -1 }`, `{ actor: 1, createdAt: -1 }`, `{ entityType: 1, entityId: 1 }`, `createdAt` (TTL **180 days**) |

---

## F. Seed Accounts

Created idempotently via `npm --prefix server run seed`. All seeded accounts share the password configured in **`SEED_DEMO_PASSWORD`** (never commit real passwords).

| Role | Email |
| :--- | :--- |
| Admin | `admin@devarena.dev` |
| Organizer | `organizer@devarena.dev` |
| Judge | `judge@devarena.dev` |
| Participant (PulseLabs leader) | `alex@devarena.dev` |
| Participant (PulseLabs member) | `priya@devarena.dev` |
| Participant (OrbitSync leader) | `sam@devarena.dev` |
| Participant (OrbitSync member) | `maya@devarena.dev` |

---

## G. npm Scripts

| Scope | Script | Command |
| :--- | :--- | :--- |
| **Root** | `install:all` | `npm --prefix server install && npm --prefix client install` |
| **Root** | `dev:server` | `npm --prefix server run dev` |
| **Root** | `dev:client` | `npm --prefix client run dev` |
| **Root** | `start:server` | `npm --prefix server run start` |
| **Root** | `build:client` | `npm --prefix client run build` |
| **Root** | `check:server` | `npm --prefix server run check` |
| **Root** | `predeploy` | `node server/src/scripts/predeploy.js` |
| **Root** | `build` | `npm run check:server && npm run build:client` |
| **Server** | `dev` | `node --watch src/server.js` |
| **Server** | `start` | `node src/server.js` |
| **Server** | `seed` | `node src/scripts/seed.js` |
| **Server** | `check:cloudinary` | `node src/scripts/checkCloudinary.js` |
| **Server** | `check` | Syntax-checks every `.js` file under `server/src` |
| **Client** | `dev` | `vite` |
| **Client** | `build` | `vite build` |
| **Client** | `preview` | `vite preview` |

---

## H. Known Limitations, TODOs & Commit Count

- **Git Commit Count:** **70 commits** on `main` (including the final deploy-prep and report commits; clean history with zero force-pushes).
- **Code TODO/FIXME/HACK markers:** `0` across `server/src` and `client/src`.
- **Known Limitations / Pre-Deploy Items:**
  - `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` are still empty in local `server/.env` (avatar, banner, thumbnail, and screenshot uploads require both keys).
  - Socket.io runs single-instance in-memory state (add a Redis adapter for horizontal scaling across multiple Render instances).
  - Chat rate limiting (`10 msg / 10s`) uses an in-memory map (per process).
  - No automated Playwright E2E browser suite or GitHub Actions CI pipeline yet.
  - No live OAuth or email verification delivery provider integrated yet.
  - Free-tier Render web services spin down after inactivity (expect cold starts on first request).

---

## I. Deployment Checklist (Render + Vercel)

### Verified Production Settings
- **Cookies (`server/src/utils/cookie.js`):** `httpOnly: true`, `sameSite: 'none'` and `secure: true` when `NODE_ENV=production` (`sameSite: 'lax'`, `secure: false` in dev).
- **CORS (`server/src/app.js` & `server/src/config/socket.js`):** Strict allowlist from `CLIENT_URL` (trailing slashes stripped, wildcard `*` rejected in production, unknown origins rejected with `403`).
- **Socket.io (`server/src/config/socket.js`):** Explicit `transports: ['websocket', 'polling']`, `pingTimeout: 60000`, `credentials: true` — compatible behind Render's TLS proxy (`trust proxy: 1`).
- **Health Check (`server/src/services/health.service.js`):** `GET /api/v1/health` checks MongoDB `readyState === 1` (`503` if disconnected when `MONGODB_URI` is set) and reports `cloudinaryConfigured: true` only when all 3 Cloudinary vars are non-empty.
- **Gitignore:** `.env`, `server/.env`, and `client/.env` are all explicitly ignored.

### Step-by-Step Checklist
1. **Paste Cloudinary keys locally:** Fill `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `server/.env`, then run:
   ```bash
   npm run predeploy
   ```
   Confirm **5/5 PASS**.
2. **Deploy Backend on Render:** Create a Blueprint / Web Service from this repo using `render.yaml` (`rootDir: server`, `buildCommand: npm ci`, `startCommand: npm start`, `healthCheckPath: /api/v1/health`) and configure:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `CLIENT_URL=https://<your-vercel-domain>.vercel.app` (update once Vercel gives your URL; no trailing slash)
   - `MONGODB_URI=****` (Atlas SRV URI with `/devarena`)
   - `JWT_ACCESS_SECRET=****` (auto-generated by Render or 32+ chars)
   - `JWT_REFRESH_SECRET=****` (auto-generated by Render or 32+ chars)
   - `JWT_ACCESS_EXPIRES_IN=15m`
   - `JWT_REFRESH_EXPIRES_IN=7d`
   - `CLOUDINARY_CLOUD_NAME=<your_cloud_name>`
   - `CLOUDINARY_API_KEY=****`
   - `CLOUDINARY_API_SECRET=****`
   - `RATE_LIMIT_WINDOW_MS=900000`
   - `RATE_LIMIT_MAX_REQUESTS=100`
3. **Deploy Frontend on Vercel:** Import the repository with **Root Directory = `client`** (reads `client/vercel.json` for SPA rewrites, immutable `/assets/*` caching, and security headers) and set:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1` (**must include `/api/v1`**)
   - `VITE_SOCKET_URL=https://<your-render-service>.onrender.com` (**root origin only**)
   - `VITE_APP_NAME=DevArena`
4. **Update Render `CLIENT_URL`** to your exact Vercel URL and redeploy Render.
5. **Post-Deploy Verification:**
   - Check `<RENDER_URL>/api/v1/health` → `database: "connected"`, `cloudinaryConfigured: true`
   - Test login, page reload (cross-site refresh cookie), avatar/banner upload, live Socket.io team chat, leaderboard publishing, and Admin Console
   - Update `README.md` with the live Vercel URL and screenshots under `docs/screenshots/`
