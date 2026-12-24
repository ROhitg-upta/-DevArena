# 02 — Design Tokens (Tailwind v4 `@theme` & CSS Variables)

All contrast ratios below were verified mathematically against WCAG 2.1 AA (`>= 4.5:1` normal text, `>= 3.0:1` large text / UI controls).

---

## 1. Brand Color Justification — **Signal Ember**

- **Choice:** Signal Ember (`#C93812` in light mode, `#FF6B3D` in dark mode).
- **Why NOT default blue or purple:** Indigo/violet (`#6366F1` / `oklch(0.67 0.21 275)`) is the default shadcn/AI-template cliché; corporate blue reads like accounting software.
- **Why Signal Ember works for DevArena:** Warm vermilion-ember evokes live broadcast timers, competitive arenas, and creative spark while staying mature, architectural, and razor-sharp next to cool obsidian zinc neutrals (`#09090B` / `#FAFAFB`).

---

## 2. Full Color Scales

### Brand Primary — Signal Ember (`ember-*`)
| Token | Hex | Role |
| :--- | :--- | :--- |
| `ember-50` | `#FFF3EE` | Light mode subtle tint / badge background |
| `ember-100` | `#FFE2D6` | Light mode active pill hover |
| `ember-200` | `#FFC2AD` | Light mode soft border / highlight |
| `ember-300` | `#FF9B7A` | Dark mode badge text on `ember-950` (`8.78:1`) |
| `ember-400` | `#FF6B3D` | **Dark mode primary CTA fill, links, active ring** |
| `ember-500` | `#E84A1A` | Charts, graphical accents, live pulse dot |
| `ember-600` | `#C93812` | **Light mode primary CTA fill, links, active ring** |
| `ember-700` | `#A82E0F` | Light mode hover / badge text on `ember-50` (`6.30:1`) |
| `ember-800` | `#84260E` | Light mode pressed state |
| `ember-900` | `#5C1B0B` | Dark mode subtle border accent |
| `ember-950` | `#2A0E06` | Dark mode tinted badge / subtle callout surface |

### Neutral — Obsidian Zinc (`neutral-*`)
Cool-tinted slate-zinc with subtle blue-charcoal undertone so surfaces stay refined without feeling brown or muddy.

| Token | Hex | Light Usage | Dark Usage |
| :--- | :--- | :--- | :--- |
| `neutral-0` | `#FFFFFF` | Card / elevated surface | — |
| `neutral-50` | `#FAFAFB` | **Canvas background** | — |
| `neutral-100` | `#F3F4F6` | Inset / muted surface | — |
| `neutral-200` | `#E5E7EB` | Default hairline border | — |
| `neutral-300` | `#D1D5DB` | Strong border / divider | — |
| `neutral-400` | `#9CA3AF` | Disabled / placeholder | Placeholder / decorative |
| `neutral-500` | `#5B616E` | Muted text (`6.21:1` on `#FFF`) | — |
| `neutral-600` | `#434956` | Secondary text | — |
| `neutral-650` | `#8C92A0` | — | Muted text (`6.38:1` on `#09090B`) |
| `neutral-700` | `#2A2D35` | — | Strong border / hover rail |
| `neutral-750` | `#A1A6B3` | — | Secondary text (`7.68:1` on `#111216`) |
| `neutral-800` | `#1F2128` | — | Default hairline border / input border |
| `neutral-850` | `#181A20` | — | Popover / overlay / elevated panel |
| `neutral-900` | `#111216` | — | **Card / sidebar surface** |
| `neutral-950` | `#09090B` | Primary heading / body (`18.76:1`) | **Canvas background** |

### Semantic Status Colors
| Intent | Light FG / BG | Light Ratio | Dark FG / BG | Dark Ratio |
| :--- | :--- | :---: | :--- | :---: |
| **Success** (Live, Submitted, Published) | `#0E6B47` / `#ECFDF5` | `6.21:1` | `#4ADE9B` / `#082419` (on `#111216`: `10.89:1`) | `>= 10:1` |
| **Warning** (Deadline <24h, Draft, Locked) | `#8A4B08` / `#FFFBEB` | `6.55:1` | `#FBBF4A` / `#2A1D06` (on `#111216`: `11.28:1`) | `>= 11:1` |
| **Danger** (Disqualified, Error, Delete) | `#B42318` / `#FEF3F2` | `6.05:1` | `#F97066` / `#2C0E0C` (on `#111216`: `6.72:1`) | `>= 6.7:1` |
| **Info** (Online, System, Syncing) | `#0A558C` / `#EFF8FF` | `7.26:1` | `#53B1FD` / `#082036` (on `#111216`: `8.09:1`) | `>= 8.0:1` |

### Podium Metallic Accents (Leaderboard Only)
| Place | Border (Light / Dark) | Text / Badge | Surface Tint |
| :--- | :--- | :--- | :--- |
| **1st — Gold** | `#D49B1A` / `#EAB308` | `#8A5A00` / `#FDE047` | `rgba(234,179,8,0.08)` |
| **2nd — Silver** | `#94A3B8` / `#CBD5E1` | `#475569` / `#E2E8F0` | `rgba(148,163,184,0.08)` |
| **3rd — Bronze** | `#C26B2E` / `#D97706` | `#7C3A10` / `#FDBA74` | `rgba(217,119,6,0.08)` |

### Verified Key Contrast Ratios
| Pairing | Ratio | WCAG Status |
| :--- | :---: | :---: |
| `#0B0C0E` text on `#FAFAFB` light canvas | **18.76:1** | AAA |
| `#5B616E` muted text on `#FFFFFF` light card | **6.21:1** | AA+ |
| `#FFFFFF` text on `#C93812` light primary button | **5.18:1** | AA |
| `#C93812` link on `#FAFAFB` light canvas | **4.96:1** | AA |
| `#A82E0F` badge text on `#FFF3EE` light tint | **6.30:1** | AA+ |
| `#F4F5F7` text on `#09090B` dark canvas | **18.24:1** | AAA |
| `#A1A6B3` secondary text on `#111216` dark card | **7.68:1** | AAA |
| `#8C92A0` muted text on `#09090B` dark canvas | **6.38:1** | AA+ |
| `#09090B` text on `#FF6B3D` dark primary button | **7.03:1** | AAA |
| `#FF6B3D` link on `#09090B` dark canvas | **7.03:1** | AAA |
| `#FF9B7A` badge text on `#2A0E06` dark tint | **8.78:1** | AAA |

*(Note: Never place `#FFFFFF` text on `#E84A1A` — contrast is only `3.87:1` and fails AA for button labels. Dark mode primary buttons MUST use obsidian ink `#09090B` on `#FF6B3D`.)*

---

## 3. Ready-to-Paste Tailwind v4 CSS (`client/src/index.css`)

```css
@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

@theme inline {
  /* Fonts */
  --font-display: "Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Brand scale */
  --color-ember-50: #fff3ee;
  --color-ember-100: #ffe2d6;
  --color-ember-200: #ffc2ad;
  --color-ember-300: #ff9b7a;
  --color-ember-400: #ff6b3d;
  --color-ember-500: #e84a1a;
  --color-ember-600: #c93812;
  --color-ember-700: #a82e0f;
  --color-ember-800: #84260e;
  --color-ember-900: #5c1b0b;
  --color-ember-950: #2a0e06;

  /* Semantic tokens mapped to theme variables */
  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-surface-elevated: var(--surface-elevated);
  --color-surface-inset: var(--surface-inset);
  --color-foreground: var(--foreground);
  --color-foreground-secondary: var(--foreground-secondary);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-success: var(--success);
  --color-success-surface: var(--success-surface);
  --color-warning: var(--warning);
  --color-warning-surface: var(--warning-surface);
  --color-destructive: var(--destructive);
  --color-destructive-surface: var(--destructive-surface);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-info: var(--info);
  --color-info-surface: var(--info-surface);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-input: var(--input);
  --color-ring: var(--ring);

  /* Radii */
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 20px;
  --radius-full: 9999px;

  /* Elevation shadows */
  --shadow-xs: var(--elev-xs);
  --shadow-sm: var(--elev-sm);
  --shadow-md: var(--elev-md);
  --shadow-lg: var(--elev-lg);
  --shadow-glow-ember: 0 0 0 1px rgba(255, 107, 61, 0.28), 0 8px 24px -8px rgba(232, 74, 26, 0.35);

  /* Layout widths */
  --container-reading: 48rem;
  --container-app: 80rem;
  --container-marketing: 76rem;
}

:root {
  color-scheme: light;
  --background: #fafafb;
  --surface: #ffffff;
  --surface-elevated: #ffffff;
  --surface-inset: #f3f4f6;
  --foreground: #0b0c0e;
  --foreground-secondary: #434956;
  --card: #ffffff;
  --card-foreground: #0b0c0e;
  --popover: #ffffff;
  --popover-foreground: #0b0c0e;
  --primary: #c93812;
  --primary-hover: #a82e0f;
  --primary-foreground: #ffffff;
  --secondary: #f3f4f6;
  --secondary-foreground: #181a20;
  --muted: #f3f4f6;
  --muted-foreground: #5b616e;
  --accent: #fff3ee;
  --accent-foreground: #a82e0f;
  --success: #0e6b47;
  --success-surface: #ecfdf5;
  --warning: #8a4b08;
  --warning-surface: #fffbeb;
  --destructive: #b42318;
  --destructive-surface: #fef3f2;
  --destructive-foreground: #ffffff;
  --info: #0a558c;
  --info-surface: #eff8ff;
  --border: #e5e7eb;
  --border-strong: #d1d5db;
  --input: #d1d5db;
  --ring: #c93812;

  --elev-xs: 0 1px 2px 0 rgba(9, 9, 11, 0.04);
  --elev-sm: 0 1px 3px 0 rgba(9, 9, 11, 0.06), 0 1px 2px -1px rgba(9, 9, 11, 0.04);
  --elev-md: 0 8px 24px -6px rgba(9, 9, 11, 0.08), 0 2px 6px -2px rgba(9, 9, 11, 0.04);
  --elev-lg: 0 20px 48px -12px rgba(9, 9, 11, 0.14), 0 4px 12px -4px rgba(9, 9, 11, 0.06);
}

.dark {
  color-scheme: dark;
  --background: #09090b;
  --surface: #111216;
  --surface-elevated: #181a20;
  --surface-inset: #0d0e12;
  --foreground: #f4f5f7;
  --foreground-secondary: #a1a6b3;
  --card: #111216;
  --card-foreground: #f4f5f7;
  --popover: #181a20;
  --popover-foreground: #f4f5f7;
  --primary: #ff6b3d;
  --primary-hover: #ff8259;
  --primary-foreground: #09090b;
  --secondary: #181a20;
  --secondary-foreground: #f4f5f7;
  --muted: #181a20;
  --muted-foreground: #8c92a0;
  --accent: #2a0e06;
  --accent-foreground: #ff9b7a;
  --success: #4ade9b;
  --success-surface: #082419;
  --warning: #fbbf4a;
  --warning-surface: #2a1d06;
  --destructive: #f97066;
  --destructive-surface: #2c0e0c;
  --destructive-foreground: #09090b;
  --info: #53b1fd;
  --info-surface: #082036;
  --border: #1f2128;
  --border-strong: #2a2d35;
  --input: #2a2d35;
  --ring: #ff6b3d;

  --elev-xs: 0 1px 0 0 rgba(255, 255, 255, 0.03) inset;
  --elev-sm: 0 1px 0 0 rgba(255, 255, 255, 0.04) inset, 0 2px 6px rgba(0, 0, 0, 0.35);
  --elev-md: 0 1px 0 0 rgba(255, 255, 255, 0.05) inset, 0 12px 32px -8px rgba(0, 0, 0, 0.55);
  --elev-lg: 0 1px 0 0 rgba(255, 255, 255, 0.06) inset, 0 24px 60px -12px rgba(0, 0, 0, 0.72);
}
```

---

## 4. Typography System

Load via Google Fonts in `client/index.html` (or self-host `@fontsource/space-grotesk`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono` during Phase 1 for zero third-party latency):
- **Display:** `Space Grotesk` (500, 600, 700) — engineered geometric character for titles and KPI hero numbers.
- **Body / UI:** `Inter` (400, 500, 600, 700, OpenType `cv02 cv03 cv04 cv11`) — unbeatable dense UI clarity.
- **Mono:** `JetBrains Mono` (400, 500, 600, `tabular-nums`) — invite codes, countdowns, ranks, scores, API tags, keyboard hints.

### Complete Type Scale

| Role | Font Family | Size (Desktop / Mobile) | Line Height | Weight | Letter Spacing | Usage |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `display` | `Space Grotesk` | `64px / 40px` (`4rem / 2.5rem`) | `1.04` | `700` | `-0.04em` | Marketing hero `<h1>` only |
| `h1` | `Space Grotesk` | `36px / 28px` (`2.25rem / 1.75rem`) | `1.12` | `700` | `-0.03em` | Page titles (Explore, Event, Showcase) |
| `h2` | `Space Grotesk` | `26px / 22px` (`1.625rem / 1.375rem`) | `1.20` | `600` | `-0.025em` | Section headers, Dashboard titles |
| `h3` | `Space Grotesk` | `20px / 18px` (`1.25rem / 1.125rem`) | `1.30` | `600` | `-0.015em` | Card titles, Modal titles |
| `h4` | `Inter` | `15px` (`0.9375rem`) | `1.40` | `600` | `-0.01em` | Sub-card / compact list headings |
| `body-lg` | `Inter` | `17px / 16px` (`1.0625rem`) | `1.60` | `400` | `-0.005em` | Hero lead subcopy, showcase narrative |
| `body` | `Inter` | `14px` (`0.875rem`) | `1.55` | `400` | `0` | Default UI text, forms, tables |
| `body-mobile-input` | `Inter` | `16px` (`1rem`) on `<640px`, `14px` on `sm+` | `1.50` | `400` | `0` | Prevents iOS Safari auto-zoom on focus |
| `small` | `Inter` | `13px` (`0.8125rem`) | `1.45` | `400/500` | `0` | Secondary metadata, helper text |
| `caption` | `Inter` | `12px` (`0.75rem`) | `1.40` | `500` | `0.01em` | Timestamps, table headers, badges |
| `overline` | `JetBrains Mono` | `11px` (`0.6875rem`) | `1.20` | `600` | `0.08em` uppercase | Section kickers, status labels |
| `kpi-lg` | `Space Grotesk` | `36px` (`2.25rem`) | `1.05` | `700` | `-0.03em` (`tabular-nums`) | Hero stats, weighted final score |
| `kpi-md` | `Space Grotesk` | `26px` (`1.625rem`) | `1.10` | `700` | `-0.02em` (`tabular-nums`) | Dashboard KPI card numerals |
| `code` | `JetBrains Mono` | `12.5px` (`0.78125rem`) | `1.50` | `500` | `0` | Invite codes, audit action IDs, URLs |

---

## 5. Layout, Spacing, Borders, Blur & Z-Index

### Spacing Scale (4/8pt Base)
`4px` (`1`), `8px` (`2`), `12px` (`3`), `16px` (`4`), `20px` (`5`), `24px` (`6`), `32px` (`8`), `40px` (`10`), `48px` (`12`), `64px` (`16`), `80px` (`20`), `96px` (`24`), `128px` (`32`).
- **Rule:** Marketing vertical section spacing `py-20 lg:py-28`; app page header padding `pt-6 pb-6`; card padding `p-5` (dashboard `p-4`); grid gaps `gap-4` (tables/stats) / `gap-6` (cards) / `gap-8` (split layouts).

### Border Widths & Radius Mapping
- Default borders: `1px` solid (`var(--border)`). Active focus ring: `2px` solid (`var(--ring)`) with `2px` offset.
- Radii:
  - Inputs, buttons, dropdown items: `8px` (`rounded-md`).
  - Cards, tables, callouts, sidebar items: `12px` (`rounded-lg`).
  - Feature bento tiles, hero preview frames, modals: `16px` (`rounded-xl`).
  - Mobile bottom sheets (top corners): `20px` (`rounded-t-2xl`).
  - Status pills, avatars, live dots, progress tracks: `9999px` (`rounded-full`).

### Blur, Z-Index, Breakpoints & Containers
- **Backdrop Blur:** Sticky nav `backdrop-blur-md` (`12px`) at `80%` surface opacity; modal backdrop `backdrop-blur-xs` (`4px`) + `rgba(0,0,0,0.60)`.
- **Z-Index Scale:** `0` base · `10` sticky table/card rails · `20` sub-nav / sticky tab bar · `30` sidebar · `40` top navbar · `50` dropdowns / tooltips / popovers · `60` modal / bottom sheet · `70` `Cmd+K` palette · `80` toast stack.
- **Breakpoints:** `xs: 360px` (QA floor) · `sm: 640px` · `md: 768px` · `lg: 1024px` · `xl: 1280px` · `2xl: 1536px`.
- **Containers:** Reading/forms `max-w-3xl` (`768px`) · Marketing/Public `max-w-[1216px]` · App dashboards `max-w-[1280px]` inside sidebar shell (`240px` expanded / `64px` collapsed desktop).

---

## 6. Motion Tokens

| Token | Value | Use Case |
| :--- | :--- | :--- |
| `--duration-instant` | `100ms` | Press scale, checkbox tick, tab highlight |
| `--duration-fast` | `150ms` | Hover colors, dropdown open, message bubble in |
| `--duration-base` | `220ms` | Modal/sheet, page fade-rise, toast entrance |
| `--duration-slow` | `360ms` | Scroll reveals, progress bar fill, podium step |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Default UI entrance (snappy start, settled finish) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Toggle/tab sliding indicators |
| `spring-snappy` | `{ stiffness: 420, damping: 32, mass: 0.7 }` | `framer-motion` `layoutId` pills, button tap |
| `spring-gentle` | `{ stiffness: 260, damping: 28, mass: 0.9 }` | Podium cards, mobile bottom sheet |
| **Reduced Motion** | `@media (prefers-reduced-motion: reduce)` | Kill transforms/infinite pulses; retain opacity fade (`<= 120ms`) |
