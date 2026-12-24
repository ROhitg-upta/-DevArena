# 05 — Page Redesign Specifications (All 24 Pages)

## App Shell Decision: **Dual Shell** (Top Nav for Public / Sidebar Shell for Dashboards)

- **Public / Editorial Routes (`/`, `/hackathons`, `/hackathons/:slug`, `/hackathons/:id/leaderboard`, `/projects/:id`):** Sticky `56px` Top `Navbar` + full-bleed sections + rich 4-column `Footer`. *Reason: Maximizes horizontal canvas for hero banners, carousels, and showcase galleries.*
- **Logged-in Workspace Routes (`/dashboard/*`, `/judge/*`, `/admin`, `/teams`, `/submissions/*`, `/notifications`, `/profile`):** Persistent `240px` collapsible left `Sidebar` (`64px` icon rail on `lg+`, drawer sheet on `<1024px`) + slim `56px` utility Top Bar (`Breadcrumbs`, `⌘K` search trigger, `ConnectionStatus`, `NotificationBell`, `Avatar` menu). *Reason: Eliminates disconnected "Back to Dashboard" links and exposes event sub-nav (`Teams / Projects / Rubric / Judges / Results / Analytics`) in one click.*
- **Auth Routes (`/login`, `/register`):** Standalone split-screen shell (no Navbar clutter, only `<DevArenaLogo />` link home). *Reason: Eliminates distraction during conversion.*

> Existing routes, API endpoints, and role guards remain **100% unchanged**.

---

## 1. Landing / Home (`HomePage.jsx`, `/`)

- **Purpose:** Convert visitors into participants and organizers; communicate funded-SaaS product quality in 3 seconds.
- **ASCII Wireframe:**
```text
+------------------------------------------------------------------+
| [Logo]     Hackathons  Leaderboards  For Organizers  [⌘K] [In] [Host] |
+------------------------------------------------------------------+
|  (Arena grid + subtle single ember top glow)                     |
|         [ LIVE SEASON · 2027 BUILDERS OPEN ]                     |
|         Run high-signal hackathons                               |
|         from kickoff to final podium.                            |
|         Subcopy (max 560px, crisp secondary ink)                 |
|         [ Explore Hackathons ]   [ Host a Hackathon -> ]         |
|  +------------------------------------------------------------+  |
|  | Interactive / Layered Product Preview Frame                |  |
|  | [Sidebar mini] [Live Podium #1 #2 #3] [Chat toast pill]    |  |
|  +------------------------------------------------------------+  |
+------------------------------------------------------------------+
|   14,200+ Builders  |  $480K+ Prizes  |  120+ Events  |  99.9%   |
+------------------------------------------------------------------+
| Featured Hackathons  [<-] [->]                  [View all ->]    |
| [ Flagship Card (featured) ] [ Live Card ] [ Upcoming Card ]     |
+------------------------------------------------------------------+
| How It Works — 3 Steps                                           |
| (01) Launch & Invite   -->  (02) Build & Submit  --> (03) Judge  |
+------------------------------------------------------------------+
| Built for Every Role (Bento Grid, asymmetric 12-col)             |
| [ Organizer Console (7 col) ]  [ Participant Lobby (5 col) ]     |
| [ Live Judge Workspace (5 col) ] [ Real-Time Arena (7 col) ]     |
+------------------------------------------------------------------+
| Live Leaderboard Preview (Top 3 interactive snippet + breakdown) |
+------------------------------------------------------------------+
| Social Proof (3 crisp organizer/judge quote cards, no stock ads) |
+------------------------------------------------------------------+
| Final CTA Band: "Ready to run your next arena?" [Dual CTAs]      |
+------------------------------------------------------------------+
| Rich 4-Column Footer                                             |
+------------------------------------------------------------------+
```
- **Sections in Order:** (1) Hero with badge, `Space Grotesk 64px` headline, dual CTA, layered app preview frame; (2) Animated stats bar (count-up on view; real aggregate from public events or clearly marked demo counters until public stats endpoint exists); (3) Featured hackathons horizontal carousel (`listHackathonsApi({ sort: 'prizePool', limit: 6 })`); (4) How It Works 3-step horizontal rail; (5) Role-based Bento Grid (Organizer, Participant, Judge, Real-Time Arena); (6) Interactive Live Leaderboard Preview; (7) Social proof quote strip (clearly attributed demo/partner quotes — no fake celebrity names); (8) Final CTA card with subtle ember hairline; (9) Rich 4-column `Footer`.
- **Components Used:** `Navbar`, `Button`, `Badge`, `HackathonCard` (`featured`), `AvatarGroup`, `LeaderboardView` (compact preview), `Footer`.
- **States:** Carousel skeleton cards while fetching; hides Featured row gracefully or shows empty callout if zero published events; API errors fail silently on marketing sections without breaking the hero.
- **Mobile (`360px`):** Display `40px`, stacked full-width CTAs, preview mockup crops cleanly (`overflow-hidden`), featured row becomes horizontal snap-scroll carousel (`snap-x snap-mandatory`), bento collapses to 1-col.
- **Signature "Wow" Element:** Layered dark-glass-free **live UI preview frame** angled slightly (`perspective(1200px) rotateX(6deg)` straightening to `0deg` on scroll) showing a live podium + team chat + countdown inside the hero. *(Removes the Module 1 badge, API health card, and syllabus cards completely!)*

---

## 2. Hackathons Listing (`HackathonsPage.jsx`, `/hackathons`)

- **Purpose:** Fast event discovery with crisp multi-filter browsing.
- **ASCII Wireframe:**
```text
+------------------------------------------------------------------+
| [PageHeader] Explore Hackathons              [+ Host Hackathon]  |
+------------------------------------------------------------------+
| Flagship Spotlight Row (2-col wide card + 1-col Live Now stack)  |
+------------------------------------------------------------------+
| [STICKY] [Search input (⌘K)] [Mode v] [Time v] [Status v] [Sort] |
|          Active chips: [Online x] [Upcoming x]  [Clear all]      |
+------------------------------------------------------------------+
| [HackathonCard]  [HackathonCard]  [HackathonCard]                |
| [HackathonCard]  [HackathonCard]  [HackathonCard]                |
+------------------------------------------------------------------+
| [Pagination: Page 1 of 4 · 36 events]                            |
+------------------------------------------------------------------+
```
- **Sections:** `PageHeader`, Featured row (top prize / live events when unfiltered on page 1), sticky glass-subtle filter bar (`top-14 z-20`) with Radix `Select` pills + debounced search + active removable chips, 3-column `HackathonCard` grid, `Pagination`.
- **Card Anatomy:** `16:9` banner or `GeneratedBanner` → top-left `StatusBadge` + mode pill → theme kicker (`overline`) → title (`h3`) → 2-line clamp description → footer meta row (`Prize` mono bold, `Dates`, `Team size`, `AvatarGroup` + reg count).
- **States:** Shimmer `HackathonCardSkeleton` (6 cards), illustrated `EmptyState` with reset filter CTA, retry error banner.
- **Mobile (`360px`):** Sticky search row + `"Filters"` trigger button opening bottom `Sheet` (mode, timeframe, status, sort) so cards stay visible immediately.
- **Wow Element:** Smooth `layout` reflow + active filter chips + flagship spotlight banner card.

---

## 3. Hackathon Detail (`HackathonDetailPage.jsx`, `/hackathons/:slug`)

- **Purpose:** Event hub driving registration, team formation, and live event participation.
- **ASCII Wireframe:**
```text
+------------------------------------------------------------------+
| [Full-bleed 21:8 Banner / GeneratedBanner with clean scrim]      |
| [LIVE] [ONLINE] · Theme Kicker                                   |
| Event Title (Space Grotesk 40px)       [Leaderboard] [Edit]      |
+------------------------------------------------------------------+
| [STICKY TABS] Overview | Rules | Prizes | Schedule | Teams* |    |
|               Announcements | Leaderboard                        |
+-------------------------------------------+----------------------+
|  Active Tab Content (8 cols)              | [STICKY RAIL 4 cols] |
|  - Overview: Narrative + Tag pills        | RegistrationCard     |
|  - Rules: Numbered architectural list     |  Countdown (mono)    |
|  - Prizes: Tier cards (1st/2nd/3rd/Bonus) |  [Register / Team]   |
|  - Schedule: Vertical Timeline component  | Key Facts Grid       |
|  - Announcements: Live pinned feed        | Organizer Card       |
|  - Leaderboard: Inline preview / CTA      |                      |
+-------------------------------------------+----------------------+
```
*(Teams tab links directly to organizer view for organizers/admins or shows team-count summary + CTA to `/teams` for registered builders.)*
- **Sections:** Edge-to-edge banner hero with dark bottom vignette for guaranteed contrast, sticky underline `Tabs` (`top-14`), 8/4 asymmetric split with sticky right registration & facts rail (`top-32`).
- **States:** Full hero + rail skeleton; 404/private draft empty state with retry; announcements error isolated inside its tab.
- **Mobile (`360px`):** Banner `16:10`, horizontal scrollable tab rail, registration card moves above tabs + **sticky bottom CTA bar** (`Register now` + mono countdown) respecting safe area.
- **Wow Element:** Broadcast-style `JetBrains Mono` segmented countdown (`04D : 12H : 09M : 33S`) inside the elevated registration card + crisp vertical `Timeline` milestone rail (`Registration Closes` → `Kickoff` → `Submission Freeze` → `Judging` → `Results`).

---

## 4. Auth Pages (`LoginPage.jsx` `/login`, `RegisterPage.jsx` `/register`)

- **Purpose:** High-trust, distraction-free onboarding.
- **ASCII Wireframe:**
```text
+-------------------------------+----------------------------------+
| [Logo]                        |  (Obsidian + Arena Grid + Glow)  |
|                               |                                  |
|  Welcome back                 |  "Ship something worth judging." |
|  Sign in to DevArena          |                                  |
|                               |  +----------------------------+  |
|  [Email Input]                |  | Mini Live Event Snapshot   |  |
|  [Password Input + Eye]       |  | 42 teams · $15K · 18h left |  |
|  [   Sign in   ]              |  +----------------------------+  |
|                               |                                  |
|  New here? Create account ->  |  Organizer quote + verified mark |
+-------------------------------+----------------------------------+
```
- **Register additions:** Segmented role selector cards (`Participant` vs `Organizer`) with crisp `16px` icon, live **4-segment password strength bar** (`Weak / Fair / Good / Strong`), inline field-level Zod validation errors.
- **States:** Inline error banner with `AlertCircle`, button loading spinner keeping width fixed, password show/hide accessible button.
- **Mobile (`360px`):** Brand panel hides; clean top `<DevArenaLogo />` + form centered with comfortable `px-5 py-10` breathing room and `16px` input font.
- **Wow Element:** Architectural split-screen brand panel featuring a live-feeling mini event telemetry card on subtle dot grid.

---

## 5. Profile Settings (`ProfilePage.jsx`, `/profile`)

- **Purpose:** Personal builder identity, avatar management, and account metadata.
- **ASCII Wireframe:**
```text
+------------------------------------------------------------------+
| [Sidebar] | [PageHeader] Profile Settings                        |
|           | [Profile Hero Card: 88px Avatar + Upload | Bio |     |
|           |  Role & Verified Badges | Quick Stats Strip ]        |
|           | [Tabs] General | Security & Appearance               |
|           |   2-col Form (Name, College, GitHub, Bio + counter)  |
|           |   [Discard] [Save changes] (dirty-state bar)         |
+------------------------------------------------------------------+
```
- **States:** Avatar upload spinner overlay on image circle, inline Zod errors, dirty-state save cue, success toast.
- **Mobile (`360px`):** Centered avatar stack, 1-col form fields, full-width Save button.
- **Wow Element:** Profile completeness strip + deterministic seeded avatar colors + live appearance preference preview (Light / Dark / System).

---

## 6. Notifications (`NotificationsPage.jsx`, `/notifications`)

- **Purpose:** Unified real-time activity inbox.
- **Layout:** Inside Sidebar shell → `PageHeader` (`Mark all read` action) → underlined `Tabs` (`All`, `Unread` with mono count badge) + category chips (`Announcements`, `Teams`, `Judging`, `System`) → grouped date headers (`Today`, `Yesterday`, `Earlier`) with crisp left ember unread bar (`2px`) + `Pagination`.
- **States:** Shimmer row skeletons, illustrated bell `EmptyState`, retry error.
- **Mobile (`360px`):** Compact rows wrapping badge cleanly below title; horizontal scroll chips.
- **Wow Element:** Smooth real-time top insertion animation when Socket.io pushes a new notification.

---

## 7. My Teams & Live Chat (`MyTeamPage.jsx`, `/teams`)

- **Purpose:** Participant home base combining team management, submission status, and real-time collaboration without burying chat.
- **ASCII Wireframe:**
```text
+------------------------------------------------------------------+
| [Sidebar] | [PageHeader] My Teams      [Join w/ Code] [Team v]   |
|           | [Compact Team Banner: Name, Status, Event Countdown] |
|           | [TeamSubmissionCard: completeness bar + Open button] |
|           +------------------------+-----------------------------+
|           | LEFT RAIL (5 cols)     | RIGHT PANE (7 cols)         |
|           | InviteCodeCard (mono)  | TeamChatPanel               |
|           | TeamCapacityBar        |  Header: Online · Live dot  |
|           | Roster Cards + dot     |  Scrollable grouped feed    |
|           | [Lock] [Transfer] [Out]|  Typing + Sticky Composer   |
|           +------------------------+-----------------------------+
+------------------------------------------------------------------+
```
- **Components:** `Segmented` team switcher (when >1 team), `InviteCodeCard` (`JetBrains Mono` spaced code + `CopyButton` + regenerate confirm), `TeamCapacityBar`, `Avatar` with live emerald online dot, `TeamChatPanel` (full height `min-h-[520px] lg:h-[calc(100dvh-280px)]`), `ResponsiveModal` dialogs for Join / Transfer / Lock / Remove.
- **States:** Optimistic join/leave with rollback, optimistic chat send with retry/discard, removed-member lockout banner, empty chat starter prompt chips (`"Share repo link"`, `"Divide tasks"`, `"Prep demo"`).
- **Mobile (`360px`):** Switchable `Tabs` (`Overview & Roster` | `Team Chat`) so chat fills the mobile viewport cleanly above the keyboard with `16px` input text and `safe-area-inset-bottom`.
- **Wow Element:** True Slack/Linear **side-by-side workspace split** keeping roster presence and live chat visible simultaneously on desktop.

---

## 8. Submission Workspace (`SubmissionWorkspacePage.jsx`, `/submissions/new`, `/submissions/:id/edit`)

- **Purpose:** Focused, autosaving 5-step project submission studio.
- **ASCII Wireframe:**
```text
+------------------------------------------------------------------+
| [Sidebar] | Header: Title + Status + Countdown + "Saved 2s ago"  |
|           | [Connected Stepper: (1)---(2)---(3)---(4)---(5)]     |
|           +-----------------------------+------------------------+
|           | Active Step Form (8 cols)   | STICKY RAIL (4 cols)   |
|           | Basics / Problem / Links /  | CompletenessMeter      |
|           | Media / Final Review        | Live ProjectPreviewCard|
|           | [<- Back]   [Save] [Next ->]| (exact judge view!)    |
|           +-----------------------------+------------------------+
+------------------------------------------------------------------+
```
- **States:** Auto-save pill (`Saving...` / `Saved just now` / `Save failed`), disqualified alert banner with reason, read-only deadline lock bar, celebratory success state with copyable share link + subtle confetti burst (respects reduced motion!).
- **Mobile (`360px`):** Compact stepper pill (`"Step 3/5 · Links"`), preview card accessible via modal/bottom drawer trigger, sticky footer `[Back] [Next/Submit]`.
- **Wow Element:** Real-time **judge-view preview card** updating as you type + subtle ember-and-gold confetti pulse on final submission.

---

## 9. Public Project Showcase (`ProjectDetailPage.jsx`, `/projects/:id`)

- **Purpose:** Product-Hunt / Devpost launch page making every builder's work look portfolio-worthy.
- **ASCII Wireframe:**
```text
+------------------------------------------------------------------+
| Breadcrumb: Buildfest 2027 / Projects / PulseWatch Live [Share]  |
| [16:9 Hero Media Frame — full thumbnail or GeneratedBanner]      |
| Title (Space Grotesk 40px) + Tagline + [Live Demo] [Repo] [Video]|
+-----------------------------------------+------------------------+
|  Narrative Column (8 cols)              | Right Rail (4 cols)    |
|  - Interactive Screenshot Gallery       |  Built With (chips)    |
|    (lead frame + thumbnail strip)       |  Team Roster + Crown   |
|  - Problem -> Solution (2-col callout)  |  Event Card Link       |
|  - Deep Dive Description                |  Submission Status     |
+-----------------------------------------+------------------------+
```
- **States:** Disqualified notice banner if applicable; lightbox modal with keyboard `←` / `→` / `Esc` navigation; shimmer hero skeleton.
- **Mobile (`360px`):** Stacked media, full-width `Live Demo` primary button, horizontally scrollable screenshot thumbnail strip.
- **Wow Element:** Editorial **lead screenshot stage** with clickable thumbnail switcher and keyboard lightbox.

---

## 10. Organizer Suite (All inside Sidebar Shell + Event Sub-Nav)

| Page & Route | Layout & Upgrades | Signature "Wow" Element |
| :--- | :--- | :--- |
| **`OrganizerDashboardPage`** (`/dashboard/hackathons`) | `PageHeader` (`+ Create Hackathon`), **real total KPI strip** (clearly scoped across organizer's events, removing misleading `(page)` counts!), underlined status `Tabs`, clean 3-col cards with **1 primary CTA (`Manage`) + `...` overflow dropdown** (Edit, Teams, Projects, Rubric, Judges, Results, Analytics, Publish, Cancel, Delete). | De-cluttered event cards + one-click status workflow (`Publish` with inline readiness check). |
| **`CreateHackathonPage` & `EditHackathonPage`** (`/dashboard/hackathons/new`, `/:slug/edit`) | Centered `max-w-5xl` split layout: left 4-step `HackathonForm` with connected `Stepper` + right sticky **live `HackathonCard` preview** reflecting title, theme, banner, dates, and prize as you type! Custom styled dark/light date inputs. | Live event card preview updating keystroke-by-keystroke before publishing. |
| **`OrganizerTeamsPage`** (`/:hackathonId/teams`) | `PageHeader` + read-only badge + `DataTable` toolbar (search + Radix `Select` status) + table featuring `AvatarGroup` member stacks, inline `TeamCapacityBar`, leader crown badge, mobile stacked cards. | Compact inline capacity progress bars + overlapping member avatars. |
| **`OrganizerSubmissionsPage`** (`/:hackathonId/submissions`) | Filter toolbar (search + status `Tabs` with counts) + 3-col showcase grid using `GeneratedBanner` fallback, tech-stack tags, quick preview link, admin-only Disqualify modal with typed reason. | Visual submission gallery matching judge view density. |
| **`RubricBuilderPage`** (`/:hackathonId/rubric`) | Sticky top weight meter bar (`100%` stacked horizontal **segment color preview** showing Innovation/Technical/UI/Impact/Presentation proportions live!) + crisp drag-and-drop criterion cards with grab highlight, lock notice banner. | Live **multi-segment rubric weight bar** that snaps emerald when hitting exactly `100%`. |
| **`JudgeManagementPage`** (`/:hackathonId/judges`) | Clean inline Invite Judge card (with Radix `Switch` for "Assign all" + styled `Checkbox` grid for selective assignment) + `DataTable` showing judge avatars, status pills, mini progress bars, remove confirm. | Live evaluation completion progress bars per judge. |
| **`OrganizerResultsPage`** (`/:hackathonId/results`) | `PageHeader` (`Export CSV`, `Publish Results` primary CTA with confirm modal), 4 `StatCard` KPIs, sculpted `LeaderboardView`. | One-click **Publish Results** flow flipping hidden preview to live public podium with instant notification toast. |
| **`OrganizerAnalyticsPage`** (`/:hackathonId/analytics`) | `PageHeader` + segmented date range (`7d/30d/90d/All`) + 4 `StatCard` KPIs + Recharts **AreaChart** (ember gradient fade under registration line, custom dark/light popover tooltip) + dual `ProgressRing` card + Score Distribution & Top Tech Stacks rounded `BarChart`s + Judge completion bars. | Crisp custom-themed **ember AreaChart** + hairline `ProgressRing` telemetry card. |

*(All Organizer pages share empty/loading/error patterns: shimmer skeletons matching final grid, architectural `EmptyState`, retry button, and `360px` card fallbacks.)*

---

## 11. Judge Suite (Inside Sidebar Shell)

- **`JudgeDashboardPage` (`/judge`):** `PageHeader` + 3 distinct `StatCard` KPIs (`Pending`, `In Progress`, `Completed` — mono numerals, subtle semantic accents) → underlined status `Tabs` with counts → grouped hackathon banner header with overall completion bar → 3-col project review grid (clear `Conflict` danger badge, score preview `84.50 / 100`, single contextual CTA: `Score` / `Continue` / `Review`). *Wow:* Zero-clutter evaluation progress rail showing exact remaining reviews.
- **`ScoringWorkspacePage` (`/judge/submissions/:submissionId`):** 8/4 split workspace → Left: clean tabbed project brief (`Brief`, `Screenshots`, `Links`) + criterion cards featuring **Radix `Slider`** (ember filled track, large tactile thumb, tick marks) synced to crisp `mono` numeric box + per-criterion notes; Right sticky `elevated` **Score Summary**: giant `Space Grotesk` weighted total (`86.50`), mini contribution bars per criterion, `Save draft` + `Submit final score` confirm. *Wow:* Tactile custom Radix sliders driving a live ticking weighted total in the sticky sidebar.

---

## 12. Leaderboard (`LeaderboardPage.jsx`, `/hackathons/:hackathonId/leaderboard`)

- **Purpose:** Celebratory official standings page.
- **ASCII Wireframe:**
```text
+------------------------------------------------------------------+
| Breadcrumb: Buildfest 2027 / Leaderboard    [Official] [Share]   |
|               [2nd Place]    [1st Place ★]    [3rd Place]        |
|               Silver rim     Gold rim + glow  Bronze rim         |
|               h-44           h-56 (elevated)  h-40               |
+------------------------------------------------------------------+
| Full Standings Table: # | Project + Thumb | Team Avatars | Score |
|   (Expandable animated rubric breakdown row)                     |
+------------------------------------------------------------------+
```
- **States:** Locked/unpublished `EmptyState` (minimal architectural padlock SVG) when API returns `403`, zero-scored empty state, podium shimmer skeleton.
- **Mobile (`360px`):** Podium stacks `1st → 2nd → 3rd` vertically (no awkward order jump); table switches to compact rank cards with expandable criterion drawer.
- **Wow Element:** Sculpted **stepped metallic podium** with crisp spring rise-in animation, project thumbnails, and inline expandable criterion breakdowns.

---

## 13. Admin Console (`AdminDashboardPage.jsx`, `/admin`)

- **Purpose:** High-trust platform governance, moderation, and auditability.
- **Layout:** Inside Sidebar shell (`Overview`, `Users`, `Hackathons`, `Audit Logs` tabs/sidebar links).
  - **Overview:** 5 crisp `StatCard` KPIs + system status card (the rightful home for API health, DB status, Cloudinary status — moved off `HomePage`!) + recent activity audit stream.
  - **Users:** `DataTable` with search + Radix `Select` filters (`Role`, `Status`) + avatar/email/role pill/status badge/last login + clean `...` actions opening `ResponsiveModal` with **required typed reason**.
  - **Hackathons:** Moderation `DataTable` with status filter, reg/proj counts, quick link to analytics/preview, typed-reason cancel/delete actions.
  - **Audit Logs:** Filterable mono-coded action ledger (`user.role_changed`, `user.deactivated`, `submission.disqualified`, etc.) with color-coded severity dots, actor, entity ID, reason, IP, timestamp.
- **Mobile (`360px`):** Scrollable segmented tab strip; stacked cards for Users/Hackathons; clean horizontal scroll with pinned timestamp column for Audit Logs.
- **Wow Element:** Cohesive **enterprise audit ledger** pairing severity dots, monospace action tokens, and fast typed-reason safety modals.

---

## 14. Not Found (`NotFoundPage.jsx`, `*`)

- **Layout:** Centered full-height architectural screen with large muted monospace `404`, minimal isometric broken-bracket SVG motif echoing `<DevArenaLogo />`, crisp title (`"This arena isn't on the map"`), concise 1-line helper, `[Explore Hackathons]` + `[Back to Home]` + quick `⌘K` search button.
