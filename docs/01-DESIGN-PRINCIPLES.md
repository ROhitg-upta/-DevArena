# 01 — Design Principles & Brand Identity

## Brand Personality (5 Adjectives)

1. **Sharp** — Crisp `1px` hairlines, deliberate optical alignment, tight display tracking (`-0.03em`), and zero bloated padding. *Reason: Engineers and organizers trust tools that look precisely engineered.*
2. **Competitive** — High-signal ember accents, broadcast-style monospace countdowns, sculpted podiums, and instant rank clarity. *Reason: Hackathons are live arenas with stakes and deadlines, not passive spreadsheets.*
3. **Trustworthy** — Calm neutral surfaces, transparent judging breakdowns, clear audit trails, and WCAG AA+ contrast everywhere. *Reason: Teams submit real work and expect fair scoring and zero UI ambiguity.*
4. **Fast** — Minimalist DOM hierarchy, 150–220ms responsive transitions, instant `Cmd+K` navigation, and optimistic feedback. *Reason: Organizers and judges juggle dozens of events and projects under tight deadlines.*
5. **Composed** — Restraint with color, generous breathing room on marketing pages, and disciplined density on dashboards. *Reason: Premium SaaS products feel calm and confident even when displaying rich data.*

---

## Visual References & What to Borrow (Quality Bar Only — Never Copy)

| Reference | What to Borrow | What to Leave Behind |
| :--- | :--- | :--- |
| **Linear** | Obsidian surface stepping, `1px` translucent hairlines, crisp `Cmd+K` palette, calm high-density lists, keyboard-first ergonomics | Monotone indigo-blue tint |
| **Vercel** | Editorial display typography, subtle dot/line engineering grids, high-contrast black/white discipline, razor-clean footer columns | Pure achromatic starkness (DevArena needs warm competitive energy) |
| **Stripe** | Trustworthy light-mode polish, clear financial/prize typography, structured docs-grade API/data tables, crisp subtle shadows | Heavy diagonal gradient mesh blobs |
| **Devpost** | Proven hackathon information architecture (prize breakdown, submission showcase, team roster, "Built With" pills) | Cluttered ad-heavy legacy card density |
| **Luma** | Event-first emotional polish, split hero registration card, clean schedule timelines, refined organizer host badges | Ultra-playful consumer pastel tones |
| **Raycast** | Tactile dark-mode keycap shortcuts (`⌘K`), focused modal depth, crisp ember/coral micro-accents against deep charcoal | Heavy neon glow halos |

---

## The Ten Design Rules

### Always Do
1. **Reserve Signal Ember strictly for primary intent** — primary CTAs, active tabs, live indicators, focus rings, key ranks, and chart focus series. *Reason: Scarcity makes the accent feel intentional and scannable.*
2. **Pair every quantitative figure with `JetBrains Mono` + `tabular-nums`** — scores, countdowns, invite codes, ranks, KPIs, timestamps, weights. *Reason: Prevents visual jitter during live updates and reads like real instrumentation.*
3. **Separate hierarchy using surface luminance + hairline borders**, not thick drop shadows. *Reason: Keeps dark mode sleek and prevents visual muddiness.*
4. **Use deterministic art for missing media** — generated geometric grids for banners/thumbnails and seeded hue initials for avatars. *Reason: Ensures every card looks intentional even before organizers upload photos.*
5. **Keep marketing spacious and dashboards dense** — generous `py-20` sections on Home/Showcase, tight `p-4` / `h-10` rows inside Admin/Judge/Organizer tables. *Reason: Different jobs demand different information density.*
6. **Surface keyboard shortcuts and real status inline** — subtle `kbd` hints (`⌘K`, `Esc`, `Enter`), live Socket.io indicator, unsaved draft dot. *Reason: Signals pro-grade tooling for repeat users.*
7. **Design every state before shipping** — default, hover, focus-visible, loading shimmer, empty state with action, inline error with recovery. *Reason: Real apps fail, load, and start empty; blank boxes break trust.*
8. **Maintain mobile excellence down to `360px`** — bottom sheets for modals/filters, sticky action bars, `16px` mobile inputs to avoid iOS zoom, zero horizontal page overflow. *Reason: Participants check announcements and team chat on phones during events.*

### Never Do
1. **Never use emojis as UI icons** (no 🚀, 🏆, 🔥, 🎉 inside headers, buttons, badges, or nav items). *Reason: Instantly signals amateur/AI-generated UI; use `lucide-react` exclusively.*
2. **Never use rainbow gradients, neon purple/blue blobs, or heavy glassmorphism**. *Reason: Dated cliché that hurts legibility and hides weak layout structure.*
3. **Never ship unstyled native `<select>`, `<input type="range">`, `<input type="checkbox">`, or default browser date pickers**. *Reason: Breaks cross-platform polish and dark-mode contrast.*
4. **Never render generic default shadcn templates** (plain white cards, `bg-indigo-500`, zero brand typography). *Reason: Users immediately recognize uncustomized starter kits.*
5. **Never expose internal engineering stack details in user-facing chrome** (no `"Module 1"`, `"Built on MERN"`, `"Zod · Socket.io"`, or API health cards on the landing page). *Reason: Customers care about running great hackathons, not which npm package powered them.*
6. **Never use lorem ipsum, fake stock people, or fabricated vanity metrics** in production UI copy. *Reason: Real domain language (or clearly labeled demo seed data) builds credibility.*
7. **Never use oversized rounded blobs (`rounded-[48px]`, giant floating circles) or noisy drop shadows on dark backgrounds**. *Reason: Distracts from content and blurs visual hierarchy.*
8. **Never violate `prefers-reduced-motion` or drop contrast below WCAG AA (`4.5:1` body, `3:1` large text/UI icons)**. *Reason: Accessibility is part of product quality, not an afterthought.*

---

## Tone of Voice (Microcopy Rules)

- **Confident & concise:** `"Publish event"` instead of `"Click here to publish your hackathon now!"`.
- **Actionable errors:** `"Team invite code must be 6 letters or numbers."` instead of `"Invalid input."`.
- **Real hackathon vocabulary:** Use *arena, builders, tracks, kickoff, judging rubric, submissions, shortlist, podium* — avoid generic *items, records, entries, modules*.
- **Zero exclamation overload:** Reserve `!` strictly for genuine milestones (final project submission confirmation, winning 1st place).
