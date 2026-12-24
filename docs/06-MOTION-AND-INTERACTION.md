# 06 — Motion & Interaction Specification

Use **`framer-motion`** (`motion/react` import from `framer-motion` v12+ or `motion` package — lightweight, hardware-accelerated `transform`/`opacity` only). Wrap root app in `<MotionConfig reducedMotion="user">`.

---

## 1. Shared Variants (`client/src/lib/motion.js`)

```js
export const EASE_OUT = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];
export const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 };
export const SPRING_GENTLE = { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 };

export const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE_OUT } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.14, ease: EASE_OUT } },
};

export const staggerContainer = (stagger = 0.045, delayChildren = 0.05) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: stagger, delayChildren },
  },
});

export const staggerItem = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.26, ease: EASE_OUT } },
};

export const cardHoverTap = {
  whileHover: { y: -2, transition: { duration: 0.16, ease: EASE_OUT } },
  whileTap: { scale: 0.985, transition: { duration: 0.1 } },
};

export const modalBackdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

export const modalPanelVariants = {
  hidden: { opacity: 0, scale: 0.97, y: 8 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT } },
  exit: { opacity: 0, scale: 0.98, y: 4, transition: { duration: 0.14 } },
};

export const mobileSheetVariants = {
  hidden: { y: '100%' },
  visible: { y: 0, transition: SPRING_GENTLE },
  exit: { y: '100%', transition: { duration: 0.18, ease: EASE_OUT } },
};

export const podiumStepVariants = (rank) => ({
  hidden: { opacity: 0, y: rank === 1 ? 28 : 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      ...SPRING_GENTLE,
      delay: rank === 1 ? 0.22 : rank === 2 ? 0.1 : 0.02, // 3rd -> 2nd -> 1st reveal
    },
  },
});
```

---

## 2. Interaction Catalog

| Interaction | Spec | Reason |
| :--- | :--- | :--- |
| **Page transitions** | `AnimatePresence mode="wait"` on route key using `pageVariants` (`y: 10 → 0`, `220ms`). Never block navigation longer than `140ms`. | Eliminates abrupt white/dark cuts between views while staying crisp. |
| **Button press** | `whileTap={{ scale: 0.985 }}` (`100ms`); primary ember button gets soft border brighten on hover. | Gives immediate physical feedback. |
| **Card hover** | `interactive` cards lift `y: -2px` and border shifts `--border` → `--border-strong` (`160ms`). Image scales `1.03` smoothly inside `overflow-hidden`. | Signals clickability without flashy bounce. |
| **Active Tab / Pill** | Shared `layoutId="active-tab-indicator"` ember underline (`SPRING_SNAPPY`) or segmented white/elevated pill. | Visually connects navigation state across tabs. |
| **Number Count-Up** | Custom `useCountUp(target, 700ms)` using `requestAnimationFrame` + ease-out cubic, triggered once via `useInView({ once: true })`. Always formatted with `tabular-nums`. Used for Home stats, Leaderboard weighted score reveal, Analytics KPIs. | Adds live broadcast energy without continuous loops. |
| **Hero Scroll Frame** | `useScroll` + `useTransform` maps hero preview card `rotateX: [6, 0]`, `scale: [0.97, 1]` over first `360px` of scroll. | Creates signature Linear/Vercel depth on scroll. |
| **Scroll Reveals** | `whileInView="visible"` with `viewport={{ once: true, amount: 0.2 }}` using `staggerContainer` + `staggerItem`. Max `6` staggered items per row (`delay` capped at `0.3s`). | Prevents slow "waiting to fade in" feeling on fast scroll. |
| **Skeleton Shimmer** | Pure CSS `background-position` sweep (`1.6s linear infinite`), `opacity-only` subtle contrast shift between `--surface-inset` and `--border`. | Communicates active loading clearly vs static blinking box. |
| **Podium Animation** | Reveals in dramatic order: **3rd → 2nd → 1st** (`podiumStepVariants`), accompanied by score count-up on the winning card. | Celebrates winners with restraint and rhythm. |
| **Toast Behavior** | Slides in `y: 12 → 0` + fades (`200ms`), exits `x: 24 → 0` + fades (`150ms`), bottom `2px` progress bar shrinking `scaleX: 1 → 0` over `4.2s`, pauses on hover/focus. Stack capped at 3 visible. | Non-intrusive, readable, respects user attention. |
| **Submission Confetti** | On successful final submit in `SubmissionWorkspacePage` ONLY: subtle **1-shot burst** via lightweight `canvas-confetti` (~3 kB lazy-imported on submit — **zero** upfront bundle cost!), `45` particles in **brand ember, gold, bone white** (`['#FF6B3D', '#EAB308', '#F4F5F7']`), `spread: 60`, `gravity: 1.1`, `disableForReducedMotion: true`. | Rewards real builder milestone without childish rainbow explosions. |
| **Chat Message In** | `opacity: 0, y: 6 → 1, 0` (`150ms`), never staggers historical pagination loads (`initial={false}` on loaded history). | Crisp live arrival without slowing down scroll-up history. |
| **Command Palette** | `scale: 0.96, y: -6 → 1, 0` (`160ms`), instant filter with zero debounce flicker. | Feels native like Raycast / Spotlight. |

---

## 3. Performance & Reduced Motion Rules

1. **GPU-composited properties only:** Animate strictly `transform`, `opacity`, and `clip-path`. Never animate `height`, `width` (except `scaleX` progress fills or short CSS transitions), `top`, `left`, or `box-shadow` continuously. *Reason: Keeps 60fps on mid-range mobile devices.*
2. **Respect `prefers-reduced-motion`:** `<MotionConfig reducedMotion="user">` disables transforms automatically while keeping gentle opacity transitions. CSS `@media (prefers-reduced-motion: reduce)` kills shimmer loops, live dot pulses, and confetti (`disableForReducedMotion: true`).
3. **Zero layout shift (CLS < 0.05):** Reserve aspect ratios (`aspect-[16/9]`, `aspect-[21/8]`) and skeleton dimensions matching loaded cards; never push content down when fonts or images arrive (`font-display: swap` + metric-adjusted fallbacks).
4. **No idle background animations:** Live pulsing dots are strictly limited to genuinely live events (`status === 'live'`) and active socket reconnections — nowhere else.
5. **Lazy-load heavy motion extras:** `canvas-confetti` is dynamically `import()`ed only inside `handleFinalSubmit` success handler.
