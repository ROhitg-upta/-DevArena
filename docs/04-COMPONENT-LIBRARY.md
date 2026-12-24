# 04 — Component Library Specification

## Restyle vs. Add Inventory

| Action | Primitives |
| :--- | :--- |
| **Restyle Existing** | `Button`, `Badge`, `Card`, `Input`, `Textarea`, `Label`, `Avatar`, `DropdownMenu`, `ResponsiveModal`, `ConfirmDialog`, `EmptyState`, `Pagination`, `StatusBadge`, `CountdownTimer`, `HackathonCard`, `HackathonCardSkeleton`, `Navbar`, `Footer`, `ConnectionStatus`, `TeamCapacityBar`, `ProgressRing`, `LeaderboardView` |
| **Add New (Radix / Custom)** | `IconButton`, `Select` (`@radix-ui/react-select`), `Checkbox` (`@radix-ui/react-checkbox`), `Switch` (`@radix-ui/react-switch`), `Tabs` (`@radix-ui/react-tabs`), `Tooltip` (`@radix-ui/react-tooltip`), `Slider` (`@radix-ui/react-slider`), `CommandPalette` (`cmdk`), `Sidebar`, `PageHeader`, `Breadcrumbs`, `StatCard`, `DataTable`, `Stepper`, `AvatarGroup`, `Skeleton` (shimmer), `GeneratedBanner`, `DevArenaLogo`, `CopyButton`, `Kbd`, `Timeline` |

---

## Core Primitive Specs

### 1. `Button`
- **Anatomy:** `[loadingSpinner | leftIcon] label [rightIcon | kbdHint]`.
- **Variants:**
  - `primary`: Solid `bg-primary text-primary-foreground`, hover `bg-primary-hover`, dark inner top sheen `shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]`.
  - `secondary`: `bg-secondary text-foreground border border-border`, hover `bg-surface-elevated border-border-strong`.
  - `outline`: Transparent bg, `border border-border-strong`, hover `bg-secondary`.
  - `ghost`: Transparent, `text-muted-foreground hover:text-foreground hover:bg-secondary`.
  - `danger`: Solid `bg-destructive` (for final confirm inside modals) and `danger-subtle` (`bg-destructive-surface text-destructive border-destructive/25`) for row actions.
  - `link`: Text-only ember underline-offset-4.
- **Sizes:** `xs` (`h-7 px-2.5 text-xs`), `sm` (`h-8 px-3 text-[13px]`), `md` (`h-9 px-4 text-sm`, default), `lg` (`h-11 px-5 text-[15px] font-semibold`).
- **States:** `default`, `hover`, `active` (`scale-[0.985]` 100ms), `focus-visible` (`ring-2 ring-ring ring-offset-2 ring-offset-background`), `disabled` (`opacity-50 pointer-events-none`), `loading` (`loading` prop keeps button width stable, swaps left icon for `Loader2` spin, sets `aria-busy="true"`).
- **Rule:** Maximum one `primary` button per viewport section.

### 2. `IconButton`
- **Anatomy:** Square button wrapping one `16px` icon (`strokeWidth={1.75}`), mandatory `aria-label` + wrapped `Tooltip`.
- **Variants:** `ghost` (default), `outline`, `secondary`, `danger-ghost`.
- **Sizes:** `sm` (`h-7 w-7`), `md` (`h-9 w-9`), `lg` (`h-10 w-10`). Touch targets expanded via padding/hit-area to `>= 40px` on mobile.

### 3. `Input` & `Textarea`
- **Anatomy:** `Label` (+ optional right counter/hint) → container (`leftIcon` / `<input>` / `rightAction` or `kbd`) → inline helper/error message (`role="alert"`).
- **Variants:** `default`, `mono` (invite codes, hex IDs, URLs), `search` (leading `Search`, clear `X`, optional `⌘K` hint).
- **Sizes:** `sm` (`h-8`), `md` (`h-9 sm:h-9` with `text-base sm:text-sm` to prevent iOS zoom), `lg` (`h-11`).
- **States:** `default` (`border-input bg-surface-inset`), `hover` (`border-border-strong`), `focus` (`border-ring ring-3 ring-ring/15`), `error` (`border-destructive ring-destructive/15`), `disabled` (`opacity-55`), `readOnly` (`bg-muted border-dashed`).

### 4. `Select` *(New — replaces ALL raw `<select>` elements)*
- **Anatomy:** Radix `Select.Root` → `Trigger` (matches `Input` height, chevron rotates 180° when open) → `Portal > Content` (`bg-popover border-border-strong shadow-md rounded-lg p-1`) → `Item` with check indicator.
- **Variants:** `default` (form field), `filter` (compact pill trigger showing `Label: Value` for filter bars).
- **States:** `closed`, `open`, `highlighted`, `selected`, `disabled`, `error`.

### 5. `Checkbox` & `Switch` *(New — replaces raw checkboxes)*
- **`Checkbox`:** `16×16` rounded-[4px] box, checked fills `bg-primary` with crisp `Check` icon (`strokeWidth={2.5}`), supports `indeterminate` and label description pairing.
- **`Switch`:** `36×20` pill track, `16×16` thumb translating `16px` with snappy spring (`150ms`), used for binary preferences (`Pin to top`, `Assign all submissions`, `Publish rubric`).

### 6. `Tabs` *(New — Radix Tabs with animated indicator)*
- **Variants:**
  - `underline`: Bottom border rail with `framer-motion` `layoutId` `2px` ember underline (page sub-navigation, hackathon detail sections, admin sections).
  - `segmented`: `bg-surface-inset border border-border rounded-lg p-1` with floating `bg-surface shadow-xs` active pill (date range `7d/30d/90d/All`, team switcher, notifications filter).
- **Anatomy:** Optional leading `14px` icon + label + optional mono count pill (`12`).

### 7. `Badge` / Status Pill
- **Variants:** `neutral`, `ember` (`bg-accent text-accent-foreground border-ember-500/25`), `success`, `warning`, `danger`, `info`, `outline`, `mono` (`font-mono text-[11px]`).
- **Features:** Optional leading `6px` status dot (`pulse` strictly for `live` and `reconnecting`). Max `1–3` badges per card header.
- **Sizes:** `sm` (`h-5 px-2 text-[11px]`), `md` (`h-6 px-2.5 text-xs`).

### 8. `Card` (5 Distinct Variants)
- `default`: `bg-card border border-border rounded-xl` (no heavy shadow).
- `interactive`: Adds hover `border-border-strong bg-surface-elevated -translate-y-[1px] shadow-sm` (`transition 150ms`). Used for clickable hackathon/project cards.
- `elevated`: `bg-surface-elevated border border-border-strong shadow-md`. Used for sticky registration cards, floating score summaries.
- `inset`: `bg-surface-inset border border-border/70 rounded-lg`. Used for nested summaries, formula boxes, read-only notices.
- `featured`: `bg-card border border-ember-500/35` with ultra-subtle top hairline sheen (`linear-gradient(90deg, transparent, rgba(255,107,61,0.55), transparent)`). Used sparingly for flagship hackathons and #1 podium card.

### 9. `DataTable` *(New — unified Admin, Organizer Teams, Judges, Audit Logs)*
- **Anatomy:** Optional toolbar (search + filter pills + CSV export) → `overflow-x-auto` card container → sticky header (`bg-surface-inset text-[11px] uppercase tracking-wider font-mono text-muted-foreground`) → `48px`–`56px` rows with hover `bg-surface-elevated/60` → compact right-aligned actions → footer pagination.
- **Mobile rule:** Below `md` (`768px`), render stacked summary cards instead of squeezed horizontal tables (except Audit Logs which keep clean horizontal scroll with pinned timestamp column).

### 10. `StatCard` / KPI Card *(New)*
- **Anatomy:** Top row: label (`12px muted`) + subtle `16px` icon. Middle: numeral (`Space Grotesk 26px–32px bold tabular-nums`). Bottom: concise sublabel or delta chip (`+12% vs last 7d` in `success` / `muted`).
- **Rule:** Never repeat identical `bg-primary/10` boxes across every KPI card; keep icons monochrome `text-muted-foreground` except the single hero metric.

### 11. `Modal` & Mobile `Sheet` (Restyle `ResponsiveModal`)
- Desktop (`sm+`): Centered panel, `backdrop-blur-xs bg-black/60`, subtle scale `0.97 → 1` + fade, `max-w-md` / `lg` / `3xl` variants, crisp `1px border-border-strong`.
- Mobile (`<640px`): Bottom sheet (`rounded-t-2xl`), visible drag handle (`w-10 h-1`), sticky footer buttons respecting `env(safe-area-inset-bottom)`.
- Preserves existing focus trap, `Esc` dismiss, body scroll lock, and `closeDisabled`.

### 12. `DropdownMenu`, `Tooltip`, `Toast`
- **`DropdownMenu`:** `bg-popover border-border-strong shadow-md rounded-lg p-1`, keyboard nav, subtle shortcut hint right-aligned in `font-mono text-[11px]`.
- **`Tooltip` *(New — Radix)*:** Dark ink/popover pill, `12px`, `250ms` delay, max width `240px`. Required on every `IconButton` and every disabled action explaining *why* it's disabled.
- **`Toast`:** Top-right desktop / bottom-center mobile, `border-border-strong bg-popover shadow-md`, thin `2px` bottom auto-dismiss progress rail (`4.2s`), left semantic accent bar, pause-on-hover.

### 13. `Skeleton` & `EmptyState`
- **`Skeleton` *(New)*:** Replace flat `animate-pulse` gray boxes with subtle directional linear shimmer (`1.6s infinite`) matching surface hue (`--surface-inset` → `--border` → `--surface-inset`). Disabled under `prefers-reduced-motion`.
- **`EmptyState`:** Centered subtle architectural SVG motif (`120×72`), `h3` title, concise 1-line guidance, optional primary + secondary action buttons.

### 14. `Stepper`, `Progress` & `ProgressRing`
- **`Stepper` *(New)*:** Numbered circles joined by a crisp horizontal `2px` rail (`ember` completed fill), completed steps show `Check` icon, active step ringed in `ember-500/30`. Collapses to `"Step 2 of 5 · Problem & Solution"` pill bar at `360px`.
- **`Progress`:** `6px` (`h-1.5`) rounded-full track (`bg-secondary`), animated width fill (`220ms`), semantic color (`primary`, `success`, `warning`, `danger`).
- **`ProgressRing`:** Restyled SVG ring with crisp rounded stroke caps, `JetBrains Mono` center readout, optional micro-ticks, respects reduced motion.

### 15. `Avatar`, `AvatarGroup`, `Breadcrumbs`, `Pagination`
- **`Avatar`:** Deterministic 6-color initials fallback + subtle `1px` inner border ring + optional `online` dot slot (`emerald-500 ring-2 ring-card`).
- **`AvatarGroup` *(New)*:** Overlapping `28px` avatars (`-space-x-2`, `ring-2 ring-card`), trailing `+N` mono counter pill. Used on hackathon cards (`+48 builders`) and team rows.
- **`Breadcrumbs` *(New)*:** `Home / Hackathons / Buildfest 2027 / Analytics` (`13px`, `ChevronRight 14px`), final item `text-foreground font-medium`.
- **`Pagination`:** Page numbers window (`1 ... 4 [5] 6 ... 12`) on desktop, concise `Prev / 5 of 12 / Next` on mobile, mono total readout.

### 16. `CommandPalette` (`⌘K`) *(New)*
- Triggered by `Cmd/Ctrl + K` or clicking the compact search trigger in `Navbar` / `Sidebar`.
- Groups: *Navigate* (Explore, My Teams, Judging, Admin, Profile), *Quick Actions* (Create Hackathon, Join Team, Post Update, Toggle Theme), *Hackathons* (live search results from existing `listHackathonsApi`).
- Keyboard-first with visible `↵` select and `↑↓` hint footer.

### 17. App Shell (`Navbar`, `Sidebar`, `Footer`, `PageHeader`)
- **`Navbar` (Public & Mobile):** `h-14` (`56px`), `<DevArenaLogo />`, max 4 clean links (`Hackathons`, `Leaderboard`, `For Organizers`, `My Teams`), right cluster (`⌘K` trigger, `ConnectionStatus` dot, `NotificationBell`, `ThemeToggle`, `Avatar` menu or `Sign in` / `Host event`).
- **`Sidebar` *(New — Logged-in Dashboards)*:** `240px` fixed left (`64px` icon-rail collapsible on `lg+`, drawer sheet on mobile). Shows role context pill, primary links grouped by *Workspace*, *Event Management* (when inside a hackathon route), and *Account*, plus compact user footer card.
- **`PageHeader` *(New)*:** Unified header used on EVERY app page: optional `Breadcrumbs`, `h1` (`Space Grotesk 28px–36px`), optional status badge, concise 1-line subtitle, and right-aligned action cluster (`1` primary + secondary buttons).
- **`Footer`:** Rich 4-column editorial footer on dark/light border-top surface: Brand + tagline + social icons · *Product* (Explore, Leaderboards, Hosting, Judging) · *Community* (Guidelines, Demo, Support) · *Legal* (Privacy, Terms, Security) + bottom copyright line. Zero mention of internal npm stack!
