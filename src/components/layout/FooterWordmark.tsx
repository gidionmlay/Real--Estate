"use client";

import { motion, useReducedMotion } from "motion/react";
import { FOOTER_MOTION } from "@/lib/motion";
import { siteConfig } from "@/lib/siteConfig";

export function FooterWordmark() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReducedMotion ? false : { opacity: 0, y: "40%" }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: prefersReducedMotion ? 0 : FOOTER_MOTION.wordmarkReveal.duration,
        ease: FOOTER_MOTION.wordmarkReveal.ease,
      }}
      className="select-none overflow-hidden text-center leading-none"
    >
      <p className="text-[clamp(96px,30vw,180px)] font-semibold leading-[0.8] tracking-[-0.06em] text-white/[0.06] lg:text-[clamp(120px,22vw,340px)]">
        {siteConfig.wordmark}
      </p>
    </motion.div>
  );
}
