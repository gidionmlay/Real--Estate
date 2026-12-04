"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { discover } from "@/data/discover";
import { DISCOVER_MOTION, DISCOVER_VIEWPORT } from "@/lib/motion";
import { DiscoverBackground } from "@/components/about/DiscoverBackground";
import { DiscoverWatermark } from "@/components/about/DiscoverWatermark";
import { StepCard } from "@/components/about/StepCard";
import { DiscoverIntro } from "@/components/about/DiscoverIntro";

/**
 * "Discover" (About) section placed directly below the Featured plots section.
 * Uses overflow-x-clip so both the right intro column and the left Stack Scroll
 * Reveal cards pin cleanly as the user scrolls through the section.
 */
export function DiscoverSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const headerCfg = DISCOVER_MOTION.header;

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="discover-heading"
      className="relative isolate min-h-[960px] w-full overflow-hidden bg-surface-section pb-[72px] pt-[72px] md:pb-28 md:pt-20 lg:pb-24 lg:pt-24"
    >
      <DiscoverBackground sectionRef={sectionRef} />

      <DiscoverWatermark text={discover.watermark} scrollYProgress={scrollYProgress} />

      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 md:px-10">
        <header className="flex flex-col items-center text-center pb-12 pt-5 sm:pb-16 sm:pt-8 lg:pb-20 lg:pt-10">
          <motion.span
            initial={prefersReducedMotion ? false : { opacity: 0, y: headerCfg.initialY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={DISCOVER_VIEWPORT}
            transition={{ duration: prefersReducedMotion ? 0 : headerCfg.duration, ease: headerCfg.ease }}
            className="text-[12px] font-medium tracking-[0.01em] text-ink-slate will-change-transform"
          >
            {discover.label}
          </motion.span>

          <motion.h2
            id="discover-heading"
            initial={prefersReducedMotion ? false : { opacity: 0, y: headerCfg.initialY }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={DISCOVER_VIEWPORT}
            transition={{
              duration: prefersReducedMotion ? 0 : headerCfg.duration,
              delay: prefersReducedMotion ? 0 : headerCfg.stagger,
              ease: headerCfg.ease,
            }}
            className="mt-1 text-[34px] font-normal leading-[1.06] tracking-[-0.03em] text-brand-navy sm:text-[44px] lg:text-[52px] will-change-transform"
          >
            {discover.title}
          </motion.h2>
        </header>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-1 lg:grid-cols-[34%_32%_34%] lg:items-start lg:gap-0">
          <aside className="order-1 z-20 md:col-span-1 lg:col-start-3 lg:row-start-1 lg:sticky lg:top-28 lg:w-[92%] lg:justify-self-end">
            <DiscoverIntro />
          </aside>

          <ol className="order-2 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-4 lg:col-start-1 lg:row-start-1 lg:flex lg:w-[92%] lg:flex-col lg:gap-5">
            {discover.steps.map((step, index) => (
              <StepCard key={step.n} step={step} index={index} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
