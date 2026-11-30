"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { DISCOVER_MOTION, DISCOVER_VIEWPORT } from "@/lib/motion";
import { ProjectViewer } from "@/components/project/ProjectViewer";
import { ProjectSummary } from "@/components/project/ProjectSummary";
import { ProjectFeatures } from "@/components/project/ProjectFeatures";
import { AboutThePlace } from "@/components/project/AboutThePlace";

/**
 * Featured Project section showcasing a sample Tanzanian land plot with an
 * interactive 3D terrain & villa view, summary facts, features, and neighbourhood distances.
 */
export function ProjectSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const headerCfg = DISCOVER_MOTION.header;

  return (
    <section
      id="featured-project"
      ref={sectionRef}
      aria-labelledby="featured-project-heading"
      className="w-full bg-surface-section py-16 md:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[var(--spacing-container-max)] px-6 md:px-10">
        {/* Centered section header */}
        <header className="mx-auto max-w-[680px] text-center">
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
            className="inline-block text-[12px] font-medium tracking-[0.02em] text-ink-slate"
          >
            Featured project
          </motion.span>

          <motion.h2
            id="featured-project-heading"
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
            className="mt-1.5 text-[34px] sm:text-[42px] lg:text-[48px] font-normal leading-[1.08] tracking-[-0.03em] text-brand-navy"
          >
            Walk the land before you visit
          </motion.h2>

          <motion.p
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: headerCfg.initialY }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={DISCOVER_VIEWPORT}
            transition={{
              duration: prefersReducedMotion ? 0 : headerCfg.duration,
              delay: prefersReducedMotion ? 0 : headerCfg.stagger * 2,
              ease: headerCfg.ease,
            }}
            className="mt-3 text-[15px] sm:text-[16px] leading-[1.6] text-ink-slate"
          >
            Explore a sample project in 3D. Drag to look around.
          </motion.p>
        </header>

        {/* Main 2-column showcase: 60% 3D viewer + 40% summary on desktop */}
        <div className="mt-10 lg:mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr] lg:items-stretch">
          <ProjectViewer
            sectionRef={sectionRef}
            scrollYProgress={scrollYProgress}
          />

          <motion.div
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
          >
            <ProjectSummary />
          </motion.div>
        </div>

        {/* Below: Features + About the place side by side on desktop */}
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, y: headerCfg.initialY }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={DISCOVER_VIEWPORT}
          transition={{
            duration: prefersReducedMotion ? 0 : headerCfg.duration,
            delay: prefersReducedMotion ? 0 : headerCfg.stagger * 2,
            ease: headerCfg.ease,
          }}
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2"
        >
          <ProjectFeatures />
          <AboutThePlace />
        </motion.div>
      </div>
    </section>
  );
}
