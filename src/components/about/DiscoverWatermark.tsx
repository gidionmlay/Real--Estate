"use client";

import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { DISCOVER_MOTION } from "@/lib/motion";
import { siteConfig } from "@/lib/siteConfig";

type DiscoverWatermarkProps = {
  text: string;
  scrollYProgress: MotionValue<number>;
};

/**
 * Giant semi-transparent "Ardhi" watermark centered behind the Discover header
 * with gentle vertical scroll parallax and entry fade.
 */
export function DiscoverWatermark({
  text,
  scrollYProgress,
}: DiscoverWatermarkProps) {
  const prefersReducedMotion = useReducedMotion();

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion
      ? [0, 0]
      : DISCOVER_MOTION.watermark.yRangeDesktop
  );

  const opacity = useTransform(
    scrollYProgress,
    DISCOVER_MOTION.watermark.opacityInputRange,
    prefersReducedMotion
      ? [
          DISCOVER_MOTION.watermark.finalOpacity,
          DISCOVER_MOTION.watermark.finalOpacity,
          DISCOVER_MOTION.watermark.finalOpacity,
        ]
      : DISCOVER_MOTION.watermark.opacityOutputRange
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-0 top-6 sm:top-8 lg:top-10 z-0 flex justify-center overflow-hidden"
    >
      <motion.span
        style={{ y, opacity }}
        className="block whitespace-nowrap font-semibold leading-[0.85] tracking-[-0.05em] text-white/38 mix-blend-soft-light text-[clamp(130px,22vw,370px)] will-change-transform"
      >
        {siteConfig.name}
      </motion.span>
    </div>
  );
}
