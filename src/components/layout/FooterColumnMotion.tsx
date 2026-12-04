"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FOOTER_MOTION } from "@/lib/motion";

export function FooterColumnMotion({
  children,
  index = 0,
  className = "",
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: FOOTER_MOTION.columnReveal.initialY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: prefersReducedMotion ? 0 : FOOTER_MOTION.columnReveal.duration,
        delay: prefersReducedMotion ? 0 : index * FOOTER_MOTION.columnReveal.stagger,
        ease: FOOTER_MOTION.columnReveal.ease,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
