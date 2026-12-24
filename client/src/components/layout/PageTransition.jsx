import { motion } from 'motion/react';
import { pageVariants } from '@/lib/motion';

export function PageTransition({ routeKey, children, className }) {
  return (
    <motion.div
      key={routeKey}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      className={className}
    >
      {children}
    </motion.div>
  );
}
