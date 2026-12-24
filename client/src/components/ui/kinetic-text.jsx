import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  MOTION_EASE,
  ROTATING_PHRASE_INTERVAL_MS,
  SECTION_LABEL_MAX_DRIFT_PX,
  heroWordContainer,
  heroWordItem,
} from '@/lib/motion';

export function HeroWordReveal({ text, as: Tag = 'h1', className, accentWord }) {
  const words = text.trim().split(/\s+/);

  return (
    <Tag aria-label={text} className={cn('font-display-hero text-foreground', className)}>
      <motion.span
        variants={heroWordContainer}
        initial="hidden"
        animate="visible"
        className="inline-flex flex-wrap gap-x-[0.26em] gap-y-1"
      >
        {words.map((word, index) => {
          const isAccent =
            accentWord && word.toLowerCase().replace(/[^a-z0-9]/g, '') === accentWord.toLowerCase();
          return (
            <motion.span
              key={`${word}-${index}`}
              variants={heroWordItem}
              aria-hidden="true"
              className={cn('inline-block', isAccent && 'text-primary')}
            >
              {word}
            </motion.span>
          );
        })}
      </motion.span>
    </Tag>
  );
}

export function RotatingAccentPhrase({
  phrases = ['final leaderboard', 'live judging queue', 'verified submissions'],
  className,
}) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safePhrases = phrases.slice(0, 3);
  const activePhrase = prefersReduced ? safePhrases[0] : safePhrases[index % safePhrases.length];

  useEffect(() => {
    if (prefersReduced || paused || safePhrases.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % safePhrases.length);
    }, ROTATING_PHRASE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReduced, paused, safePhrases.length]);

  return (
    <span className={cn('inline-flex items-center gap-2 align-baseline', className)}>
      <span className="relative inline-grid overflow-hidden align-baseline">
        <span className="invisible col-start-1 row-start-1" aria-hidden="true">
          {safePhrases.reduce((a, b) => (a.length >= b.length ? a : b), '')}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={activePhrase}
            initial={prefersReduced ? false : { y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={prefersReduced ? undefined : { y: '-100%', opacity: 0 }}
            transition={{ duration: 0.36, ease: MOTION_EASE.standard }}
            className="col-start-1 row-start-1 text-primary"
          >
            {activePhrase}
          </motion.span>
        </AnimatePresence>
      </span>
      {!prefersReduced && safePhrases.length > 1 && (
        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-pressed={paused}
          aria-label={paused ? 'Play rotating headline phrase' : 'Pause rotating headline phrase'}
          title={paused ? 'Play phrase rotation' : 'Pause phrase rotation'}
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-hairline bg-surface-inset text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {paused ? (
            <Play className="h-3 w-3" strokeWidth={2} />
          ) : (
            <Pause className="h-3 w-3" strokeWidth={2} />
          )}
        </button>
      )}
    </span>
  );
}

export function ScrollSectionLabel({ index, label, className }) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [0, SECTION_LABEL_MAX_DRIFT_PX]
  );

  return (
    <motion.div
      ref={ref}
      style={{ x }}
      className={cn(
        'inline-flex items-center gap-2.5 font-overline text-muted-foreground',
        className
      )}
    >
      {index && <span className="text-primary tabular-nums">{index}</span>}
      {index && label && <span className="h-px w-5 bg-border-strong" aria-hidden="true" />}
      {label && <span>{label}</span>}
    </motion.div>
  );
}
