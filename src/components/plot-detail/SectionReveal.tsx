"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PLOT_DETAIL_MOTION } from "@/lib/motion";

type SectionRevealProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Lightweight scroll reveal wrapper (y: 24 -> 0, opacity: 0 -> 1) that respects
 * prefers-reduced-motion and animates only transform and opacity.
 */
export function SectionReveal({
  children,
  className = "",
}: SectionRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: PLOT_DETAIL_MOTION.sectionReveal.initialY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={PLOT_DETAIL_MOTION.sectionReveal.viewport}
      transition={{
        duration: PLOT_DETAIL_MOTION.sectionReveal.duration,
        ease: PLOT_DETAIL_MOTION.sectionReveal.ease,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

