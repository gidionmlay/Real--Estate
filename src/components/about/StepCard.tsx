"use client";

import { useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Compass } from "lucide-react";
import type { DiscoverStep } from "@/data/discover";
import { DISCOVER_MOTION, DISCOVER_VIEWPORT } from "@/lib/motion";

type StepCardProps = {
  step: DiscoverStep;
  index: number;
  total: number;
  stackScrollProgress: MotionValue<number>;
};

/**
 * Dark navy numbered step card with Stack Scroll Reveal:
 * each card pins at an incremental sticky offset on desktop while earlier cards
 * gently scale back as subsequent cards stack over them.
 */
export function StepCard({
  step,
  index,
  total,
  stackScrollProgress,
}: StepCardProps) {
  const [imageError, setImageError] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const cfg = DISCOVER_MOTION.stepCard;

  // Earlier cards gently recede in scale as later cards stack over them
  const cardsAbove = total - 1 - index;
  const targetScale = 1 - cardsAbove * cfg.stackTargetScaleStep;
  const rangeStart = index / Math.max(1, total);

  const stackScale = useTransform(
    stackScrollProgress,
    [rangeStart, 1],
    prefersReducedMotion || cardsAbove === 0 ? [1, 1] : [1, targetScale]
  );

  const stickyTopPx = cfg.stackBaseTopPx + index * cfg.stackStepOffsetPx;

  return (
    <li
      style={{
        top: `${stickyTopPx}px`,
        zIndex: 10 + index * 10,
      }}
      className="lg:sticky"
    >
      <motion.div
        initial={
          prefersReducedMotion
            ? false
            : {
                opacity: 0,
                y: cfg.initialY,
                scale: cfg.initialScale,
              }
        }
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={DISCOVER_VIEWPORT}
        transition={{
          duration: prefersReducedMotion ? 0 : cfg.duration,
          delay: prefersReducedMotion ? 0 : index * cfg.stagger,
          ease: cfg.ease,
        }}
        style={{ scale: stackScale }}
        whileHover={
          prefersReducedMotion
            ? undefined
            : { y: cfg.hoverLiftY, transition: cfg.hoverTransition }
        }
        className="group rounded-[var(--radius-step-card)] bg-card-dark p-2.5 will-change-transform origin-top"
      >
        {/* Top 16:10 image with scale reveal + hover zoom */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-step-thumb)] bg-[#253746]">
          {!imageError ? (
            <motion.div
              initial={
                prefersReducedMotion ? false : { scale: cfg.imageInitialScale }
              }
              whileInView={{ scale: 1 }}
              viewport={DISCOVER_VIEWPORT}
              transition={{
                duration: prefersReducedMotion ? 0 : cfg.duration,
                delay: prefersReducedMotion ? 0 : index * cfg.stagger,
                ease: cfg.ease,
              }}
              className="relative h-full w-full will-change-transform"
            >
              <Image
                src={step.image}
                alt={step.alt}
                fill
                sizes="(min-width: 1024px) 380px, (min-width: 768px) 30vw, 92vw"
                onError={() => setImageError(true)}
                className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
            </motion.div>
          ) : (
            <div
              role="img"
              aria-label={step.alt}
              className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#D1DCE5] text-[#6B7C8A]"
            >
              <Compass className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[11px] font-medium">Step {step.n}</span>
            </div>
          )}
        </div>

        {/* Text area */}
        <div className="px-2.5 pt-3 pb-2.5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[14px] font-medium leading-snug tracking-[-0.01em] text-hero-text">
              {step.title}
            </h3>
            <span className="shrink-0 text-[12px] font-medium tabular-nums text-white/55">
              {step.n}
            </span>
          </div>
          <p className="mt-1.5 text-[12px] leading-[1.5] text-white/65">
            {step.text}
          </p>
        </div>
      </motion.div>
    </li>
  );
}
