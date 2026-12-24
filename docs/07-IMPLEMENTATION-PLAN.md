# 07 — Implementation Plan & Definition of Done

> **Do NOT start implementation until approved.** Every phase preserves existing routes, API payloads, role guards, and Socket.io contracts untouched.

---

## Phase Overview

| Phase | Focus | Estimated Effort |
| :---: | :--- | :---: |
| **1** | Tokens, fonts, theme boot fix, and core primitive restyles | 1–2 days |
| **2** | Dual App Shell (`Navbar`, `Sidebar`, `Footer`), logo, favicon, `⌘K` palette | 1–2 days |
| **3** | Landing / Home Page redesign + Hero product preview | 1 day |
| **4** | Hackathons Listing & Detail (`Tabs`, `Timeline`, `GeneratedBanner`) | 1–2 days |
| **5** | Auth split-screen, Profile, Notifications | 1 day |
| **6** | Team split lobby + chat, Submission wizard, Project showcase | 2 days |
| **7** | Organizer, Judge, Leaderboard & Admin dashboards | 2–3 days |
| **8** | Motion polish, accessibility, perf & responsive QA (`360/768/1440`) | 1–2 days |

---

## Phase 1 — Tokens, Fonts & Base Primitives
- **Dependencies:** Install `framer-motion`, `@radix-ui/react-select`, `@radix-ui/react-checkbox`, `@radix-ui/react-switch`, `@radix-ui/react-tabs`, `@radix-ui/react-tooltip`, `@radix-ui/react-slider`, `cmdk`, `@fontsource/space-grotesk`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono` (or Google Fonts `<link>` in `index.html`).
- **Files:** `client/index.html` (inline pre-paint theme script to prevent FOUC), `client/src/index.css` (paste `docs/02-DESIGN-TOKENS.md` scales + shimmer keyframes), `client/src/lib/motion.js`, `client/src/components/ui/*` (restyle `button`, `badge`, `card`, `input`, `textarea`, `label`, `avatar`, `dropdown-menu`, `responsive-modal`; add `select`, `checkbox`, `switch`, `tabs`, `tooltip`, `slider`, `skeleton`, `kbd`, `copy-button`).
- **Acceptance:** Light & dark themes switch with zero flash on reload; every button/input/select/checkbox uses new tokens and passes AA contrast; zero raw unstyled `<select>`/`<checkbox>` in primitive showcase.
- **Atomic Commits:**
  - `style(tokens): add ember palette, fonts, and tailwind v4 theme variables`
  - `feat(ui): restyle core primitives and add radix select, tabs, checkbox, switch`
  - `feat(motion): add shared framer-motion presets and shimmer skeleton`

## Phase 2 — App Shell, Brand Mark & Command Palette
- **Files:** `client/public/favicon.svg`, `client/src/components/brand/DevArenaLogo.jsx`, `client/src/components/layout/Navbar.jsx`, `client/src/components/layout/Sidebar.jsx`, `client/src/components/layout/PageHeader.jsx`, `client/src/components/layout/Breadcrumbs.jsx`, `client/src/components/layout/CommandPalette.jsx`, `client/src/components/layout/Footer.jsx`, `client/src/components/layout/AppLayout.jsx`, `client/src/App.jsx` (route layout split: public vs dashboard shell vs auth shell).
- **Acceptance:** Public pages use `Navbar` + rich 4-column `Footer`; dashboards use collapsible `Sidebar` + slim utility top bar; `⌘K` opens palette and navigates/searches live hackathons; no `"Modules"` / `"System Status"` / `"Built on MERN"` copy anywhere in chrome.
- **Atomic Commits:**
  - `feat(brand): add geometric DevArena logo mark and favicon`
  - `feat(layout): build dual app shell with collapsible sidebar and page header`
  - `feat(layout): add command palette and editorial 4-column footer`

## Phase 3 — Landing / Home Page
- **Files:** `client/src/pages/HomePage.jsx`, `client/src/components/home/HeroPreviewFrame.jsx`, `client/src/components/home/RoleBentoGrid.jsx`, `client/src/components/home/AnimatedStat.jsx`, `client/src/components/hackathons/GeneratedBanner.jsx`.
- **Acceptance:** Hero shows clear headline, dual CTA, subtle arena grid + single ember glow, scroll-tilting UI preview frame; featured hackathons carousel fetches real published events; Module 1 badge & API health check removed from Home; smooth mobile snap scroll at `360px`.
- **Atomic Commits:**
  - `feat(home): redesign hero with arena grid and layered product preview`
  - `feat(home): add featured hackathons carousel, how-it-works, and role bento`
  - `feat(home): add leaderboard teaser, social proof, and final CTA`

## Phase 4 — Hackathons Listing & Detail
- **Files:** `client/src/pages/HackathonsPage.jsx`, `client/src/components/hackathons/HackathonCard.jsx`, `client/src/components/hackathons/HackathonCardSkeleton.jsx`, `client/src/pages/HackathonDetailPage.jsx`, `client/src/components/hackathons/EventTimeline.jsx`, `client/src/components/hackathons/StatusBadge.jsx`, `client/src/components/hackathons/CountdownTimer.jsx`, `client/src/components/hackathons/Pagination.jsx`, `client/src/components/hackathons/EmptyState.jsx`.
- **Acceptance:** Sticky filter bar with Radix `Select` pills + active removable chips + mobile filter bottom sheet; `GeneratedBanner` replaces gray icon box when no image; Detail page uses full-bleed hero, sticky underline `Tabs`, structured `Timeline`, and elevated countdown registration rail + mobile sticky bottom CTA.
- **Atomic Commits:**
  - `feat(hackathons): add featured row, sticky filter bar, and card polish`
  - `feat(hackathon-detail): add tabbed layout, event timeline, and sticky rail`

## Phase 5 — Auth, Profile & Notifications
- **Files:** `client/src/pages/LoginPage.jsx`, `client/src/pages/RegisterPage.jsx`, `client/src/components/auth/AuthShell.jsx`, `client/src/pages/ProfilePage.jsx`, `client/src/pages/NotificationsPage.jsx`, `client/src/components/notifications/NotificationBell.jsx`, `client/src/pages/NotFoundPage.jsx`.
- **Acceptance:** Split-screen auth pages with architectural brand panel + password strength meter; Profile uses tabbed `General / Security & Appearance` layout + deterministic avatar palette; Notifications group by `Today / Yesterday / Earlier` with category chips; `404` page feels branded.
- **Atomic Commits:**
  - `feat(auth): build split-screen login and register with strength meter`
  - `style(profile): redesign profile settings, notifications inbox, and 404`

## Phase 6 — Team Workspace, Chat, Submission & Project Showcase
- **Files:** `client/src/pages/MyTeamPage.jsx`, `client/src/components/teams/TeamChatPanel.jsx`, `client/src/components/teams/InviteCodeCard.jsx`, `client/src/components/teams/TeamCapacityBar.jsx`, `client/src/pages/SubmissionWorkspacePage.jsx`, `client/src/components/ui/stepper.jsx`, `client/src/components/submissions/CompletenessMeter.jsx`, `client/src/components/submissions/ProjectPreviewCard.jsx`, `client/src/components/submissions/ScreenshotGallery.jsx`, `client/src/components/submissions/ThumbnailUploader.jsx`, `client/src/pages/ProjectDetailPage.jsx`.
- **Acceptance:** Desktop `MyTeamPage` displays roster & chat side-by-side (mobile switches cleanly via `Tabs`); Submission workspace uses connected `Stepper`, live judge preview rail, and subtle 1-shot lazy confetti on submit; Project detail features Product-Hunt-style lead gallery + keyboard lightbox (`←`/`→`/`Esc`).
- **Atomic Commits:**
  - `feat(teams): build side-by-side team lobby and polished chat pane`
  - `feat(submission): add connected stepper and subtle submit celebration`
  - `feat(project): redesign showcase page with interactive screenshot stage`

## Phase 7 — Organizer, Judge, Leaderboard & Admin Dashboards
- **Files:** `client/src/pages/OrganizerDashboardPage.jsx`, `client/src/pages/CreateHackathonPage.jsx`, `client/src/pages/EditHackathonPage.jsx`, `client/src/components/hackathons/HackathonForm.jsx`, `client/src/pages/OrganizerTeamsPage.jsx`, `client/src/pages/OrganizerSubmissionsPage.jsx`, `client/src/pages/RubricBuilderPage.jsx`, `client/src/pages/JudgeManagementPage.jsx`, `client/src/pages/OrganizerResultsPage.jsx`, `client/src/pages/OrganizerAnalyticsPage.jsx`, `client/src/pages/JudgeDashboardPage.jsx`, `client/src/pages/ScoringWorkspacePage.jsx`, `client/src/pages/LeaderboardPage.jsx`, `client/src/components/judging/LeaderboardView.jsx`, `client/src/pages/AdminDashboardPage.jsx`, `client/src/components/ui/data-table.jsx`, `client/src/components/ui/stat-card.jsx`.
- **Acceptance:** Unified `DataTable` & `StatCard` across all consoles; Organizer card shows 1 primary CTA + `...` menu (fixing 9-button clutter) and accurate totals; Create/Edit shows live `HackathonCard` preview; Rubric shows stacked weight segment bar; Scoring uses custom Radix `Slider`; Analytics uses ember-gradient `AreaChart` + themed tooltips; Leaderboard uses sculpted 3-tier metallic podium with 3rd→2nd→1st reveal; Admin hosts API/DB/Cloudinary health card moved off Home.
- **Atomic Commits:**
  - `feat(organizer): streamline dashboard cards, live form preview, and rubric bar`
  - `feat(analytics): theme recharts area/bar charts with custom tooltips`
  - `feat(judging): upgrade scoring sliders and sculpted leaderboard podium`
  - `feat(admin): polish data tables, moderation modals, and system health card`

## Phase 8 — Polish, Accessibility, Performance & QA
- **Files:** OG image (`client/public/og-image.png`), meta tags in `client/index.html`, minor responsive/a11y fixes across pages.
- **QA Matrix:** Verify every primary screen in **both Light & Dark mode** at `360px`, `768px`, and `1440px` + keyboard-only pass (`Tab`, `Enter`, `Esc`, `⌘K`).
- **Atomic Commits:**
  - `perf(client): verify bundle budget and tune font loading`
  - `fix(a11y): complete contrast, focus-ring, and 360px responsive QA`

---

## Performance & Lighthouse Targets

| Metric | Target |
| :--- | :---: |
| Lighthouse Performance (Desktop / Mobile) | `>= 92` / `>= 85` |
| Lighthouse Accessibility | `>= 98` |
| Lighthouse Best Practices | `>= 95` |
| Lighthouse SEO | `>= 92` |
| Initial Main JS Entry (gzipped) | `<= 65 kB` |
| Total Route JS on `/` (excl. lazy `charts`) | `<= 200 kB` gzip |
| Largest Contentful Paint (LCP) | `<= 2.2s` |
| Cumulative Layout Shift (CLS) | `<= 0.05` |

---

## Definition of Done Checklist

- [ ] Zero default shadcn violet hues or unstyled native `<select>` / `<checkbox>` / `<range>` left anywhere.
- [ ] `Space Grotesk`, `Inter`, and `JetBrains Mono` loaded cleanly with `tabular-nums` on every numeral.
- [ ] Every foreground/background pair verified WCAG AA (`>= 4.5:1` body, `>= 3:1` UI/large text) in **both** light and dark mode.
- [ ] Zero emojis used as UI icons; all icons `lucide-react` at `1.75` (UI) / `1.5` (large).
- [ ] Every empty banner/thumbnail renders `<GeneratedBanner />`; every avatar fallback uses deterministic seeded palette.
- [ ] Full keyboard navigation verified on `Navbar`, `Sidebar`, `⌘K`, modals, sheets, dropdowns, sliders, tabs, and chat.
- [ ] Zero horizontal scroll at `360px`, `768px`, and `1440px`.
- [ ] Zero console errors, zero React key warnings, zero layout shift on image/font load.
- [ ] `prefers-reduced-motion: reduce` disables transforms, shimmers, pulses, and confetti.
- [ ] `npm run predeploy` passes **all checks** and existing routes/API calls/tests remain 100% intact.
