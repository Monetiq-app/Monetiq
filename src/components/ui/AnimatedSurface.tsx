'use client';

import { motion, useIsPresent, useReducedMotion, type HTMLMotionProps } from 'motion/react';

/** Keep the exit visual only. Focus and pointer access return to the page immediately. */
export function AnimatedSurface({
  offset = -4,
  ...props
}: HTMLMotionProps<'div'> & { offset?: number }) {
  const reduced = useReducedMotion();
  const present = useIsPresent();
  return (
    <motion.div
      {...props}
      ref={(node) => { if (node) node.inert = !present; }}
      aria-hidden={present ? undefined : true}
      initial={reduced ? false : { opacity: 0, y: offset }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduced ? 0 : offset }}
      transition={{ duration: reduced ? 0 : present ? 0.19 : 0.15, ease: [0.2, 0.6, 0.25, 1] }}
    />
  );
}
