"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { discover } from "@/data/discover";
import { DISCOVER_MOTION, DISCOVER_VIEWPORT } from "@/lib/motion";
import { AvatarStack } from "@/components/about/AvatarStack";

/**
 * Right-column narrative block with staggered scroll reveal, overlapping avatars,
 * and circular navy CTA button with arrow rotation on hover.
 */
export function DiscoverIntro() {
  const prefersReducedMotion = useReducedMotion();
  const cfg = DISCOVER_MOTION.intro;
  const ctaCfg = DISCOVER_MOTION.ctaButton;

  const reveal = (stepIndex: number, initialX: number = cfg.initialX) => ({
    initial: prefersReducedMotion
      ? false
      : { opacity: 0, y: cfg.initialY, x: initialX },
    whileInView: { opacity: 1, y: 0, x: 0 },
    viewport: DISCOVER_VIEWPORT,
    transition: {
      duration: prefersReducedMotion ? 0 : cfg.duration,
      delay: prefersReducedMotion ? 0 : stepIndex * cfg.stagger,
      ease: cfg.ease,
    },
  });

  return (
    <div className="flex flex-col items-start text-left">
      <motion.p
        {...reveal(0)}
        className="text-[12px] font-medium tracking-[0.01em] text-ink-slate will-change-transform"
      >
        {discover.eyebrow}
      </motion.p>

      <motion.h3
        {...reveal(1, cfg.headingInitialX)}
        className="mt-2.5 max-w-[330px] text-[32px] sm:text-[38px] lg:text-[42px] font-normal leading-[1.06] tracking-[-0.03em] text-brand-navy will-change-transform"
      >
        {discover.heading}
      </motion.h3>

      <motion.p
        {...reveal(2)}
        className="mt-4 max-w-[340px] text-[14px] leading-[1.6] text-ink-slate will-change-transform"
      >
        {discover.body}
      </motion.p>

      {/* Avatars + circular navy button + Browse All Plots */}
      <motion.div
        {...reveal(3)}
        className="mt-7 flex flex-wrap items-center gap-3 will-change-transform"
      >
        <div className="flex items-center">
          <AvatarStack
            avatars={discover.avatars}
            href={discover.reviewsHref}
          />

          <Link
            href={discover.cta.href}
            className="group -ml-1.5 inline-flex items-center gap-3 rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy"
          >
            <motion.span
              whileHover={
                prefersReducedMotion
                  ? undefined
                  : { scale: ctaCfg.hoverScale, transition: ctaCfg.transition }
              }
              className="relative z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-navy text-hero-text ring-2 ring-surface-sky shadow-sm transition-colors duration-200 group-hover:bg-brand-navy-hover will-change-transform"
            >
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-45"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </motion.span>
            <span className="text-[13px] font-medium text-brand-navy transition-opacity group-hover:opacity-80">
              {discover.cta.label}
            </span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
