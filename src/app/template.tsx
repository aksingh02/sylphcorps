"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Soft fade between routes. Opacity only: a transform or filter here would
 * become the containing block for GSAP's pinned (position: fixed) sections.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
