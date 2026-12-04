"use client";

import { useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
} from "motion/react";
import { Compass } from "lucide-react";
import type { DiscoverStep } from "@/data/discover";
import { DISCOVER_MOTION, DISCOVER_VIEWPORT } from "@/lib/motion";

type StepCardProps = {
  step: DiscoverStep;
  index: number;
};

/**
 * Dark navy numbered step card with a consistent reveal and photo-backed shadow.
 */
export function StepCard({ step, index }: StepCardProps) {
  const [imageError, setImageError] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const cfg = DISCOVER_MOTION.stepCard;

  return (
    <li>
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
        className="group rounded-[20px] bg-card-dark p-2.5 shadow-[0_20px_40px_-20px_rgba(15,30,46,0.45)] will-change-transform origin-top"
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
