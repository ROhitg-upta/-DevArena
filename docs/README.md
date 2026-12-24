# DevArena — Frontend Redesign Specification

Complete design system, UI audit, motion spec, and phased execution plan to transform **DevArena** from a default template look into a sharp, funded-SaaS hackathon platform inspired by the quality bar of *Linear*, *Vercel*, *Stripe*, *Devpost*, *Luma*, and *Raycast*.

> **Scope:** Documentation only. No application UI code was modified in creating this specification. All existing routes, API payloads, role guards, and Socket.io contracts remain unchanged.

---

## Document Index

| # | Document | Purpose |
| :---: | :--- | :--- |
| **00** | [00-UI-AUDIT.md](./00-UI-AUDIT.md) | File-by-file audit of `client/src` defects + Before vs. After snapshot |
| **01** | [01-DESIGN-PRINCIPLES.md](./01-DESIGN-PRINCIPLES.md) | 5 brand adjectives, visual reference matrix, 10 Do / Never rules, tone of voice |
| **02** | [02-DESIGN-TOKENS.md](./02-DESIGN-TOKENS.md) | Signal Ember palette, Obsidian/Porcelain neutrals, verified WCAG AA contrast ratios, Tailwind v4 `@theme` CSS, typography, spacing, radii, shadows, motion tokens |
| **03** | [03-ICONOGRAPHY-AND-IMAGERY.md](./03-ICONOGRAPHY-AND-IMAGERY.md) | `lucide-react` rules & mapping table, geometric logo mark SVG spec, favicon, OG image, generated banner fallbacks, seeded avatar colors, empty-state illustration style |
| **04** | [04-COMPONENT-LIBRARY.md](./04-COMPONENT-LIBRARY.md) | Anatomy, variants, sizes, states, and rules for 29 components (restyled + new Radix/`cmdk` primitives) |
| **05** | [05-PAGE-REDESIGN-SPECS.md](./05-PAGE-REDESIGN-SPECS.md) | Dual app-shell decision + concrete wireframes, states, mobile layouts, and "wow" elements for all 24 pages |
| **06** | [06-MOTION-AND-INTERACTION.md](./06-MOTION-AND-INTERACTION.md) | `framer-motion` variants, micro-interactions, count-up, scroll preview, podium reveal, lazy confetti, reduced-motion & 60fps rules |
| **07** | [07-IMPLEMENTATION-PLAN.md](./07-IMPLEMENTATION-PLAN.md) | 8-phase execution roadmap, exact files, atomic commits, Lighthouse/bundle targets, and Definition of Done checklist |

---

## Quick Brand Summary

- **Primary Color:** Signal Ember — `#C93812` (light mode, `5.18:1` white text) / `#FF6B3D` (dark mode, `7.03:1` obsidian text)
- **Surfaces:** Porcelain `#FAFAFB` / `#FFFFFF` (light) · Obsidian Zinc `#09090B` / `#111216` / `#181A20` (dark)
- **Typography:** `Space Grotesk` (display) + `Inter` (UI/body) + `JetBrains Mono` (scores, countdowns, codes, tabular numerals)
- **Shell:** Sticky Top Navbar for public/marketing pages · Collapsible `240px` Sidebar + `⌘K` Command Palette for logged-in dashboards · Split-screen shell for Auth
