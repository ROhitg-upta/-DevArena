# 03 — Iconography, Brand Mark & Imagery System

## 1. Iconography Rules (`lucide-react` Only)

- **Single library:** `lucide-react` exclusively. Never mix Heroicons, Font Awesome, raw emoji, or ad-hoc SVGs for UI controls. *Reason: Mixed stroke geometry creates subtle visual dissonance.*
- **Consistent stroke width:** `1.75` globally for `16px`/`20px` UI icons, `1.5` for `24px+` feature/empty-state icons. Pass via a shared wrapper or `strokeWidth={1.75}`. *Reason: Gives DevArena sharper, more tailored precision than Lucide's chunky default `2.0`.*
- **Standard sizes only:**
  - `14px` (`h-3.5 w-3.5`): inline inside badges, meta rows, table sort arrows, `kbd` contexts.
  - `16px` (`h-4 w-4`): default inside buttons, inputs, nav items, dropdowns, table actions.
  - `20px` (`h-5 w-5`): sidebar section icons, KPI headers, alert banners.
  - `24px` (`h-6 w-6`): empty states, feature bento headers.
- **Color rules:** Inherit `currentColor` (`text-muted-foreground` resting → `text-foreground` on hover). Reserve `text-primary` (`ember`) solely for active nav, brand anchors, and featured callouts.
- **Icon-in-container pattern:** Never slap a flat `bg-primary/10` square everywhere. Use three purposeful tiers:
  - *Subtle frame:* `h-9 w-9 rounded-lg border border-border bg-surface-elevated text-foreground` (bento features, empty states).
  - *Active accent:* `h-8 w-8 rounded-lg border border-ember-500/30 bg-accent text-primary` (selected step, active role).
  - *Status chip:* `h-8 w-8 rounded-full bg-success-surface text-success` (milestone confirmations).

### Complete Feature → Icon Mapping Table

| Feature / Nav / Action | Exact `lucide-react` Icon | Size |
| :--- | :--- | :---: |
| Explore / Hackathons | `Compass` | `16` |
| Featured / Prize Pool | `Trophy` | `16` |
| Live Event Indicator | `Radio` (or `6px` pulsing dot) | `14` |
| Calendar / Schedule | `CalendarRange` | `16` |
| Deadline Countdown | `Timer` | `16` |
| Online Mode | `Globe` | `16` |
| Offline / Venue | `MapPin` | `16` |
| Hybrid Mode | `Layers` | `16` |
| Teams / Roster | `Users` | `16` |
| Team Leader Badge | `Crown` | `14` |
| Invite Code | `KeyRound` | `16` |
| Join Team | `UserPlus` | `16` |
| Leave / Logout | `LogOut` | `16` |
| Lock Team / Locked Rubric | `Lock` | `16` |
| Transfer Leadership | `ArrowLeftRight` | `16` |
| Submissions / Projects | `FolderGit2` | `16` |
| Live Demo Link | `ArrowUpRight` | `16` |
| Source Code Repo | `Code2` | `16` |
| Demo Video | `PlayCircle` | `16` |
| Upload Media | `ImagePlus` | `16` |
| Judging Queue | `ClipboardCheck` | `16` |
| Rubric Builder | `SlidersHorizontal` | `16` |
| Judge Management | `UserCheck` | `16` |
| Leaderboard / Rank | `Award` / `Medal` | `16` |
| Export CSV | `Download` | `16` |
| Analytics | `BarChart3` | `16` |
| Announcements | `Megaphone` | `16` |
| Team Chat | `MessageSquare` | `16` |
| Notifications Bell | `Bell` | `16` |
| Admin Console | `Shield` | `16` |
| Audit Logs | `ScrollText` | `16` |
| Command Palette | `Search` + `⌘K` | `16` |
| Settings / Profile | `Settings2` / `UserCircle` | `16` |
| Theme Toggle | `Sun` / `Moon` | `16` |
| Create / Add | `Plus` | `16` |
| Edit | `Pencil` | `16` |
| Delete / Remove | `Trash2` | `16` |
| Publish | `Send` | `16` |
| Cancel / Disqualify | `Ban` | `16` |
| Copy / Copied | `Copy` / `Check` | `16` |
| Drag Handle | `GripVertical` | `16` |
| Retry / Refresh | `RefreshCw` | `16` |
| Verified | `BadgeCheck` | `14` |
| Reopen Score | `RotateCcw` | `16` |
| More Actions Menu | `MoreHorizontal` | `16` |

*(Removed `Rocket` cliché for publish and `Terminal` generic square for logo.)*

---

## 2. Brand Identity — Logo, Favicon & OG Image

### Logo Mark (`<DevArenaLogo />`)
- **Concept:** An architectural **angled arena bracket / chevron diamond** composed of two crisp interlocking isometric strokes — evoking both `< >` code brackets and a competitive arena gate, with a razor-cut Signal Ember apex dot.
- **SVG spec (`viewBox="0 0 32 32"`):**
  - Left stroke: angled polygon path forming `<` bracket in `currentColor` (`#F4F5F7` dark / `#0B0C0E` light), stroke `2.5px`, miter join.
  - Right stroke: offset mirrored `>` bracket in `currentColor`, forming a tight diamond stadium core.
  - Center spark: `4x4` rotated square (`rx="0.75"`) in Signal Ember (`#FF6B3D` dark / `#C93812` light) at exact optical center `(16, 16)`.
- **Wordmark lockup:** `<DevArenaMark size={24} />` + `Dev` (`Space Grotesk 700`, `currentColor`) + `Arena` (`Space Grotesk 500`, `text-muted-foreground` or crisp `#FF6B3D` subtle period). Tight `-0.04em` tracking.
- **Variants:** `mark` (square icon for collapsed sidebar/favicon), `lockup` (navbar/footer), `mono` (pure white/black for certificates or dark banners).

### Favicon & App Icons
- `client/public/favicon.svg`: Solid obsidian rounded tile (`#09090B`, `rx="7"`) containing the white interlocking bracket + `#FF6B3D` center spark.
- `apple-touch-icon.png` (`180×180`), `favicon-32.png`, `favicon-16.png`, plus `theme-color` meta matching `#09090B` (dark) / `#FAFAFB` (light).

### Open Graph Image (`1200×630`)
- Background: `#09090B` canvas with subtle `40px` hairline dot grid (`rgba(255,255,255,0.06)`) and a restrained top-right radial ember glow (`rgba(255,107,61,0.16)`, `55%` blur, zero rainbow).
- Left column: `<DevArenaLogo />`, bold `Space Grotesk` headline (`"Run high-signal hackathons."`), mono tagline (`"Teams · Submissions · Weighted Judging · Live Leaderboards"`).
- Right column: Angled minimalist preview card showing a live podium snippet (`#1 PulseWatch Live — 88.50`).

---

## 3. Imagery, Backgrounds & Fallback Systems

### Architectural CSS/SVG Backgrounds (No Heavy Stock Assets)
1. **Arena Grid (Hero):**
   ```css
   background-image:
     linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
     linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px);
   background-size: 48px 48px;
   mask-image: radial-gradient(ellipse 80% 60% at 50% 0%, #000 40%, transparent 100%);
   ```
   Light mode uses `rgba(9,9,11,0.04)`. *Reason: Adds subtle spatial depth like Vercel/Linear without visual clutter.*
2. **Ember Horizon Glow (Hero / Final CTA only):**
   Single radial spotlight `radial-gradient(ellipse 65% 45% at 50% -10%, rgba(255,107,61,0.14), transparent 70%)`. Never stack multiple multi-color blobs.
3. **Fine Grain Noise Overlay (Optional hero texture):**
   Inline `data:image/svg+xml` `<feTurbulence>` at `opacity: 0.025`, `pointer-events: none`. Eliminates color banding on dark displays.

### Deterministic Avatar Fallbacks (`<Avatar />`)
- Instead of uniform `bg-primary/10` for every user, hash `user.id || user.name` into **6 curated, WCAG-AA-verified muted tones**:
  - Slate (`#334155` / `#E2E8F0`), Ember (`#9A3412` / `#FFEDD5`), Forest (`#14532D` / `#DCFCE7`), Ocean (`#0C4A6E` / `#E0F2FE`), Amber (`#78350F` / `#FEF3C7`), Berry (`#701A75` / `#FAE8FF`).
- Render crisp `1–2` uppercase initials in `Space Grotesk 600`.
- Apply `loading="lazy"`, `decoding="async"`, and Cloudinary transform `w_160,h_160,c_fill,g_face,f_auto,q_auto`.

### Deterministic Hackathon & Project Banner Fallbacks (`<GeneratedBanner seed={slug || title} />`)
When `banner.url` or `thumbnail.url` is missing, render a crisp pure-CSS/SVG **architectural graphic poster** instead of an empty gray box with a faded trophy icon:
- Select 1 of 4 geometric patterns via deterministic hash: *Isometric Grid*, *Concentric Arena Rings*, *Stepped Leaderboard Bars*, or *Diagonal Coordinate Lines*.
- Base surface: `#111216` (dark) or `#F3F4F6` (light) with `1px` pattern strokes at `8%` opacity and a single subtle `ember-500` focal accent node/line.
- Overlay bottom-left subtle mono stamp: `theme` or `YEAR // MODE` (e.g., `DEVARENA · ONLINE · 2027`).
- *Reason: Cards without uploaded photography still look curated and cohesive in a 3-column grid.*

### Empty-State Illustration Style
- Compact `120×72` monochrome inline SVG linework using `1px` strokes in `var(--border-strong)`, subtle dotted construction lines, and **one** Signal Ember highlight element (e.g., empty podium slot for leaderboard, dashed ticket outline for registrations, minimal chat bubbles with cursor for empty team chat).
- Never use cartoon people, pastel 3D blobs, or unDraw-style clipart. *Reason: Architectural linework stays timeless and matches both light and dark modes.*
