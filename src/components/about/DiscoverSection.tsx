"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { Building2 } from "lucide-react";
import { discover } from "@/data/discover";
import { DISCOVER_MOTION, DISCOVER_VIEWPORT } from "@/lib/motion";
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
  const stackRef = useRef<HTMLOListElement>(null);
  const [buildingError, setBuildingError] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const { scrollYProgress: stackScrollProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });

  const buildingY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion
      ? [0, 0]
      : DISCOVER_MOTION.building.yRangeDesktop
  );

  const headerCfg = DISCOVER_MOTION.header;
  const buildingCfg = DISCOVER_MOTION.building;

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="discover-heading"
      className="relative w-full overflow-x-clip bg-surface-sky pt-16 pb-20 md:pt-20 md:pb-28"
    >
      {/* Background giant "Kelly's" watermark */}
      <DiscoverWatermark
        text={discover.watermark}
        scrollYProgress={scrollYProgress}
      />

      <div className="relative z-10 mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
        {/* Centered header positioned directly over the middle of the watermark */}
        <header className="flex flex-col items-center text-center pt-10 pb-12 sm:pt-16 sm:pb-16 lg:pt-24 lg:pb-24">
          <motion.span
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: headerCfg.initialY }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={DISCOVER_VIEWPORT}
            transition={{
              duration: prefersReducedMotion ? 0 : headerCfg.duration,
              ease: headerCfg.ease,
            }}
            className="text-[12px] font-medium tracking-[0.01em] text-ink-slate will-change-transform"
          >
            {discover.label}
          </motion.span>

          <motion.h2
            id="discover-heading"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: headerCfg.initialY }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={DISCOVER_VIEWPORT}
            transition={{
              duration: prefersReducedMotion ? 0 : headerCfg.duration,
              delay: prefersReducedMotion ? 0 : headerCfg.stagger,
              ease: headerCfg.ease,
            }}
            className="mt-1 text-[34px] sm:text-[44px] lg:text-[52px] font-normal leading-[1.06] tracking-[-0.03em] text-brand-navy will-change-transform"
          >
            {discover.title}
          </motion.h2>
        </header>

        {/* Responsive layout:
            Mobile (<768px):   Intro (order-1) -> Stacked step cards (order-2) -> Rounded building banner (order-3)
            Tablet (768-1023): 3-col step cards (md:order-1) -> Wide building banner (md:order-2) -> Intro (md:order-3)
            Desktop (>=1024):  Left Stack Scroll Reveal cards over tall building | Right sticky intro column */}
        <div className="mt-4 lg:mt-10 flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          {/* Left side (desktop): Stack Scroll Reveal step cards with tall building behind */}
          <div className="order-2 md:order-1 lg:order-1 relative flex flex-col gap-8 lg:block lg:w-[56%] lg:shrink-0">
            {/* Tall building image behind left cards on desktop; wide banner on tablet/mobile */}
            <div className="order-2 lg:order-none lg:absolute lg:top-14 lg:bottom-0 lg:-left-6 lg:right-0 z-0 pointer-events-none">
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: buildingCfg.initialY }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={DISCOVER_VIEWPORT}
                transition={{
                  duration: prefersReducedMotion ? 0 : buildingCfg.duration,
                  ease: buildingCfg.ease,
                }}
                style={{ y: buildingY }}
                className="relative h-[260px] sm:h-[320px] lg:h-full w-full overflow-hidden rounded-[20px] lg:rounded-none will-change-transform"
              >
                {!buildingError ? (
                  <Image
                    src={discover.building.src}
                    alt={discover.building.alt}
                    fill
                    sizes="(min-width: 1024px) 52vw, 92vw"
                    onError={() => setBuildingError(true)}
                    className="object-cover object-center"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={discover.building.alt}
                    className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-sky text-ink-slate/50"
                  >
                    <Building2
                      className="h-10 w-10"
                      strokeWidth={1.25}
                      aria-hidden="true"
                    />
                    <span className="text-[12px] font-medium">
                      Architectural preview
                    </span>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Stack Scroll Reveal numbered step cards */}
            <ol
              ref={stackRef}
              className="order-1 lg:order-none relative z-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-4 lg:flex lg:w-[367px] lg:flex-col lg:gap-16 lg:pb-16"
            >
              {discover.steps.map((step, index) => (
                <StepCard
                  key={step.n}
                  step={step}
                  index={index}
                  total={discover.steps.length}
                  stackScrollProgress={stackScrollProgress}
                />
              ))}
            </ol>
          </div>

          {/* Right side: remains sticky on desktop as the user scrolls through the left card stack */}
          <div className="order-1 md:order-3 lg:order-2 relative z-20 lg:w-[34%] lg:max-w-[380px] lg:shrink-0 lg:sticky lg:top-28 lg:self-start">
            <DiscoverIntro />
          </div>
        </div>
      </div>
    </section>
  );
}
