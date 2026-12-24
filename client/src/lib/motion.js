export const MOTION_DURATION = {
  micro: 0.12,
  standard: 0.22,
  entrance: 0.42,
  hero: 0.7,
};

export const MOTION_EASE = {
  standard: [0.22, 1, 0.36, 1],
  exit: [0.4, 0, 1, 1],
};

export const MOTION_SPRING = {
  snappy: { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 },
  gentle: { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 },
};

export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.standard, ease: MOTION_EASE.standard },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: MOTION_DURATION.micro, ease: MOTION_EASE.exit },
  },
};

export const heroWordContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

export const heroWordItem = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.52, ease: MOTION_EASE.standard },
  },
};

export const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.05 },
  },
};

export const staggerItem = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION.entrance, ease: MOTION_EASE.standard },
  },
};

export const ROTATING_PHRASE_INTERVAL_MS = 3200;
export const SECTION_LABEL_MAX_DRIFT_PX = 12;
